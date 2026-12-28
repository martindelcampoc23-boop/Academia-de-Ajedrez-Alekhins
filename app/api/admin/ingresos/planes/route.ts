import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { guardAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const guard = await guardAdmin('panel');
    if (!guard.ok) return guard.response;
    const plans = await prisma.trainingPlan.findMany({
      select: { id: true, name: true, price: true, billingPeriod: true },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json({ plans });
  } catch (error) {
    console.error('[ingresos/planes GET]', error);
    return NextResponse.json({ error: 'Error al consultar los planes.' }, { status: 500 });
  }
}
