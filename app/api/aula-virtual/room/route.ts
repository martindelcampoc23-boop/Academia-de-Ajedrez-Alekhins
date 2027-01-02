import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const arrowSchema = z.object({
  from: z.string().regex(/^[a-h][1-8]$/),
  to: z.string().regex(/^[a-h][1-8]$/),
  color: z.enum(['green', 'red', 'blue', 'amber']).default('green'),
});

const circleSchema = z.object({
  square: z.string().regex(/^[a-h][1-8]$/),
  color: z.enum(['green', 'red', 'blue', 'amber']).default('green'),
});

const moveEntrySchema = z.object({
  san: z.string(),
  fen: z.string(),
  from: z.string(),
  to: z.string(),
});

const activePdfSchema = z
  .object({
    id: z.string(),
    title: z.string(),
    url: z.string().url(),
  })
  .nullable();

const roomUpdateSchema = z.object({
  code: z.string().trim().min(2).max(40).regex(/^[a-zA-Z0-9_-]+$/),
  fen: z.string().max(120).optional(),
  lastMove: z.object({ from: z.string(), to: z.string() }).nullable().optional(),
  arrows: z.array(arrowSchema).max(40).optional(),
  circles: z.array(circleSchema).max(40).optional(),
  moveHistory: z.array(moveEntrySchema).max(300).optional(),
  activePgnTitle: z.string().max(160).nullable().optional(),
  activeMoveIndex: z.number().int().min(-1).max(400).optional(),
  activePdf: activePdfSchema.optional(),
  orientation: z.enum(['w', 'b']).optional(),
  notes: z.string().max(2000).optional(),
  allowStudentsMove: z.boolean().optional(),
  jitsiServer: z.enum(['jitsi.riot.im', 'vdo.ninja', 'jitsi.member.fsf.org', 'meet.jit.si']).optional(),
  customMeetingUrl: z.string().max(400).nullable().optional(),
  recordingActive: z.boolean().optional(),
  recordingStartedAt: z.string().nullable().optional(),
  readOnlyUserIds: z.array(z.string()).max(100).optional(),
  kickedUserIds: z.array(z.string()).max(100).optional(),
  title: z.string().max(100).optional(),
});

export interface RoomState {
  code: string;
  title: string;
  fen: string;
  lastMove: { from: string; to: string } | null;
  arrows: { from: string; to: string; color: 'green' | 'red' | 'blue' | 'amber' }[];
  circles: { square: string; color: 'green' | 'red' | 'blue' | 'amber' }[];
  moveHistory: { san: string; fen: string; from: string; to: string }[];
  activePgnTitle: string | null;
  activeMoveIndex: number;
  activePdf: { id: string; title: string; url: string } | null;
  orientation: 'w' | 'b';
  notes: string;
  allowStudentsMove: boolean;
  jitsiServer: 'jitsi.riot.im' | 'vdo.ninja' | 'jitsi.member.fsf.org' | 'meet.jit.si';
  customMeetingUrl: string | null;
  recordingActive: boolean;
  recordingStartedAt: string | null;
  readOnlyUserIds: string[];
  kickedUserIds: string[];
  version: number;
  updatedBy: string;
  updatedAt: string;
}

const PRESET_TITLES: Record<string, string> = {
  'grupo-amateur': 'Grupo Amateur (-1800 Elo)',
  'grupo-pro': 'Grupo Pro (+1800 Elo)',
  'clase-1a1': 'Clase Personalizada 1 a 1',
};

function sanitizeCode(raw: string | null) {
  const cleaned = String(raw || 'grupo-amateur')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40);
  return cleaned || 'grupo-amateur';
}

function defaultState(code: string): RoomState {
  return {
    code,
    title: PRESET_TITLES[code] || `Sala ${code.toUpperCase()}`,
    fen: START_FEN,
    lastMove: null,
    arrows: [],
    circles: [],
    moveHistory: [],
    activePgnTitle: null,
    activeMoveIndex: -1,
    activePdf: null,
    orientation: 'w',
    notes: '',
    allowStudentsMove: true,
    jitsiServer: 'jitsi.riot.im',
    customMeetingUrl: null,
    recordingActive: false,
    recordingStartedAt: null,
    readOnlyUserIds: [],
    kickedUserIds: [],
    version: 1,
    updatedBy: 'Sistema',
    updatedAt: new Date().toISOString(),
  };
}

function isTeacherRole(role?: string | null) {
  return role === 'SUPERADMIN' || role === 'ADMIN' || role === 'COACH';
}

async function getRoomRecord(code: string) {
  return prisma.auditLog.findFirst({
    where: { entity: 'AULA_ROOM', action: code },
    orderBy: { timestamp: 'desc' },
  });
}

