import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const gradeSchema = z.object({
  submissionId: z.string().min(1, 'ID de entrega requerido.'),
  grade: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0, 'La calificación debe ser >= 0.').max(100, 'La calificación máxima es 100.').nullable()
  ),
  feedback: z.string().trim().max(4000).optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !['SUPERADMIN', 'ADMIN', 'COACH'].includes(user.role)) {
      return NextResponse.json({ error: 'No autorizado para calificar tareas.' }, { status: 403 });
    }

    const parsed = gradeSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos de calificación inválidos.' },
        { status: 400 }
      );
    }

    const { submissionId, grade, feedback } = parsed.data;

    const updated = await prisma.submission.update({
      where: { id: submissionId },
      data: {
        grade,
        feedback: feedback || null,
        status: 'REVIEWED',
        reviewedAt: new Date(),
      },
      include: {
        homework: true,
        student: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
      },
    });

    return NextResponse.json({ message: 'Calificación y feedback guardados.', submission: updated });
  } catch (error: any) {
    console.error('Error al calificar entrega:', error);
    return NextResponse.json({ error: 'Error interno al calificar la tarea.' }, { status: 500 });
  }
}
