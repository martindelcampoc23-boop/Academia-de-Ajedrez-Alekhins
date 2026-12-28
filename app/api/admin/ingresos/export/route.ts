import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin } from '@/lib/admin';
import { buildIncomeWhere, buildOrderBy } from '../_lib';

export const dynamic = 'force-dynamic';

function esc(v: unknown): string {
  let s = v === null || v === undefined ? '' : String(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // evita inyección de fórmulas
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  try {
    const guard = await guardAdmin('panel');
    if (!guard.ok) return guard.response;

    const sp = new URL(req.url).searchParams;
    const rows = await prisma.financeEntry.findMany({
      where: buildIncomeWhere(sp),
      orderBy: buildOrderBy(sp),
      take: 20000,
    });
    const header = ['Fecha', 'Concepto', 'Categoría', 'Método de pago', 'Monto MXN', 'Notas', 'Comprobante'];
    const lines = rows.map((r) =>
      [
        r.date.toISOString().split('T')[0],
        r.concept,
        r.category,
        r.paymentMethod,
        r.amount.toFixed(2),
        r.notes,
        r.receiptUrl,
      ].map(esc).join(',')
    );
    const csv = '\uFEFF' + [header.map(esc).join(','), ...lines].join('\r\n');
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="ingresos-academia-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('[ingresos/export]', error);
    return NextResponse.json({ error: 'Error al exportar.' }, { status: 500 });
  }
}
