import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';
import { buildIncomeWhere, buildOrderBy, incomeCreateSchema, INCOME_CATEGORIES, PAYMENT_METHODS } from './_lib';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const guard = await guardAdmin('panel');
    if (!guard.ok) return guard.response;

    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, parseInt(sp.get('page') || '1', 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(sp.get('pageSize') || '25', 10) || 25));
    const where = buildIncomeWhere(sp);

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const startYear = new Date(year, 0, 1);
    const startMonth = new Date(year, month, 1);
    const startPrev = new Date(year, month - 1, 1);

    const [items, agg, yearManual, subs, activeCount, categoriesRows] = await Promise.all([
      prisma.financeEntry.findMany({
        where,
        orderBy: buildOrderBy(sp),
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.financeEntry.aggregate({ where, _sum: { amount: true }, _count: { _all: true } }),
      prisma.financeEntry.findMany({
        where: { type: 'INCOME', date: { gte: startPrev < startYear ? startPrev : startYear } },
        select: { amount: true, date: true },
      }),
      prisma.subscription.findMany({
        where: { createdAt: { gte: startPrev < startYear ? startPrev : startYear } },
        select: { createdAt: true, plan: { select: { price: true } } },
      }),
      prisma.subscription.count({ where: { status: { in: ['ACTIVE', 'TRIALING'] } } }),
      prisma.financeEntry.findMany({ where: { type: 'INCOME' }, distinct: ['category'], select: { category: true } }),
    ]);

    const total = agg._sum.amount || 0;
    const count = agg._count._all;

    const monthly = Array.from({ length: 12 }, (_, i) => ({ month: i, manual: 0, membresias: 0 }));
    let thisMonth = 0;
    let lastMonth = 0;
    let ytd = 0;
    let ticketSum = 0;
    let ticketCount = 0;
    const acc = (d: Date, amount: number, key: 'manual' | 'membresias') => {
      const dt = new Date(d);
      if (dt >= startMonth) thisMonth += amount;
      else if (dt >= startPrev && dt < startMonth) lastMonth += amount;
      if (dt.getFullYear() === year) {
        monthly[dt.getMonth()][key] += amount;
        ytd += amount;
        ticketSum += amount;
        ticketCount += 1;
      }
      // el mes anterior puede caer en el año previo (enero)
      if (dt.getFullYear() !== year && dt >= startPrev && dt < startMonth) {
        /* ya sumado en lastMonth */
      }
    };
    yearManual.forEach((e) => acc(e.date, e.amount, 'manual'));
    subs.forEach((s) => acc(s.createdAt, s.plan.price, 'membresias'));

    const changePct = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : null;

    const categories = Array.from(new Set([...INCOME_CATEGORIES, ...categoriesRows.map((c) => c.category)]));

    return NextResponse.json({
      items,
      pagination: { page, pageSize, total: count, pages: Math.max(1, Math.ceil(count / pageSize)) },
      totals: { sum: total, count, average: count > 0 ? total / count : 0 },
      summary: {
        thisMonth,
        lastMonth,
        changePct,
        ytd,
        activeMemberships: activeCount,
        averageTicket: ticketCount > 0 ? ticketSum / ticketCount : 0,
        monthly,
        year,
      },
      categories,
      paymentMethods: PAYMENT_METHODS,
    });
  } catch (error) {
    console.error('[ingresos GET]', error);
    return NextResponse.json({ error: 'Error al consultar los ingresos.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const guard = await guardAdmin('panel');
    if (!guard.ok) return guard.response;

    const parsed = incomeCreateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    }
    const d = parsed.data;
    const entry = await prisma.financeEntry.create({
      data: {
        type: 'INCOME',
        concept: d.concept,
        amount: d.amount,
        date: d.date ? new Date(d.date) : new Date(),
        category: d.category,
        paymentMethod: d.paymentMethod,
        notes: d.notes || null,
        receiptUrl: d.receiptUrl || null,
      },
    });
    await logAudit(guard.user, 'CREATE', 'FinanceEntry', entry.id, { type: 'INCOME', concept: entry.concept, amount: entry.amount });
    return NextResponse.json({ success: true, entry }, { status: 201 });
  } catch (error) {
    console.error('[ingresos POST]', error);
    return NextResponse.json({ error: 'Error al registrar el ingreso.' }, { status: 500 });
  }
}
