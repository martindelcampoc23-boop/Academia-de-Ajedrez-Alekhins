import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const ACTIVE_WINDOW_MS = 35 * 1000;

export interface LiveParticipant {
  userId: string;
  name: string;
  email?: string;
  role: string;
  joinedAt: string;
  lastSeenAt: string;
}

const heartbeatSchema = z.object({
  code: z.string().min(2).max(40),
  leave: z.boolean().optional(),
});

function sanitizeCode(raw: string | null) {
  return (
    String(raw || 'grupo-amateur')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '')
      .slice(0, 40) || 'grupo-amateur'
  );
}

function pruneActive(map: Record<string, LiveParticipant>): LiveParticipant[] {
  const cutoff = Date.now() - ACTIVE_WINDOW_MS;
  return Object.values(map)
    .filter((p) => {
      const ts = new Date(p.lastSeenAt).getTime();
      return !isNaN(ts) && ts >= cutoff;
    })
    .sort((a, b) => {
      const aCoach = ['SUPERADMIN', 'ADMIN', 'COACH'].includes(a.role) ? 0 : 1;
      const bCoach = ['SUPERADMIN', 'ADMIN', 'COACH'].includes(b.role) ? 0 : 1;
      if (aCoach !== bCoach) return aCoach - bCoach;
      return a.name.localeCompare(b.name, 'es');
    });
}

async function getRow(code: string) {
  return prisma.auditLog.findFirst({
    where: { entity: 'AULA_PRESENCE', action: code },
    orderBy: { timestamp: 'desc' },
  });
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const code = sanitizeCode(searchParams.get('code'));
    const row = await getRow(code);
    let map: Record<string, LiveParticipant> = {};
    if (row?.details) {
      try {
        map = JSON.parse(row.details);
      } catch {
        map = {};
      }
    }

    return NextResponse.json({ participants: pruneActive(map) });
  } catch (error) {
    console.warn('[AulaPresence GET]', error);
    return NextResponse.json({ participants: [] });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });

    const parsed = heartbeatSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });

    const code = sanitizeCode(parsed.data.code);
    const key = user.id || user.email;
    const nowIso = new Date().toISOString();

    const row = await getRow(code);
    let map: Record<string, LiveParticipant> = {};
    if (row?.details) {
      try {
        map = JSON.parse(row.details);
      } catch {
        map = {};
      }
    }

    // Limpiar expirados
    const cutoff = Date.now() - ACTIVE_WINDOW_MS;
    for (const [k, v] of Object.entries(map)) {
      if (new Date(v.lastSeenAt).getTime() < cutoff) delete map[k];
    }

    if (parsed.data.leave) {
      delete map[key];
    } else {
      map[key] = {
        userId: key,
        name: user.name || user.email?.split('@')[0] || 'Participante',
        email: user.email,
        role: user.role,
        joinedAt: map[key]?.joinedAt || nowIso,
        lastSeenAt: nowIso,
      };
    }

    if (row) {
      await prisma.auditLog.update({
        where: { id: row.id },
        data: { details: JSON.stringify(map), timestamp: new Date() },
      });
    } else {
      await prisma.auditLog.create({
        data: {
          userId: user.id || null,
          userEmail: user.email || null,
          action: code,
          entity: 'AULA_PRESENCE',
          details: JSON.stringify(map),
        },
      });
    }

    return NextResponse.json({ participants: pruneActive(map) });
  } catch (error) {
    console.warn('[AulaPresence POST]', error);
    return NextResponse.json({ participants: [] });
  }
}
