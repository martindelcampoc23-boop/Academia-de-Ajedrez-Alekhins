import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';
import { productCreateSchema, productInclude, zodMessage, dupVariantSkus } from './schema';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await guardAdmin('panel');
  if (!guard.ok) return guard.response;
  try {
    const products = await prisma.product.findMany({
      include: productInclude,
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ products });
  } catch (error) {
    console.error('Error al obtener productos:', error);
    return NextResponse.json({ error: 'Error al obtener productos.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const guard = await guardAdmin('panel');
  if (!guard.ok) return guard.response;
  try {
    const body = await req.json().catch(() => null);
    const parsed = productCreateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 });
    const d = parsed.data;

    const dup = dupVariantSkus(d.variants);
    if (dup) return NextResponse.json({ error: `El SKU de variante "${dup}" está repetido en el formulario.` }, { status: 409 });

    const category = await prisma.category.findUnique({ where: { id: d.categoryId } });
    if (!category) return NextResponse.json({ error: 'La categoría seleccionada no existe.' }, { status: 400 });

    if (await prisma.product.findUnique({ where: { slug: d.slug } }))
      return NextResponse.json({ error: 'Ya existe un producto con ese slug.' }, { status: 409 });
    if (await prisma.product.findUnique({ where: { sku: d.sku } }))
      return NextResponse.json({ error: 'Ya existe un producto con ese SKU.' }, { status: 409 });
    const vs = await prisma.productVariant.findFirst({ where: { sku: { in: d.variants.map((v) => v.sku) } } });
    if (vs) return NextResponse.json({ error: `El SKU de variante "${vs.sku}" ya está en uso.` }, { status: 409 });

    const product = await prisma.$transaction(async (tx) => {
      const p = await tx.product.create({
        data: {
          name: d.name,
          slug: d.slug,
          sku: d.sku,
          description: d.description,
          shortDescription: d.shortDescription || null,
          price: d.price,
          compareAtPrice: d.compareAtPrice,
          categoryId: d.categoryId,
          isPublished: d.isPublished,
          isAcademyRecommended: d.isAcademyRecommended,
          masterComment: d.masterComment || null,
          images: {
            create: d.images.map((im, i) => ({ url: im.url, alt: im.alt || d.name, sortOrder: i })),
          },
          variants: {
            create: d.variants.map((v) => ({
              name: v.name,
              sku: v.sku,
              price: v.price,
              stock: v.stock,
              minStockAlert: v.minStockAlert,
              weightKg: v.weightKg ?? null,
              lengthCm: v.lengthCm ?? null,
              widthCm: v.widthCm ?? null,
              heightCm: v.heightCm ?? null,
              color: v.color || null,
              material: v.material || null,
              image: v.image || null,
            })),
          },
        },
        include: productInclude,
      });
      for (const v of p.variants) {
        if (v.stock > 0) {
          await tx.inventoryTransaction.create({
            data: {
              variantId: v.id,
              quantityChange: v.stock,
              previousStock: 0,
              newStock: v.stock,
              reason: 'Stock inicial al crear producto',
              userId: guard.user.id,
            },
          });
        }
      }
      return p;
    });

    await logAudit(guard.user, 'PRODUCT_CREATE', 'Product', product.id, { name: product.name, sku: product.sku });
    return NextResponse.json({ product, message: 'Producto creado exitosamente.' }, { status: 201 });
  } catch (error) {
    console.error('Error al crear producto:', error);
    return NextResponse.json({ error: 'Error interno al crear el producto.' }, { status: 500 });
  }
}
