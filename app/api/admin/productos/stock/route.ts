import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';

export const dynamic = 'force-dynamic';

const schema = z.object({
  variantId: z.string().min(1),
  delta: z.number().int().optional(),
  setTo: z.number().int().min(0, 'El stock no puede ser negativo.').optional(),
  reason: z.string().optional(),
});

export async function POST(req: Request) {
  const guard = await guardAdmin('panel');
  if (!guard.ok) return guard.response;
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    const { variantId, delta, setTo, reason } = parsed.data;
    if (delta === undefined && setTo === undefined)
      return NextResponse.json({ error: 'Indica un ajuste (delta) o un stock final (setTo).' }, { status: 400 });

    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) return NextResponse.json({ error: 'Variante no encontrada.' }, { status: 404 });

    const newStock = setTo !== undefined ? setTo : variant.stock + (delta as number);
    if (newStock < 0) return NextResponse.json({ error: 'El stock no puede quedar negativo.' }, { status: 400 });
    if (newStock === variant.stock) return NextResponse.json({ variant });

    const [updated] = await prisma.$transaction([
      prisma.productVariant.update({ where: { id: variantId }, data: { stock: newStock } }),
      prisma.inventoryTransaction.create({
        data: {
          variantId,
          quantityChange: newStock - variant.stock,
          previousStock: variant.stock,
          newStock,
          reason: reason || 'Ajuste rápido desde panel de productos',
          userId: guard.user.id,
        },
      }),
    ]);

    await logAudit(guard.user, 'STOCK_ADJUST', 'ProductVariant', variantId, {
      previous: variant.stock,
      new: newStock,
    });
    return NextResponse.json({ variant: updated });
  } catch (error) {
    console.error('Error al ajustar stock:', error);
    return NextResponse.json({ error: 'Error al ajustar el stock.' }, { status: 500 });
  }
}
