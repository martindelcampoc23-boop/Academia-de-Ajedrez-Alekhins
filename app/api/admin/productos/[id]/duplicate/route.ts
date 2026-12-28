import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';
import { productInclude } from '../../schema';

export const dynamic = 'force-dynamic';

async function uniqueValue(base: string, exists: (v: string) => Promise<boolean>, sep: string) {
  let candidate = `${base}${sep}copia`;
  let n = 2;
  while (await exists(candidate)) {
    candidate = `${base}${sep}copia${sep}${n++}`;
  }
  return candidate;
}

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const src = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true, variants: true },
    });
    if (!src) return NextResponse.json({ error: 'Producto no encontrado.' }, { status: 404 });

    const slug = await uniqueValue(src.slug, async (v) => !!(await prisma.product.findUnique({ where: { slug: v } })), '-');
    const sku = await uniqueValue(src.sku, async (v) => !!(await prisma.product.findUnique({ where: { sku: v } })), '-');

    const variants: any[] = [];
    for (const v of src.variants) {
      const vsku = await uniqueValue(
        v.sku,
        async (x) => !!(await prisma.productVariant.findUnique({ where: { sku: x } })) || variants.some((y) => y.sku === x),
        '-'
      );
      variants.push({
        name: v.name,
        sku: vsku,
        price: v.price,
        stock: 0,
        minStockAlert: v.minStockAlert,
        weightKg: v.weightKg,
        lengthCm: v.lengthCm,
        widthCm: v.widthCm,
        heightCm: v.heightCm,
        color: v.color,
        material: v.material,
        image: v.image,
      });
    }

    const product = await prisma.product.create({
      data: {
        name: `${src.name} (Copia)`,
        slug,
        sku,
        description: src.description,
        shortDescription: src.shortDescription,
        price: src.price,
        compareAtPrice: src.compareAtPrice,
        categoryId: src.categoryId,
        isPublished: false,
        isAcademyRecommended: src.isAcademyRecommended,
        masterComment: src.masterComment,
        images: { create: src.images.map((im) => ({ url: im.url, alt: im.alt, sortOrder: im.sortOrder })) },
        variants: { create: variants },
      },
      include: productInclude,
    });

    await logAudit(guard.user, 'PRODUCT_DUPLICATE', 'Product', product.id, { from: src.id });
    return NextResponse.json({ product, message: 'Producto duplicado (oculto, con stock 0).' }, { status: 201 });
  } catch (error) {
    console.error('Error al duplicar producto:', error);
    return NextResponse.json({ error: 'Error al duplicar el producto.' }, { status: 500 });
  }
}