function parseState(code: string, rawDetails: string | null, fallbackDate?: Date): RoomState {
  const base = defaultState(code);
  if (!rawDetails) return base;
  try {
    const parsed = JSON.parse(rawDetails);
    const validServers = new Set(['jitsi.riot.im', 'vdo.ninja', 'jitsi.member.fsf.org', 'meet.jit.si']);
    const safeServer = validServers.has(parsed.jitsiServer) ? parsed.jitsiServer : 'jitsi.riot.im';
    return {
      ...base,
      ...parsed,
      code,
      jitsiServer: safeServer,
      arrows: Array.isArray(parsed.arrows) ? parsed.arrows : [],
      circles: Array.isArray(parsed.circles) ? parsed.circles : [],
      moveHistory: Array.isArray(parsed.moveHistory) ? parsed.moveHistory : [],
      readOnlyUserIds: Array.isArray(parsed.readOnlyUserIds) ? parsed.readOnlyUserIds : [],
      kickedUserIds: Array.isArray(parsed.kickedUserIds) ? parsed.kickedUserIds : [],
      version: Number(parsed.version || 1),
      updatedAt: parsed.updatedAt || fallbackDate?.toISOString() || base.updatedAt,
    };
  } catch {
    return base;
  }
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Inicia sesión para entrar al Aula Virtual.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const code = sanitizeCode(searchParams.get('code'));
    const sinceParam = searchParams.get('since');
    const sinceVersion = sinceParam ? Number(sinceParam) : 0;

    const record = await getRoomRecord(code);
    const state = parseState(code, record?.details || null, record?.timestamp);

    if (sinceVersion > 0 && state.version === sinceVersion) {
      return NextResponse.json({ unchanged: true, version: state.version });
    }

    return NextResponse.json({
      unchanged: false,
      state,
      isTeacher: isTeacherRole(user.role),
    });
  } catch (error) {
    console.warn('[AulaVirtual GET]', error);
    return NextResponse.json({ error: 'Error al consultar la sala.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Inicia sesión para interactuar en el Aula Virtual.' }, { status: 401 });
    }

    const parsed = roomUpdateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos inválidos para la sala.' }, { status: 400 });
    }

    const input = parsed.data;
    const code = sanitizeCode(input.code);
    const teacher = isTeacherRole(user.role);

    const existing = await getRoomRecord(code);
    const current = parseState(code, existing?.details || null, existing?.timestamp);

    // Si el maestro expulsó o puso en solo lectura al alumno
    const userKey = user.id || user.email;
    if (!teacher && current.kickedUserIds.includes(userKey)) {
      return NextResponse.json(
        { error: 'Fuiste retirado temporalmente de esta sala por el maestro.', state: current },
        { status: 403 }
      );
    }
    if (!teacher && (!current.allowStudentsMove || current.readOnlyUserIds.includes(userKey))) {
      return NextResponse.json(
        { error: 'El maestro tiene el tablero en modo solo lectura para ti.', state: current },
        { status: 403 }
      );
    }

    const next: RoomState = {
      ...current,
      fen: input.fen !== undefined ? input.fen : current.fen,
      lastMove: input.lastMove !== undefined ? input.lastMove : current.lastMove,
      arrows: input.arrows !== undefined ? input.arrows : current.arrows,
      circles: input.circles !== undefined ? input.circles : current.circles,
      moveHistory: input.moveHistory !== undefined ? input.moveHistory : current.moveHistory,
      activePgnTitle: input.activePgnTitle !== undefined ? input.activePgnTitle : current.activePgnTitle,
      activeMoveIndex: input.activeMoveIndex !== undefined ? input.activeMoveIndex : current.activeMoveIndex,
      activePdf: teacher && input.activePdf !== undefined ? input.activePdf : current.activePdf,
      // Solo maestros cambian ajustes de la clase (orientación global, notas, permisos, servidor Jitsi, título)
      orientation: teacher && input.orientation !== undefined ? input.orientation : current.orientation,
      notes: teacher && input.notes !== undefined ? input.notes : current.notes,
      allowStudentsMove:
        teacher && input.allowStudentsMove !== undefined
          ? input.allowStudentsMove
          : current.allowStudentsMove,
      jitsiServer: teacher && input.jitsiServer !== undefined ? input.jitsiServer : current.jitsiServer,
      customMeetingUrl:
        teacher && input.customMeetingUrl !== undefined ? input.customMeetingUrl : current.customMeetingUrl,
      recordingActive:
        teacher && input.recordingActive !== undefined ? input.recordingActive : current.recordingActive,
      recordingStartedAt:
        teacher && input.recordingStartedAt !== undefined
          ? input.recordingStartedAt
          : current.recordingStartedAt,
      readOnlyUserIds:
        teacher && input.readOnlyUserIds !== undefined ? input.readOnlyUserIds : current.readOnlyUserIds,
      kickedUserIds:
        teacher && input.kickedUserIds !== undefined ? input.kickedUserIds : current.kickedUserIds,
      title: teacher && input.title !== undefined ? input.title : current.title,
      version: current.version + 1,
      updatedBy: user.name || user.email?.split('@')[0] || 'Participante',
      updatedAt: new Date().toISOString(),
    };

    if (existing) {
      await prisma.auditLog.update({
        where: { id: existing.id },
        data: {
          userId: user.id || null,
          userEmail: user.email || null,
          details: JSON.stringify(next),
          timestamp: new Date(),
        },
      });
    } else {
      await prisma.auditLog.create({
        data: {
          userId: user.id || null,
          userEmail: user.email || null,
          action: code,
          entity: 'AULA_ROOM',
          details: JSON.stringify(next),
        },
      });
    }

    return NextResponse.json({ saved: true, state: next });
  } catch (error) {
    console.warn('[AulaVirtual POST]', error);
    return NextResponse.json({ error: 'No se pudo actualizar la sala.' }, { status: 500 });
  }
}
