import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';

export const dynamic = 'force-dynamic';

const schema = z.object({
  ids: z.array(z.string()).min(1, 'Selecciona al menos un producto.').max(500),
  action: z.enum(['publish', 'unpublish', 'delete', 'category']),
  categoryId: z.string().optional(),
});

export async function POST(req: Request) {
  const guard = await guardAdmin('manager');
  if (!guard.ok) return guard.response;
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    const { ids, action, categoryId } = parsed.data;

    let count = 0;
    if (action === 'publish' || action === 'unpublish') {
      const r = await prisma.product.updateMany({ where: { id: { in: ids } }, data: { isPublished: action === 'publish' } });
      count = r.count;
    } else if (action === 'category') {
      if (!categoryId) return NextResponse.json({ error: 'Selecciona una categoría.' }, { status: 400 });
      if (!(await prisma.category.findUnique({ where: { id: categoryId } })))
        return NextResponse.json({ error: 'La categoría no existe.' }, { status: 400 });
      const r = await prisma.product.updateMany({ where: { id: { in: ids } }, data: { categoryId } });
      count = r.count;
    } else {
      const variants = await prisma.productVariant.findMany({ where: { productId: { in: ids } }, select: { id: true } });
      const vIds = variants.map((v) => v.id);
      const res = await prisma.$transaction([
        prisma.review.deleteMany({ where: { productId: { in: ids } } }),
        prisma.wishlist.deleteMany({ where: { productId: { in: ids } } }),
        prisma.cartItem.deleteMany({ where: { variantId: { in: vIds } } }),
        prisma.product.deleteMany({ where: { id: { in: ids } } }),
      ]);
      count = res[3].count;
    }

    await logAudit(guard.user, `PRODUCT_BULK_${action.toUpperCase()}`, 'Product', null, { ids, categoryId, count });
    return NextResponse.json({ count, message: `${count} producto(s) actualizado(s).` });
  } catch (error) {
    console.error('Error en acción masiva:', error);
    return NextResponse.json({ error: 'Error al ejecutar la acción masiva.' }, { status: 500 });
  }
}
