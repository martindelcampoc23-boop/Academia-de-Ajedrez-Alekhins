import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';
import { incomeUpdateSchema } from '../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: { id: string } };

export async function GET(_req: Request, { params }: Ctx) {
  const guard = await guardAdmin('panel');
  if (!guard.ok) return guard.response;
  const entry = await prisma.financeEntry.findUnique({ where: { id: params.id } });
  if (!entry) return NextResponse.json({ error: 'Registro no encontrado.' }, { status: 404 });
  return NextResponse.json({ entry });
}

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const guard = await guardAdmin('manager');
    if (!guard.ok) return guard.response;

    const parsed = incomeUpdateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    }
    const existing = await prisma.financeEntry.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: 'Registro no encontrado.' }, { status: 404 });

    const { date, notes, receiptUrl, ...rest } = parsed.data;
    const data = {
      ...rest,
      ...(date ? { date: new Date(date) } : {}),
      ...(notes !== undefined ? { notes: notes || null } : {}),
      ...(receiptUrl !== undefined ? { receiptUrl: receiptUrl || null } : {}),
    };
    const entry = await prisma.financeEntry.update({ where: { id: params.id }, data });
    await logAudit(guard.user, 'UPDATE', 'FinanceEntry', params.id, { before: existing, changes: parsed.data });
    return NextResponse.json({ success: true, entry });
  } catch (error) {
    console.error('[ingresos PUT]', error);
    return NextResponse.json({ error: 'Error al actualizar el ingreso.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const guard = await guardAdmin('manager');
    if (!guard.ok) return guard.response;
    const existing = await prisma.financeEntry.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: 'Registro no encontrado.' }, { status: 404 });
    await prisma.financeEntry.delete({ where: { id: params.id } });
    await logAudit(guard.user, 'DELETE', 'FinanceEntry', params.id, existing);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[ingresos DELETE]', error);
    return NextResponse.json({ error: 'Error al eliminar el ingreso.' }, { status: 500 });
  }
}
