import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin } from '@/lib/admin';
import { SUB_STATUSES } from '../_lib';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const guard = await guardAdmin('panel');
    if (!guard.ok) return guard.response;

    const sp = new URL(req.url).searchParams;
    const q = sp.get('q')?.trim();
    const status = sp.get('status');
    const subs = await prisma.subscription.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(q
          ? {
              OR: [
                { user: { name: { contains: q } } },
                { user: { email: { contains: q } } },
                { plan: { name: { contains: q } } },
                { stripeSubscriptionId: { contains: q } },
              ],
            }
          : {}),
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        plan: { select: { id: true, name: true, price: true, billingPeriod: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    const total = subs.reduce((s, x) => s + x.plan.price, 0);
    const statuses = Array.from(new Set([...SUB_STATUSES, ...subs.map((s) => s.status)]));
    return NextResponse.json({ items: subs, total, count: subs.length, statuses });
  } catch (error) {
    console.error('[ingresos/suscripciones GET]', error);
    return NextResponse.json({ error: 'Error al consultar las suscripciones.' }, { status: 500 });
  }
}
