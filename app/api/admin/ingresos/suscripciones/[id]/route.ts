import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { guardAdmin, logAudit } from '@/lib/admin';

export const dynamic = 'force-dynamic';

type Ctx = { params: { id: string } };

const dateStr = z.string().refine((v) => !isNaN(new Date(v).getTime()), 'Fecha inválida.');
const schema = z.object({
  planId: z.string().min(1).optional(),
  status: z.string().trim().min(1).max(40).optional(),
  currentPeriodStart: dateStr.optional(),
  currentPeriodEnd: dateStr.optional(),
  cancelAtPeriodEnd: z.boolean().optional(),
});

export async function PUT(req: Request, { params }: Ctx) {
  try {
    const guard = await guardAdmin('manager');
    if (!guard.ok) return guard.response;

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Datos inválidos.' }, { status: 400 });
    }
    const d = parsed.data;
    const existing = await prisma.subscription.findUnique({ where: { id: params.id } });
    if (!existing) return NextResponse.json({ error: 'Suscripción no encontrada.' }, { status: 404 });

    const start = d.currentPeriodStart ? new Date(d.currentPeriodStart) : existing.currentPeriodStart;
    const end = d.currentPeriodEnd ? new Date(d.currentPeriodEnd) : existing.currentPeriodEnd;
    if (end < start) {
      return NextResponse.json({ error: 'El fin del periodo no puede ser anterior al inicio.' }, { status: 400 });
    }
    if (d.planId) {
      const plan = await prisma.trainingPlan.findUnique({ where: { id: d.planId } });
      if (!plan) return NextResponse.json({ error: 'El plan seleccionado no existe.' }, { status: 400 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.update({
        where: { id: params.id },
        data: {
          ...(d.planId ? { planId: d.planId } : {}),
          ...(d.status ? { status: d.status } : {}),
          currentPeriodStart: start,
          currentPeriodEnd: end,
          ...(d.cancelAtPeriodEnd !== undefined ? { cancelAtPeriodEnd: d.cancelAtPeriodEnd } : {}),
        },
        include: { user: { select: { id: true, name: true, email: true } }, plan: true },
      });
      // Mantener sincronizadas las inscripciones vinculadas
      const enrollData: { planId?: string; status?: string } = {};
      if (d.planId && d.planId !== existing.planId) enrollData.planId = d.planId;
      if (d.status && d.status !== existing.status) {
        enrollData.status = d.status === 'CANCELED' ? 'CANCELLED' : d.status === 'ACTIVE' ? 'ACTIVE' : undefined;
      }
      if (enrollData.planId || enrollData.status) {
        await tx.enrollment.updateMany({
          where: { subscriptionId: params.id },
          data: JSON.parse(JSON.stringify(enrollData)),
        });
      }
      return sub;
    });

    await logAudit(guard.user, 'UPDATE', 'Subscription', params.id, {
      before: { planId: existing.planId, status: existing.status, start: existing.currentPeriodStart, end: existing.currentPeriodEnd, cancelAtPeriodEnd: existing.cancelAtPeriodEnd },
      changes: d,
    });
    return NextResponse.json({ success: true, subscription: updated });
  } catch (error) {
    console.error('[ingresos/suscripciones PUT]', error);
    return NextResponse.json({ error: 'Error al actualizar la suscripción.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const guard = await guardAdmin('manager');
    if (!guard.ok) return guard.response;

    const existing = await prisma.subscription.findUnique({
      where: { id: params.id },
      include: { plan: { select: { name: true, price: true } }, user: { select: { email: true } } },
    });
    if (!existing) return NextResponse.json({ error: 'Suscripción no encontrada.' }, { status: 404 });

    const unlinked = await prisma.$transaction(async (tx) => {
      const r = await tx.enrollment.updateMany({
        where: { subscriptionId: params.id },
        data: { subscriptionId: null, status: 'CANCELLED', endDate: new Date() },
      });
      await tx.subscription.delete({ where: { id: params.id } });
      return r.count;
    });

    await logAudit(guard.user, 'DELETE', 'Subscription', params.id, {
      user: existing.user.email,
      plan: existing.plan.name,
      amount: existing.plan.price,
      stripeSubscriptionId: existing.stripeSubscriptionId,
      enrollmentsUnlinked: unlinked,
    });
    return NextResponse.json({ success: true, enrollmentsUnlinked: unlinked });
  } catch (error) {
    console.error('[ingresos/suscripciones DELETE]', error);
    return NextResponse.json({ error: 'Error al eliminar la suscripción.' }, { status: 500 });
  }
}
