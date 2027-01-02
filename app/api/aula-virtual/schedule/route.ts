import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const createScheduleSchema = z.object({
  title: z.string().trim().min(2).max(120),
  roomCode: z.string().trim().min(2).max(40).regex(/^[a-zA-Z0-9_-]+$/),
  groupLabel: z.string().trim().min(1).max(60).default('General'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  durationMin: z.number().int().min(15).max(240).default(60),
  topic: z.string().trim().max(400).default(''),
});

export interface ScheduledClass {
  id: string;
  title: string;
  roomCode: string;
  groupLabel: string;
  date: string;
  time: string;
  durationMin: number;
  topic: string;
  instructorName: string;
  startsAtIso: string;
  createdAt: string;
}

function isTeacherRole(role?: string | null) {
  return role === 'SUPERADMIN' || role === 'ADMIN' || role === 'COACH';
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
    }

    const rows = await prisma.auditLog.findMany({
      where: { entity: 'AULA_SCHEDULE' },
      orderBy: { timestamp: 'desc' },
      take: 100,
    });

    const classes: ScheduledClass[] = rows
      .map((r) => {
        try {
          const d = JSON.parse(r.details || '{}');
          return {
            id: r.id,
            title: String(d.title || 'Clase de ajedrez'),
            roomCode: String(d.roomCode || 'grupo-amateur'),
            groupLabel: String(d.groupLabel || 'General'),
            date: String(d.date || ''),
            time: String(d.time || '18:00'),
            durationMin: Number(d.durationMin || 60),
            topic: String(d.topic || ''),
            instructorName: String(d.instructorName || 'MI Roberto Martín del Campo'),
            startsAtIso: String(d.startsAtIso || `${d.date}T${d.time}:00`),
            createdAt: r.timestamp.toISOString(),
          };
        } catch {
          return null;
        }
      })
      .filter((x): x is ScheduledClass => Boolean(x && x.date))
      .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

    return NextResponse.json({ classes, isTeacher: isTeacherRole(user.role) });
  } catch (error) {
    console.warn('[AulaSchedule GET]', error);
    return NextResponse.json({ classes: [] });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !isTeacherRole(user.role)) {
      return NextResponse.json({ error: 'Solo maestros y administradores pueden agendar clases.' }, { status: 403 });
    }

    const parsed = createScheduleSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos inválidos para agendar la clase.' }, { status: 400 });
    }

    const d = parsed.data;
    const payload = {
      ...d,
      roomCode: d.roomCode.toLowerCase(),
      instructorName: user.name || user.email?.split('@')[0] || 'Maestro Academia Alekhins',
      startsAtIso: `${d.date}T${d.time}:00`,
    };

    const row = await prisma.auditLog.create({
      data: {
        userId: user.id || null,
        userEmail: user.email || null,
        action: payload.roomCode,
        entity: 'AULA_SCHEDULE',
        details: JSON.stringify(payload),
      },
    });

    return NextResponse.json(
      {
        created: true,
        item: { id: row.id, ...payload, createdAt: row.timestamp.toISOString() },
      },
      { status: 201 }
    );
  } catch (error) {
    console.warn('[AulaSchedule POST]', error);
    return NextResponse.json({ error: 'No se pudo agendar la clase.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !isTeacherRole(user.role)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Falta ID.' }, { status: 400 });

    const existing = await prisma.auditLog.findUnique({ where: { id } });
    if (!existing || existing.entity !== 'AULA_SCHEDULE') {
      return NextResponse.json({ error: 'Clase no encontrada.' }, { status: 404 });
    }

    await prisma.auditLog.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.warn('[AulaSchedule DELETE]', error);
    return NextResponse.json({ error: 'No se pudo eliminar.' }, { status: 500 });
  }
}
