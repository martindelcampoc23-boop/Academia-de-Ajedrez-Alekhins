import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';
import {
  productUpdateSchema,
  productPatchSchema,
  productInclude,
  zodMessage,
  dupVariantSkus,
} from '../schema';

export const dynamic = 'force-dynamic';

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  const guard = await guardAdmin('panel');
  if (!guard.ok) return guard.response;
  const product = await prisma.product.findUnique({ where: { id: params.id }, include: productInclude });
  if (!product) return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PUT(req: Request, { params }: Ctx) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const existing = await prisma.product.findUnique({
      where: { id: params.id },
      include: { variants: true },
    });
    if (!existing) return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 });

    const body = await req.json().catch(() => null);
    const parsed = productUpdateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 });
    const d = parsed.data;

    const dup = dupVariantSkus(d.variants);
    if (dup) return NextResponse.json({ error: `El SKU de variante "${dup}" está repetido en el formulario.` }, { status: 409 });

    if (!(await prisma.category.findUnique({ where: { id: d.categoryId } })))
      return NextResponse.json({ error: 'La categoría seleccionada no existe.' }, { status: 400 });

    if (await prisma.product.findFirst({ where: { slug: d.slug, NOT: { id: params.id } } }))
      return NextResponse.json({ error: 'Ya existe otro producto con ese slug.' }, { status: 409 });
    if (await prisma.product.findFirst({ where: { sku: d.sku, NOT: { id: params.id } } }))
      return NextResponse.json({ error: 'Ya existe otro producto con ese SKU.' }, { status: 409 });

    const keepIds = d.variants.filter((v) => v.id).map((v) => v.id as string);
    const foreign = keepIds.find((id) => !existing.variants.some((v) => v.id === id));
    if (foreign) return NextResponse.json({ error: 'Una variante no pertenece a este producto.' }, { status: 400 });

    for (const v of d.variants) {
      const clash = await prisma.productVariant.findFirst({
        where: { sku: v.sku, ...(v.id ? { NOT: { id: v.id } } : {}) },
      });
      if (clash) return NextResponse.json({ error: `El SKU de variante "${v.sku}" ya está en uso.` }, { status: 409 });
    }

    const removed = existing.variants.filter((v) => !keepIds.includes(v.id)).map((v) => v.id);

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: params.id },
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
        },
      });

      if (removed.length) {
        await tx.cartItem.deleteMany({ where: { variantId: { in: removed } } });
        await tx.productVariant.deleteMany({ where: { id: { in: removed } } });
      }

      for (const v of d.variants) {
        const data = {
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
        };
        if (v.id) {
          const prev = existing.variants.find((x) => x.id === v.id)!;
          await tx.productVariant.update({ where: { id: v.id }, data });
          if (prev.stock !== v.stock) {
            await tx.inventoryTransaction.create({
              data: {
                variantId: v.id,
                quantityChange: v.stock - prev.stock,
                previousStock: prev.stock,
                newStock: v.stock,
                reason: 'Ajuste manual desde edición de producto',
                userId: guard.user.id,
              },
            });
          }
        } else {
          const created = await tx.productVariant.create({ data: { ...data, productId: params.id } });
          if (v.stock > 0) {
            await tx.inventoryTransaction.create({
              data: {
                variantId: created.id,
                quantityChange: v.stock,
                previousStock: 0,
                newStock: v.stock,
                reason: 'Stock inicial de nueva variante',
                userId: guard.user.id,
              },
            });
          }
        }
      }

      await tx.productImage.deleteMany({ where: { productId: params.id } });
      if (d.images.length) {
        await tx.productImage.createMany({
          data: d.images.map((im, i) => ({
            productId: params.id,
            url: im.url,
            alt: im.alt || d.name,
            sortOrder: i,
          })),
        });
      }
    });

    const product = await prisma.product.findUnique({ where: { id: params.id }, include: productInclude });
    await logAudit(guard.user, 'PRODUCT_UPDATE', 'Product', params.id, {
      name: d.name,
      variantsRemoved: removed.length,
    });
    return NextResponse.json({ product, message: 'Producto actualizado.' });
  } catch (error) {
    console.error('Error al actualizar producto:', error);
    return NextResponse.json({ error: 'Error interno al actualizar el producto.' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const body = await req.json().catch(() => null);
    const parsed = productPatchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: zodMessage(parsed.error) }, { status: 400 });
    const d = parsed.data;
    if (!Object.keys(d).length) return NextResponse.json({ error: 'Nada que actualizar.' }, { status: 400 });

    if (!(await prisma.product.findUnique({ where: { id: params.id } })))
      return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 });
    if (d.slug && (await prisma.product.findFirst({ where: { slug: d.slug, NOT: { id: params.id } } })))
      return NextResponse.json({ error: 'Ya existe otro producto con ese slug.' }, { status: 409 });
    if (d.sku && (await prisma.product.findFirst({ where: { sku: d.sku, NOT: { id: params.id } } })))
      return NextResponse.json({ error: 'Ya existe otro producto con ese SKU.' }, { status: 409 });
    if (d.categoryId && !(await prisma.category.findUnique({ where: { id: d.categoryId } })))
      return NextResponse.json({ error: 'La categoría seleccionada no existe.' }, { status: 400 });

    const product = await prisma.product.update({
      where: { id: params.id },
      data: d,
      include: productInclude,
    });
    await logAudit(guard.user, 'PRODUCT_PATCH', 'Product', params.id, d);
    return NextResponse.json({ product });
  } catch (error) {
    console.error('Error en PATCH producto:', error);
    return NextResponse.json({ error: 'Error al actualizar el producto.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { variants: { select: { id: true } } },
    });
    if (!product) return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 });
    const variantIds = product.variants.map((v) => v.id);

    await prisma.$transaction([
      prisma.review.deleteMany({ where: { productId: params.id } }),
      prisma.wishlist.deleteMany({ where: { productId: params.id } }),
      prisma.cartItem.deleteMany({ where: { variantId: { in: variantIds } } }),
      prisma.product.delete({ where: { id: params.id } }),
    ]);

    await logAudit(guard.user, 'PRODUCT_DELETE', 'Product', params.id, { name: product.name, sku: product.sku });
    return NextResponse.json({ message: 'Producto eliminado.' });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    return NextResponse.json({ error: 'Error al eliminar el producto.' }, { status: 500 });
  }
}
