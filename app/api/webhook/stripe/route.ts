import { NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/db';
import Stripe from 'stripe';
import { sendOrderConfirmationEmail, sendSubscriptionConfirmationEmail, notifyAdmin } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const signature = req.headers.get('stripe-signature');
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature) {
    console.error('❌ [Stripe Webhook] Cabecera stripe-signature ausente.');
    return NextResponse.json({ error: 'Falta cabecera de firma.' }, { status: 400 });
  }

  let event: Stripe.Event;
  const rawBody = await req.text();

  try {
    if (webhookSecret && !webhookSecret.includes('mock')) {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else if (process.env.NODE_ENV === 'production') {
      console.error('❌ [Stripe Webhook] STRIPE_WEBHOOK_SECRET ausente en producción. Rechazando evento.');
      return NextResponse.json({ error: 'Webhook secret no configurado en producción.' }, { status: 500 });
    } else {
      event = JSON.parse(rawBody) as Stripe.Event;
      console.warn('⚠️ [Stripe Webhook] Procesando evento en modo desarrollo sin verificación de firma.');
    }
  } catch (err: any) {
    console.error(`❌ [Stripe Webhook] Error al verificar firma: ${err.message}`);
    return NextResponse.json({ error: `Firma inválida: ${err.message}` }, { status: 400 });
  }

  // 1. Idempotencia: Verificar si el evento ya fue procesado
  try {
    const existingEvent = await prisma.processedWebhookEvent.findUnique({
      where: { eventId: event.id },
    });

    if (existingEvent) {
      console.log(`ℹ️ [Stripe Webhook] Evento ya procesado previamente (${event.id}). Saltando.`);
      return NextResponse.json({ received: true, alreadyProcessed: true });
    }
  } catch (dbError) {
    console.error('⚠️ [Stripe Webhook] Error consultando idempotencia en BD:', dbError);
  }

  console.log(`⚡ [Stripe Webhook] Procesando evento tipo: ${event.type} [ID: ${event.id}]`);

  try {
    switch (event.type) {
      // ----------------------------------------------------
      // 1. SESIÓN DE CHECKOUT COMPLETADA (Tienda y Academia)
      // ----------------------------------------------------
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata || {};
        const paymentIntentId =
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : session.id;

        // A) PAGO DE PRODUCTOS DE TIENDA
        if (metadata.type === 'STORE_ORDER' || metadata.orderId || metadata.orderNumber) {
          const orderId = metadata.orderId || session.client_reference_id;
          const orderNumber = metadata.orderNumber;

          const order = await prisma.order.findFirst({
            where: {
              OR: [
                ...(orderId ? [{ id: orderId }] : []),
                ...(orderNumber ? [{ orderNumber }] : []),
                { stripePaymentIntentId: session.id },
              ],
            },
            include: { items: true, shipments: true },
          });

          if (order) {
            // Actualizar orden, pago, inventario, cupón y envío de forma atómica
            if (order.status !== 'PAID') {
              await prisma.$transaction(async (tx) => {
                await tx.order.update({
                  where: { id: order.id },
                  data: {
                    status: 'PAID',
                    stripePaymentIntentId: paymentIntentId,
                  },
                });

                await tx.payment.create({
                  data: {
                    orderId: order.id,
                    stripePaymentIntentId: paymentIntentId,
                    amount: (session.amount_total || 0) / 100,
                    currency: session.currency?.toUpperCase() || 'MXN',
                    status: 'COMPLETED',
                    paymentMethod: 'card',
                  },
                });

                if (order.couponCode) {
                  await tx.coupon.updateMany({
                    where: { code: order.couponCode },
                    data: { timesUsed: { increment: 1 } },
                  });
                }

                for (const item of order.items) {
                  if (item.variantId) {
                    const updatedVar = await tx.productVariant.update({
                      where: { id: item.variantId },
                      data: { stock: { decrement: item.quantity } },
                    });
                    const safeNewStock = Math.max(0, updatedVar.stock);
                    if (updatedVar.stock < 0) {
                      await tx.productVariant.update({
                        where: { id: item.variantId },
                        data: { stock: 0 },
                      });
                    }
                    await tx.inventoryTransaction.create({
                      data: {
                        variantId: item.variantId,
                        quantityChange: -item.quantity,
                        previousStock: updatedVar.stock + item.quantity,
                        newStock: safeNewStock,
                        reason: `Venta Stripe Checkout #${order.orderNumber}`,
                      },
                    });
                  }
                }

                if (order.shipments.length === 0) {
                  await tx.shipment.create({
                    data: {
                      orderId: order.id,
                      carrier: 'DrEnvío (Estafeta / DHL Express)',
                      trackingNumber: `STRIPE-${Math.floor(100000000 + Math.random() * 900000000)}`,
                      status: 'PREPARING',
                      shippingCost: order.shippingCost,
                      events: {
                        create: {
                          status: 'PREPARING',
                          description: 'Pago recibido por Stripe Checkout. En preparación en almacén.',
                          location: 'Almacén Central CDMX',
                        },
                      },
                    },
                  });
                }
              });

              console.log(`✅ [Stripe Webhook] Orden #${order.orderNumber} confirmada atómicamente como PAGADA.`);

              // Disparar correo de confirmación de pedido al cliente y aviso al admin
              const recipientEmail = session.customer_details?.email || order.guestEmail;
              const customerName = session.customer_details?.name || 'Cliente Alekhins';
              if (recipientEmail) {
                sendOrderConfirmationEmail({
                  to: recipientEmail,
                  orderNumber: order.orderNumber,
                  customerName,
                  items: order.items,
                  subtotal: order.subtotal,
                  shippingCost: order.shippingCost,
                  discountAmount: order.discountAmount,
                  totalAmount: order.totalAmount,
                  shippingAddress: order.shippingAddress,
                }).catch((emailErr) => console.error('⚠️ [Webhook] Error enviando correo de pedido:', emailErr));
              }

              notifyAdmin({
                badge: 'VENTA PAGADA (STRIPE)',
                title: `Pedido #${order.orderNumber} pagado ($${order.totalAmount.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN)`,
                replyTo: recipientEmail || undefined,
                rows: [
                  { label: 'Pedido', value: order.orderNumber },
                  { label: 'Cliente', value: customerName },
                  { label: 'Correo', value: recipientEmail || 'No especificado' },
                  { label: 'Artículos', value: order.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ') },
                  { label: 'Total pagado', value: `$${order.totalAmount.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN` },
                ],
              }).catch(() => {});
            }
          } else {
            console.warn(`⚠️ [Stripe Webhook] No se encontró orden para la sesión ${session.id}`);
          }
        }

        // B) SUSCRIPCIÓN / INSCRIPCIÓN A PLAN DE LA ACADEMIA
        if (metadata.type === 'ACADEMY_SUBSCRIPTION' || metadata.planId) {
          const planId = metadata.planId;
          const planSlug = metadata.planSlug;
          let userId = metadata.userId;

          const plan = await prisma.trainingPlan.findFirst({
            where: {
              OR: [
                ...(planId ? [{ id: planId }] : []),
                ...(planSlug ? [{ slug: planSlug }] : []),
              ],
            },
          });

          if (plan) {
            // Si no tenemos userId, buscar o crear usuario por email
            const customerEmail = session.customer_email || session.customer_details?.email;
            if (!userId && customerEmail) {
              let user = await prisma.user.findUnique({
                where: { email: customerEmail.trim().toLowerCase() },
              });

              if (!user) {
                user = await prisma.user.create({
                  data: {
                    email: customerEmail.trim().toLowerCase(),
                    name: session.customer_details?.name || 'Alumno Alekhins',
                    role: 'STUDENT',
                  },
                });
              }
              userId = user.id;
            }

            if (userId) {
              // Asegurar registro de Student
              let student = await prisma.student.findUnique({
                where: { userId },
              });

              if (!student) {
                student = await prisma.student.create({
                  data: {
                    userId,
                    level: plan.level || 'Intermedio',
                    status: 'APPROVED',
                    approvedAt: new Date(),
                  },
                });
              }

              // Actualizar rol del usuario si era CUSTOMER
              await prisma.user.update({
                where: { id: userId },
                data: { role: 'STUDENT' },
              });

              // Registrar o actualizar Suscripción
              const stripeSubId =
                typeof session.subscription === 'string'
                  ? session.subscription
                  : session.id;

              const now = new Date();
              const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 días

              await prisma.subscription.upsert({
                where: { stripeSubscriptionId: stripeSubId },
                update: {
                  status: 'ACTIVE',
                  currentPeriodStart: now,
                  currentPeriodEnd: periodEnd,
                  cancelAtPeriodEnd: false,
                },
                create: {
                  userId,
                  planId: plan.id,
                  stripeSubscriptionId: stripeSubId,
                  status: 'ACTIVE',
                  currentPeriodStart: now,
                  currentPeriodEnd: periodEnd,
                  cancelAtPeriodEnd: false,
                },
              });

              // Crear Inscripción activa (Enrollment)
              await prisma.enrollment.create({
                data: {
                  planId: plan.id,
                  studentId: student.id,
                  status: 'ACTIVE',
                  startDate: now,
                  subscriptionId: stripeSubId,
                },
              });

              console.log(`✅ [Stripe Webhook] Suscripción activada para usuario ${userId} en plan ${plan.name}`);

              const subEmail = session.customer_email || session.customer_details?.email;
              const subName = session.customer_details?.name || 'Alumno Alekhins';
              if (subEmail) {
                sendSubscriptionConfirmationEmail(subEmail, subName, plan.name, plan.price).catch(() => {});
              }
              notifyAdmin({
                badge: 'NUEVA SUSCRIPCIÓN ACADEMIA',
                title: `${subName} se inscribió a ${plan.name}`,
                replyTo: subEmail || undefined,
                rows: [
                  { label: 'Alumno', value: subName },
                  { label: 'Correo', value: subEmail || 'No especificado' },
                  { label: 'Plan', value: plan.name },
                  { label: 'Monto', value: `$${plan.price.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN` },
                ],
              }).catch(() => {});
            }
          }
        }

        break;
      }

      // ----------------------------------------------------
      // 2. PAGO EXITOSO DIRECTO (Payment Intent)
      // ----------------------------------------------------
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log(`💳 [Stripe Webhook] PaymentIntent ${paymentIntent.id} exitoso.`);

        const order = await prisma.order.findFirst({
          where: { stripePaymentIntentId: paymentIntent.id },
        });

        if (order && order.status !== 'PAID') {
          await prisma.order.update({
            where: { id: order.id },
            data: { status: 'PAID' },
          });
        }
        break;
      }

      // ----------------------------------------------------
      // 3. PAGO FALLIDO (Payment Intent Failed)
      // ----------------------------------------------------
      case 'payment_intent.payment_failed': {
        const failedIntent = event.data.object as Stripe.PaymentIntent;
        console.error(`❌ [Stripe Webhook] Pago fallido para PaymentIntent ${failedIntent.id}: ${failedIntent.last_payment_error?.message}`);

        const order = await prisma.order.findFirst({
          where: { stripePaymentIntentId: failedIntent.id },
        });

        if (order) {
          await prisma.order.update({
            where: { id: order.id },
            data: { status: 'PAYMENT_FAILED' },
          });
        }
        break;
      }

      // ----------------------------------------------------
      // 4. SUSCRIPCIÓN ACTUALIZADA O CANCELADA
      // ----------------------------------------------------
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: subscription.status.toUpperCase(),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            currentPeriodStart: new Date(subscription.current_period_start * 1000),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          },
        });
        console.log(`🔄 [Stripe Webhook] Suscripción ${subscription.id} actualizada: ${subscription.status}`);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: 'CANCELLED',
            cancelAtPeriodEnd: true,
          },
        });

        await prisma.enrollment.updateMany({
          where: { subscriptionId: subscription.id },
          data: { status: 'CANCELLED', endDate: new Date() },
        });

        console.log(`🛑 [Stripe Webhook] Suscripción ${subscription.id} cancelada y enrolamientos desactivados.`);
        break;
      }

      default:
        console.log(`ℹ️ [Stripe Webhook] Evento no manejado específicamente: ${event.type}`);
    }

    // 2. Registrar evento procesado para idempotencia
    await prisma.processedWebhookEvent.create({
      data: {
        eventId: event.id,
        eventType: event.type,
      },
    });

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error(`❌ [Stripe Webhook Error]:`, error);
    return NextResponse.json(
      { error: 'Error procesando el evento de Stripe.', details: error.message },
      { status: 500 }
    );
  }
}
