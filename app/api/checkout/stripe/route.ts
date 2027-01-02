import { NextResponse } from 'next/server';
import { stripe, isStripeMockMode } from '@/lib/stripe';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { notifyAdmin } from '@/lib/email';
import { getDrEnvioRates } from '@/lib/drenvio';
import crypto from 'crypto';

const checkoutSchema = z.object({
  customer: z.object({
    firstName: z.string().min(1, 'El nombre es obligatorio.'),
    lastName: z.string().min(1, 'El apellido es obligatorio.'),
    email: z.string().email('Correo electrónico inválido.'),
    phone: z.string().min(8, 'Teléfono de contacto requerido.'),
    street: z.string().min(3, 'Calle y número requeridos.'),
    neighborhood: z.string().optional().default(''),
    city: z.string().min(2, 'Ciudad requerida.'),
    state: z.string().min(2, 'Estado requerido.'),
    postalCode: z.string().min(4, 'Código postal requerido.'),
    country: z.string().optional().default('México'),
    references: z.string().optional().default(''),
  }),
  cartItems: z
    .array(
      z.object({
        variantId: z.string().min(1, 'ID de variante requerido.'),
        quantity: z.number().int().positive('La cantidad debe ser mayor a 0.'),
      })
    )
    .min(1, 'El carrito no puede estar vacío.'),
  couponCode: z.string().optional().nullable(),
  shippingMethod: z
    .object({
      id: z.string().optional(),
      carrier: z.string().optional(),
      service: z.string().optional(),
      cost: z.number().optional(),
      estimatedDays: z.string().optional(),
    })
    .optional()
    .nullable(),
});

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    const parsed = checkoutSchema.safeParse(rawBody);

    if (!parsed.success) {
      const errorMsg = parsed.error.issues[0]?.message || 'Datos de formulario incompletos.';
      return NextResponse.json({ error: errorMsg }, { status: 400 });
    }

    const { customer, cartItems, couponCode, shippingMethod } = parsed.data;

    // 1. Obtener variantes reales de la base de datos
    const variantIds = cartItems.map((item) => item.variantId);
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: { include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } } } },
    });

    if (variants.length === 0) {
      return NextResponse.json({ error: 'Los productos seleccionados no existen en el catálogo.' }, { status: 400 });
    }

    let subtotal = 0;
    const lineItems: any[] = [];
    const orderItemsData: any[] = [];

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    for (const item of cartItems) {
      const variant = variants.find((v) => v.id === item.variantId);
      if (!variant) {
        return NextResponse.json(
          { error: 'Uno de los productos seleccionados ya no está disponible.' },
          { status: 400 }
        );
      }

      if (variant.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `Stock insuficiente para ${variant.product.name} (${variant.name}). Disponibles: ${variant.stock} unidades.`,
          },
          { status: 400 }
        );
      }

      const unitPrice = variant.price;
      const totalItemPrice = unitPrice * item.quantity;
      subtotal += totalItemPrice;

      // Imagen para Stripe
      const imgUrl = variant.image || variant.product.images[0]?.url;
      const absoluteImgUrl = imgUrl?.startsWith('http')
        ? imgUrl
        : imgUrl
        ? `${siteUrl}${imgUrl.startsWith('/') ? '' : '/'}${imgUrl}`
        : undefined;

      lineItems.push({
        price_data: {
          currency: 'mxn',
          product_data: {
            name: `${variant.product.name} — ${variant.name}`,
            description: variant.product.shortDescription || `SKU: ${variant.sku}`,
            images: absoluteImgUrl ? [absoluteImgUrl] : [],
          },
          unit_amount: Math.round(unitPrice * 100), // En centavos
        },
        quantity: item.quantity,
      });

      orderItemsData.push({
        variantId: variant.id,
        productName: variant.product.name,
        variantName: variant.name,
        sku: variant.sku,
        unitPrice,
        quantity: item.quantity,
        totalPrice: totalItemPrice,
      });
    }

    // 2. Calcular cupón de descuento si existe (validando fechas y límite de uso)
    let discountAmount = 0;
    let validCouponCode: string | null = null;
    if (couponCode) {
      const now = new Date();
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });
      const validFromOk = !coupon?.validFrom || new Date(coupon.validFrom) <= now;
      const validUntilOk = !coupon?.validUntil || new Date(coupon.validUntil) >= now;
      const usageLimitOk = coupon?.usageLimit == null || coupon.timesUsed < coupon.usageLimit;

      if (coupon && coupon.isActive && validFromOk && validUntilOk && usageLimitOk) {
        if (subtotal >= coupon.minPurchase) {
          if (coupon.discountType === 'PERCENTAGE') {
            discountAmount = (subtotal * coupon.discountValue) / 100;
            if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
              discountAmount = coupon.maxDiscount;
            }
          } else {
            discountAmount = coupon.discountValue;
          }
          discountAmount = Math.min(discountAmount, subtotal);
          validCouponCode = coupon.code;
        }
      }
    }

    const subtotalAfterDiscount = Math.max(0, subtotal - discountAmount);

    // Recalcular costo de envío SIEMPRE en el servidor (nunca confiar en shippingMethod.cost del cliente)
    const totalWeightKg = variants.reduce((acc, v) => {
      const item = cartItems.find((ci) => ci.variantId === v.id);
      return acc + (v.weightKg || 1) * (item?.quantity || 1);
    }, 0);
    const serverRates = await getDrEnvioRates({
      destinationZip: customer.postalCode.trim(),
      subtotal: subtotalAfterDiscount,
      weightKg: Math.max(0.5, totalWeightKg),
    });
    const matchedRate =
      (shippingMethod?.id && serverRates.find((r) => r.id === shippingMethod.id)) ||
      (shippingMethod?.carrier &&
        serverRates.find((r) => r.carrier.toLowerCase() === shippingMethod.carrier?.toLowerCase())) ||
      serverRates[0];

    const shippingCost = matchedRate ? Math.max(0, matchedRate.finalCost) : subtotalAfterDiscount >= 1500 ? 0 : 150;
    const verifiedShippingMethod = matchedRate
      ? {
          id: matchedRate.id,
          carrier: matchedRate.carrier,
          service: matchedRate.service,
          cost: shippingCost,
          estimatedDays: matchedRate.estimatedDays,
        }
      : {
          carrier: 'Estafeta',
          service: 'Terrestre Asegurado',
          cost: shippingCost,
          estimatedDays: '3 a 5 días hábiles',
        };
    const totalAmount = subtotalAfterDiscount + shippingCost;

    // Agregar costo de envío como línea si aplica
    if (shippingCost > 0) {
      const carrierDisplay = `${verifiedShippingMethod.carrier} (vía DrEnvío)`;
      const serviceDisplay = ` - ${verifiedShippingMethod.service}`;
      const daysDisplay = ` • Entrega estimada: ${verifiedShippingMethod.estimatedDays}`;

      lineItems.push({
        price_data: {
          currency: 'mxn',
          product_data: {
            name: `${carrierDisplay}${serviceDisplay}`,
            description: `Logística DrEnvío con guía rastreable nacional${daysDisplay}`,
          },
          unit_amount: Math.round(shippingCost * 100),
        },
        quantity: 1,
      });
    }

    // 3. Generar número de pedido único y libre de colisiones
    const year = new Date().getFullYear();
    const randomCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const count = await prisma.order.count();
    const orderNumber = `ALE-${year}-${String(count + 1).padStart(5, '0')}-${randomCode}`;

    const carrierNameFinal = `DrEnvío (${verifiedShippingMethod.carrier} ${verifiedShippingMethod.service})`.trim();

    const shippingAddressJson = JSON.stringify({
      recipientName: `${customer.firstName.trim()} ${customer.lastName.trim()}`,
      street: customer.street.trim(),
      neighborhood: customer.neighborhood?.trim() || '',
      city: customer.city.trim(),
      state: customer.state.trim(),
      postalCode: customer.postalCode.trim(),
      country: customer.country?.trim() || 'México',
      phone: customer.phone.trim(),
      references: customer.references?.trim() || '',
      shippingProvider: 'DrEnvío Logistics Hub',
      shippingMethod: verifiedShippingMethod,
    });

    // 4. Crear la orden en la BD en estado PENDING_PAYMENT
    const order = await prisma.order.create({
      data: {
        orderNumber,
        guestEmail: customer.email.trim().toLowerCase(),
        status: 'PENDING_PAYMENT',
        subtotal,
        discountAmount,
        shippingCost,
        totalAmount,
        couponCode: validCouponCode,
        shippingAddress: shippingAddressJson,
        items: {
          create: orderItemsData,
        },
      },
    });

    console.log(`[Stripe Checkout] Orden #${orderNumber} creada en BD con estado PENDING_PAYMENT (Logística: ${carrierNameFinal}).`);

    // 5. Modo Mock / Desarrollo (si no se tienen claves de Stripe configuradas)
    if (isStripeMockMode) {
      console.warn(`⚠️ [Stripe Checkout] Modo Mock activo para la orden #${orderNumber}.`);
      
      // En modo mock, confirmar la orden directamente y descontar inventario
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: 'PAID',
          stripePaymentIntentId: `mock_pi_${Date.now()}`,
          shipments: {
            create: {
              carrier: carrierNameFinal,
              trackingNumber: `DR-MX-${Math.floor(100000000 + Math.random() * 900000000)}`,
              status: 'PREPARING',
              shippingCost,
              events: {
                create: {
                  status: 'PREPARING',
                  description: 'Pedido confirmado con DrEnvío Logistics Hub (modo demostración).',
                  location: 'Almacén Central CDMX',
                },
              },
            },
          },
        },
      });

      // Descontar inventario en modo demo
      for (const item of cartItems) {
        const v = variants.find((variant) => variant.id === item.variantId);
        if (v) {
          await prisma.productVariant.update({
            where: { id: v.id },
            data: { stock: Math.max(0, v.stock - item.quantity) },
          });
        }
      }

      return NextResponse.json({
        url: `${siteUrl}/checkout/success?order=${order.orderNumber}&mock=true`,
        orderNumber: order.orderNumber,
        isMock: true,
      });
    }

    // 6. Crear la Sesión Oficial de Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      customer_email: customer.email.trim().toLowerCase(),
      client_reference_id: order.id,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        type: 'STORE_ORDER',
      },
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order=${order.orderNumber}`,
      cancel_url: `${siteUrl}/checkout?canceled=true&order=${order.orderNumber}`,
    });

    // Guardar referencia del session_id en la orden
    await prisma.order.update({
      where: { id: order.id },
      data: {
        stripePaymentIntentId: session.id,
      },
    });

    console.log(`[Stripe Checkout] Sesión de Stripe creada: ${session.id} para orden #${orderNumber}`);

    notifyAdmin({
      badge: 'CHECKOUT INICIADO',
      title: `${customer.firstName} ${customer.lastName} inició pago para #${order.orderNumber}`,
      replyTo: customer.email,
      rows: [
        { label: 'Pedido', value: order.orderNumber },
        { label: 'Cliente', value: `${customer.firstName} ${customer.lastName}` },
        { label: 'Correo', value: customer.email },
        { label: 'Teléfono', value: customer.phone },
        { label: 'Artículos', value: orderItemsData.map((i) => `${i.quantity}x ${i.productName}`).join(', ') },
        { label: 'Total', value: `$${order.totalAmount.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN` },
      ],
    }).catch(() => {});

    return NextResponse.json({
      url: session.url,
      orderNumber: order.orderNumber,
      sessionId: session.id,
      isMock: false,
    });
  } catch (error: any) {
    console.error('[Stripe Checkout Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Error interno al comunicarse con Stripe.' },
      { status: 500 }
    );
  }
}
