import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const positionSnapSchema = z.object({
  fen: z.string().max(120),
  label: z.string().max(160).optional(),
  timestamp: z.string(),
});

const attendeeSchema = z.object({
  userId: z.string(),
  name: z.string(),
  role: z.string(),
  joinedAt: z.string().optional(),
});

const createReportSchema = z.object({
  roomCode: z.string().min(2).max(40),
  title: z.string().min(2).max(160),
  startedAt: z.string(),
  endedAt: z.string(),
  durationMin: z.number().int().min(1).max(600),
  notes: z.string().max(4000).default(''),
  attendees: z.array(attendeeSchema).default([]),
  positions: z.array(positionSnapSchema).max(60).default([]),
  pgnTitles: z.array(z.string()).max(30).default([]),
  pdfs: z.array(z.object({ title: z.string(), url: z.string() })).max(20).default([]),
  movesEs: z.array(z.string()).max(300).default([]),
});

export interface ClassReport {
  id: string;
  roomCode: string;
  title: string;
  instructorName: string;
  startedAt: string;
  endedAt: string;
  durationMin: number;
  notes: string;
  attendees: { userId: string; name: string; role: string; joinedAt?: string }[];
  positions: { fen: string; label?: string; timestamp: string }[];
  pgnTitles: string[];
  pdfs: { title: string; url: string }[];
  movesEs: string[];
  duelSummary: {
    totalRounds: number;
    ranking: { name: string; score: number; solvedCount: number; bestTimeMs: number | null }[];
  } | null;
  createdAt: string;
}

function isTeacherRole(role?: string | null) {
  return role === 'SUPERADMIN' || role === 'ADMIN' || role === 'COACH';
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const codeFilter = searchParams.get('code')?.trim().toLowerCase();

    const rows = await prisma.auditLog.findMany({
      where: {
        entity: 'AULA_REPORT',
        ...(codeFilter ? { action: codeFilter } : {}),
      },
      orderBy: { timestamp: 'desc' },
      take: 60,
    });

    const reports: ClassReport[] = rows
      .map((r) => {
        try {
          const d = JSON.parse(r.details || '{}');
          return {
            id: r.id,
            roomCode: String(d.roomCode || r.action || 'grupo-amateur'),
            title: String(d.title || 'Clase grabada'),
            instructorName: String(d.instructorName || 'Maestro Academia Alekhins'),
            startedAt: String(d.startedAt || r.timestamp.toISOString()),
            endedAt: String(d.endedAt || r.timestamp.toISOString()),
            durationMin: Number(d.durationMin || 1),
            notes: String(d.notes || ''),
            attendees: Array.isArray(d.attendees) ? d.attendees : [],
            positions: Array.isArray(d.positions) ? d.positions : [],
            pgnTitles: Array.isArray(d.pgnTitles) ? d.pgnTitles : [],
            pdfs: Array.isArray(d.pdfs) ? d.pdfs : [],
            movesEs: Array.isArray(d.movesEs) ? d.movesEs : [],
            duelSummary: d.duelSummary || null,
            createdAt: r.timestamp.toISOString(),
          };
        } catch {
          return null;
        }
      })
      .filter((x): x is ClassReport => Boolean(x));

    return NextResponse.json({ reports, isTeacher: isTeacherRole(user.role) });
  } catch (error) {
    console.warn('[AulaReports GET]', error);
    return NextResponse.json({ reports: [] });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !isTeacherRole(user.role)) {
      return NextResponse.json(
        { error: 'Solo maestros o admins pueden generar reportes de clase.' },
        { status: 403 }
      );
    }

    const parsed = createReportSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos de reporte inválidos.' }, { status: 400 });
    }

    const d = parsed.data;
    const code = d.roomCode.toLowerCase().replace(/[^a-z0-9_-]/g, '');

    // Adjuntar automáticamente el último Duelo Táctico de esa sala (si hubo participantes)
    let duelSummary: ClassReport['duelSummary'] = null;
    try {
      const duelRow = await prisma.auditLog.findFirst({
        where: { entity: 'AULA_DUEL', action: code },
        orderBy: { timestamp: 'desc' },
      });
      if (duelRow?.details) {
        const duel = JSON.parse(duelRow.details);
        const players = Object.values(duel.participants || {}) as any[];
        if (players.some((p) => (p.score || 0) > 0 || (p.solvedCount || 0) > 0)) {
          const ranking = players
            .sort((a, b) => (b.score || 0) - (a.score || 0) || (b.solvedCount || 0) - (a.solvedCount || 0))
            .slice(0, 10)
            .map((p) => ({
              name: String(p.name || 'Jugador'),
              score: Number(p.score || 0),
              solvedCount: Number(p.solvedCount || 0),
              bestTimeMs: p.bestTimeMs ?? null,
            }));
          duelSummary = {
            totalRounds: Number(duel.totalRounds || 0),
            ranking,
          };
        }
      }
    } catch {}

    const payload = {
      ...d,
      roomCode: code,
      instructorName: user.name || user.email?.split('@')[0] || 'Maestro',
      duelSummary,
    };

    const row = await prisma.auditLog.create({
      data: {
        userId: user.id || null,
        userEmail: user.email || null,
        action: code,
        entity: 'AULA_REPORT',
        details: JSON.stringify(payload),
      },
    });

    return NextResponse.json(
      { saved: true, report: { id: row.id, ...payload, createdAt: row.timestamp.toISOString() } },
      { status: 201 }
    );
  } catch (error) {
    console.warn('[AulaReports POST]', error);
    return NextResponse.json({ error: 'No se pudo guardar el reporte.' }, { status: 500 });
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
    if (!existing || existing.entity !== 'AULA_REPORT') {
      return NextResponse.json({ error: 'Reporte no encontrado.' }, { status: 404 });
    }

    await prisma.auditLog.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.warn('[AulaReports DELETE]', error);
    return NextResponse.json({ error: 'No se pudo eliminar.' }, { status: 500 });
  }
}
