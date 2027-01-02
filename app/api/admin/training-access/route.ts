import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const schema = z.object({
  userId: z.string().min(1),
  allowed: z.boolean(),
});

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (
      !currentUser ||
      !['SUPERADMIN', 'ADMIN', 'COACH'].includes(currentUser.role)
    ) {
      return NextResponse.json(
        { error: 'Solo Superadmin, Admin o Maestro pueden autorizar acceso.' },
        { status: 403 }
      );
    }

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
    }

    const { userId, allowed } = parsed.data;
    await prisma.auditLog.create({
      data: {
        userId: currentUser.id || null,
        userEmail: currentUser.email || null,
        action: userId,
        entity: 'TRAINING_AUTH',
        details: JSON.stringify({
          allowed,
          authorizedBy: currentUser.name || currentUser.email,
        }),
      },
    });

    return NextResponse.json({ updated: true, userId, allowed });
  } catch (error) {
    console.warn('[TrainingAccess POST]', error);
    return NextResponse.json({ error: 'No se pudo actualizar el permiso.' }, { status: 500 });
  }
}
