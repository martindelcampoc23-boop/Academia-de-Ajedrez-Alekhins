import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const createHomeworkSchema = z.object({
  title: z.string().trim().min(2, 'El título es obligatorio.').max(160),
  description: z.string().trim().min(2, 'La descripción es obligatoria.').max(5000),
  fen: z.string().trim().max(120).optional().nullable(),
  pgn: z.string().trim().max(50000).optional().nullable(),
  solution: z.string().trim().max(5000).optional().nullable(),
  dueDate: z.string().optional().nullable(),
  planId: z.string().optional().nullable(),
  attachmentUrl: z.string().trim().max(1000).optional().nullable(),
  attachmentName: z.string().trim().max(255).optional().nullable(),
});

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Debes iniciar sesión para ver las tareas.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const planId = searchParams.get('planId');
    const isStaff = ['SUPERADMIN', 'ADMIN', 'COACH'].includes(user.role);

    const homeworks = await prisma.homework.findMany({
      where: planId ? { planId } : undefined,
      include: {
        plan: { select: { id: true, name: true, level: true } },
        submissions: isStaff
          ? {
              include: {
                student: {
                  include: {
                    user: { select: { name: true, email: true, image: true } },
                  },
                },
              },
            }
          : {
              // Alumnos y clientes únicamente ven sus propias entregas (evita fuga de PII)
              where: { student: { userId: user.id } },
              include: {
                student: {
                  include: {
                    user: { select: { name: true, email: true, image: true } },
                  },
                },
              },
            },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ homeworks });
  } catch (error: any) {
    console.error('Error al obtener tareas:', error);
    return NextResponse.json({ error: 'Error al consultar tareas.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !['SUPERADMIN', 'ADMIN', 'COACH'].includes(user.role)) {
      return NextResponse.json({ error: 'No autorizado para crear tareas.' }, { status: 403 });
    }

    const parsed = createHomeworkSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Datos de tarea inválidos.' },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const dueDate = d.dueDate ? new Date(d.dueDate) : null;
    if (dueDate && Number.isNaN(dueDate.getTime())) {
      return NextResponse.json({ error: 'Fecha de entrega inválida.' }, { status: 400 });
    }

    const homework = await prisma.homework.create({
      data: {
        title: d.title,
        description: d.description,
        fen: d.fen || 'r1bqkb1r/pppp1ppp/2n5/4p3/2B1n3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4',
        pgn: d.pgn || null,
        solution: d.solution || null,
        dueDate,
        planId: d.planId || null,
        coachName: user.name || 'MI Roberto Martín del Campo',
        attachmentUrl: d.attachmentUrl || null,
        attachmentName: d.attachmentName || null,
      },
    });

    return NextResponse.json({ message: 'Tarea creada exitosamente.', homework }, { status: 201 });
  } catch (error: any) {
    console.error('Error al crear tarea:', error);
    return NextResponse.json({ error: 'Error interno al crear tarea.' }, { status: 500 });
  }
}
