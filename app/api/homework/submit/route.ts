import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

const submitSchema = z.object({
  homeworkId: z.string().min(1, 'ID de tarea requerido.'),
  solutionText: z.string().trim().min(1, 'Escribe tu solución antes de entregar.').max(10000),
  solutionMoves: z.string().trim().max(5000).optional().nullable(),
  attachmentUrl: z.string().trim().max(1000).optional().nullable(),
  attachmentName: z.string().trim().max(255).optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Debes iniciar sesión para entregar tareas.' }, { status: 401 });
    }

    const parsed = submitSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Faltan datos de la solución.' },
        { status: 400 }
      );
    }

    const { homeworkId, solutionText, solutionMoves, attachmentUrl, attachmentName } = parsed.data;

    let student = await prisma.student.findUnique({ where: { userId: user.id } });
    if (!student) {
      student = await prisma.student.create({
        data: { userId: user.id, level: 'Principiante' },
      });
    }

    const existingSubmission = await prisma.submission.findFirst({
      where: { homeworkId, studentId: student.id },
    });

    const submission = existingSubmission
      ? await prisma.submission.update({
          where: { id: existingSubmission.id },
          data: {
            solutionText,
            solutionMoves: solutionMoves || null,
            attachmentUrl: attachmentUrl || existingSubmission.attachmentUrl,
            attachmentName: attachmentName || existingSubmission.attachmentName,
            status: 'SUBMITTED',
            submittedAt: new Date(),
          },
        })
      : await prisma.submission.create({
          data: {
            homeworkId,
            studentId: student.id,
            solutionText,
            solutionMoves: solutionMoves || null,
            attachmentUrl: attachmentUrl || null,
            attachmentName: attachmentName || null,
            status: 'SUBMITTED',
          },
        });

    return NextResponse.json({ message: 'Tarea entregada exitosamente.', submission });
  } catch (error: any) {
    console.error('Error al entregar tarea:', error);
    return NextResponse.json({ error: 'Error interno al enviar la entrega.' }, { status: 500 });
  }
}
