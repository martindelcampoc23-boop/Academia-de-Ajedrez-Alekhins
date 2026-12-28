import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';

export const dynamic = 'force-dynamic';

const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('delete'), ids: z.array(z.string().min(1)).min(1).max(500) }),
  z.object({
    action: z.literal('changeCategory'),
    ids: z.array(z.string().min(1)).min(1).max(500),
    category: z.string().trim().min(1).max(120),
  }),
]);

export async function POST(req: Request) {
  try {
    const guard = await guardAdmin('manager');
    if (!guard.ok) return guard.response;

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    }
    const body = parsed.data;
    const where = { id: { in: body.ids }, type: 'INCOME' };

    if (body.action === 'delete') {
      const r = await prisma.financeEntry.deleteMany({ where });
      await logAudit(guard.user, 'BULK_DELETE', 'FinanceEntry', null, { ids: body.ids, count: r.count });
      return NextResponse.json({ success: true, count: r.count });
    }
    const r = await prisma.financeEntry.updateMany({ where, data: { category: body.category } });
    await logAudit(guard.user, 'BULK_UPDATE', 'FinanceEntry', null, { ids: body.ids, category: body.category, count: r.count });
    return NextResponse.json({ success: true, count: r.count });
  } catch (error) {
    console.error('[ingresos/bulk]', error);
    return NextResponse.json({ error: 'Error en la operación masiva.' }, { status: 500 });
  }
}
