import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { CHESS_PUZZLES, type PuzzleTheme } from '@/lib/puzzlesData';

export const dynamic = 'force-dynamic';

export interface DuelPlayerRoundResult {
  solved: boolean;
  attempts: number;
  points: number;
  elapsedMs: number;
  rank?: number;
}

export interface DuelParticipant {
  userId: string;
  name: string;
  role: string;
  score: number;
  solvedCount: number;
  wrongAttempts: number;
  bestTimeMs: number | null;
  rounds: Record<number, DuelPlayerRoundResult>;
  lastSeenAt: string;
}

export interface DuelState {
  code: string;
  status: 'idle' | 'playing' | 'between_rounds' | 'finished';
  totalRounds: number;
  roundSeconds: number;
  difficulty: 'all' | 'init' | 'amateur' | 'pro';
  theme: 'Todos' | PuzzleTheme;
  puzzleIds: string[];
  currentRound: number; // 0-indexed
  roundStartedAt: string | null;
  participants: Record<string, DuelParticipant>;
  version: number;
  updatedAt: string;
}

const duelActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('join'),
    code: z.string().min(2).max(40),
  }),
  z.object({
    action: z.literal('start'),
    code: z.string().min(2).max(40),
    totalRounds: z.number().int().min(1).max(15).default(5),
    roundSeconds: z.number().int().min(15).max(180).default(45),
    difficulty: z.enum(['all', 'init', 'amateur', 'pro']).default('all'),
    theme: z.string().default('Todos'),
  }),
  z.object({
    action: z.literal('submit'),
    code: z.string().min(2).max(40),
    roundIndex: z.number().int().min(0),
    solved: z.boolean(),
    elapsedMs: z.number().int().min(0).max(300000),
  }),
  z.object({
    action: z.literal('next_round'),
    code: z.string().min(2).max(40),
  }),
  z.object({
    action: z.literal('show_round_results'),
    code: z.string().min(2).max(40),
  }),
  z.object({
    action: z.literal('finish'),
    code: z.string().min(2).max(40),
  }),
  z.object({
    action: z.literal('reset'),
    code: z.string().min(2).max(40),
  }),
]);

function sanitizeCode(raw: string | null) {
  const cleaned = String(raw || 'grupo-amateur')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40);
  return cleaned || 'grupo-amateur';
}

function isTeacherRole(role?: string | null) {
  return role === 'SUPERADMIN' || role === 'ADMIN' || role === 'COACH';
}

function defaultDuel(code: string): DuelState {
  return {
    code,
    status: 'idle',
    totalRounds: 5,
    roundSeconds: 45,
    difficulty: 'all',
    theme: 'Todos',
    puzzleIds: [],
    currentRound: 0,
    roundStartedAt: null,
    participants: {},
    version: 1,
    updatedAt: new Date().toISOString(),
  };
}

function pickPuzzles(totalRounds: number, difficulty: DuelState['difficulty'], theme: string): string[] {
  let pool = CHESS_PUZZLES.filter((p) => {
    if (theme !== 'Todos' && !p.themes.includes(theme as PuzzleTheme)) return false;
    if (difficulty === 'init' && p.rating >= 1100) return false;
    if (difficulty === 'amateur' && (p.rating < 1100 || p.rating > 1699)) return false;
    if (difficulty === 'pro' && p.rating < 1700) return false;
    return true;
  });

  if (pool.length < totalRounds) {
    pool = CHESS_PUZZLES;
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  // Orden ligeramente ascendente dentro del duelo para emoción progresiva
  return shuffled
    .slice(0, totalRounds)
    .sort((a, b) => a.rating - b.rating)
    .map((p) => p.id);
}

async function getDuelRecord(code: string) {
  return prisma.auditLog.findFirst({
    where: { entity: 'AULA_DUEL', action: code },
    orderBy: { timestamp: 'desc' },
  });
}

function parseDuel(code: string, raw: string | null): DuelState {
  const base = defaultDuel(code);
  if (!raw) return base;
  try {
    const p = JSON.parse(raw);
    return {
      ...base,
      ...p,
      code,
      puzzleIds: Array.isArray(p.puzzleIds) ? p.puzzleIds : [],
      participants: p.participants && typeof p.participants === 'object' ? p.participants : {},
      version: Number(p.version || 1),
    };
  } catch {
    return base;
  }
}

async function saveDuel(
  code: string,
  existingId: string | null,
  state: DuelState,
  userId: string | null,
  userEmail: string | null
) {
  const next: DuelState = {
    ...state,
    version: state.version + 1,
    updatedAt: new Date().toISOString(),
  };

  if (existingId) {
    await prisma.auditLog.update({
      where: { id: existingId },
      data: {
        userId,
        userEmail,
        details: JSON.stringify(next),
        timestamp: new Date(),
      },
    });
  } else {
    await prisma.auditLog.create({
      data: {
        userId,
        userEmail,
        action: code,
        entity: 'AULA_DUEL',
        details: JSON.stringify(next),
      },
    });
  }

  return next;
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Inicia sesión para entrar al Duelo Táctico.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const code = sanitizeCode(searchParams.get('code'));
    const since = Number(searchParams.get('since') || 0);

    const record = await getDuelRecord(code);
    const state = parseDuel(code, record?.details || null);

    if (since > 0 && state.version === since) {
      return NextResponse.json({ unchanged: true, version: state.version });
    }

    return NextResponse.json({ unchanged: false, state, isTeacher: isTeacherRole(user.role) });
  } catch (error) {
    console.warn('[AulaDuel GET]', error);
    return NextResponse.json({ error: 'Error al consultar el duelo.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Inicia sesión para participar.' }, { status: 401 });
    }

    const parsed = duelActionSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Acción inválida.' }, { status: 400 });
    }

    const body = parsed.data;
    const code = sanitizeCode(body.code);
    const teacher = isTeacherRole(user.role);
    const playerId = user.id || user.email;
    const playerName = user.name || user.email?.split('@')[0] || 'Jugador';

    const existing = await getDuelRecord(code);
    const current = parseDuel(code, existing?.details || null);

    const ensureParticipant = (st: DuelState): DuelParticipant => {
      if (!st.participants[playerId]) {
        st.participants[playerId] = {
          userId: playerId,
          name: playerName,
          role: user.role,
          score: 0,
          solvedCount: 0,
          wrongAttempts: 0,
          bestTimeMs: null,
          rounds: {},
          lastSeenAt: new Date().toISOString(),
        };
      }
      st.participants[playerId].name = playerName;
      st.participants[playerId].lastSeenAt = new Date().toISOString();
      return st.participants[playerId];
    };

    if (body.action === 'join') {
      ensureParticipant(current);
      const saved = await saveDuel(code, existing?.id || null, current, user.id || null, user.email || null);
      return NextResponse.json({ state: saved });
    }

    if (body.action === 'start') {
      if (!teacher) {
        return NextResponse.json({ error: 'Solo el maestro puede iniciar el duelo.' }, { status: 403 });
      }
      const puzzleIds = pickPuzzles(body.totalRounds, body.difficulty, body.theme);
      // Conservar jugadores ya presentes en el lobby pero reiniciar puntajes
      const freshParticipants: Record<string, DuelParticipant> = {};
      for (const [k, p] of Object.entries(current.participants)) {
        freshParticipants[k] = {
          ...p,
          score: 0,
          solvedCount: 0,
          wrongAttempts: 0,
          bestTimeMs: null,
          rounds: {},
        };
      }
      const next: DuelState = {
        code,
        status: 'playing',
        totalRounds: puzzleIds.length,
        roundSeconds: body.roundSeconds,
        difficulty: body.difficulty,
        theme: (body.theme as DuelState['theme']) || 'Todos',
        puzzleIds,
        currentRound: 0,
        roundStartedAt: new Date().toISOString(),
        participants: freshParticipants,
        version: current.version,
        updatedAt: new Date().toISOString(),
      };
      const saved = await saveDuel(code, existing?.id || null, next, user.id || null, user.email || null);
      return NextResponse.json({ state: saved });
    }

    if (body.action === 'submit') {
      if (current.status !== 'playing' || body.roundIndex !== current.currentRound) {
        return NextResponse.json({ state: current });
      }
      const p = ensureParticipant(current);
      const rIdx = body.roundIndex;
      const existingRound = p.rounds[rIdx] || {
        solved: false,
        attempts: 0,
        points: 0,
        elapsedMs: 0,
      };

      // Ya resolvió esta ronda: ignorar duplicados
      if (existingRound.solved) {
        return NextResponse.json({ state: current });
      }

      existingRound.attempts += 1;

      if (body.solved) {
        const roundMs = current.roundSeconds * 1000;
        const clampedMs = Math.min(roundMs, Math.max(0, body.elapsedMs));
        const serverElapsed = current.roundStartedAt
          ? Math.max(0, Date.now() - new Date(current.roundStartedAt).getTime())
          : clampedMs;
        const effectiveMs = Math.min(roundMs, Math.max(clampedMs, Math.min(serverElapsed, roundMs)));

        // Calcular posición de llegada en esta ronda (1°, 2°, 3°...)
        const alreadySolvedCount = Object.values(current.participants).filter(
          (pl) => pl.userId !== playerId && pl.rounds[rIdx]?.solved
        ).length;
        const rank = alreadySolvedCount + 1;
        const podiumBonus = rank === 1 ? 150 : rank === 2 ? 100 : rank === 3 ? 50 : 0;

        // Fórmula competitiva: 500 base + hasta 500 por velocidad - 60 por intento fallido previo
        const speedRatio = Math.max(0, 1 - effectiveMs / roundMs);
        const speedBonus = Math.round(speedRatio * 500);
        const penalty = (existingRound.attempts - 1) * 60;
        const pointsEarned = Math.max(150, 500 + speedBonus + podiumBonus - penalty);

        existingRound.solved = true;
        existingRound.points = pointsEarned;
        existingRound.elapsedMs = Math.round(effectiveMs);
        existingRound.rank = rank;
        p.rounds[rIdx] = existingRound;

        p.score += pointsEarned;
        p.solvedCount += 1;
        if (p.bestTimeMs === null || effectiveMs < p.bestTimeMs) {
          p.bestTimeMs = Math.round(effectiveMs);
        }
      } else {
        // Penalización leve por fallo
        p.wrongAttempts += 1;
        p.score = Math.max(0, p.score - 40);
        existingRound.elapsedMs = body.elapsedMs;
        p.rounds[rIdx] = existingRound;
      }

      const saved = await saveDuel(code, existing?.id || null, current, user.id || null, user.email || null);
      return NextResponse.json({ state: saved });
    }

    if (body.action === 'show_round_results') {
      if (!teacher) return NextResponse.json({ error: 'Solo el maestro controla las rondas.' }, { status: 403 });
      current.status = 'between_rounds';
      const saved = await saveDuel(code, existing?.id || null, current, user.id || null, user.email || null);
      return NextResponse.json({ state: saved });
    }

    if (body.action === 'next_round') {
      if (!teacher) return NextResponse.json({ error: 'Solo el maestro controla las rondas.' }, { status: 403 });
      if (current.currentRound + 1 >= current.totalRounds) {
        current.status = 'finished';
        current.roundStartedAt = null;
      } else {
        current.currentRound += 1;
        current.status = 'playing';
        current.roundStartedAt = new Date().toISOString();
      }
      const saved = await saveDuel(code, existing?.id || null, current, user.id || null, user.email || null);
      return NextResponse.json({ state: saved });
    }

    if (body.action === 'finish') {
      if (!teacher) return NextResponse.json({ error: 'Solo el maestro puede finalizar el duelo.' }, { status: 403 });
      current.status = 'finished';
      current.roundStartedAt = null;
      const saved = await saveDuel(code, existing?.id || null, current, user.id || null, user.email || null);
      return NextResponse.json({ state: saved });
    }

    if (body.action === 'reset') {
      if (!teacher) return NextResponse.json({ error: 'Solo el maestro puede reiniciar el duelo.' }, { status: 403 });
      const fresh = defaultDuel(code);
      fresh.version = current.version;
      const saved = await saveDuel(code, existing?.id || null, fresh, user.id || null, user.email || null);
      return NextResponse.json({ state: saved });
    }

    return NextResponse.json({ state: current });
  } catch (error) {
    console.warn('[AulaDuel POST]', error);
    return NextResponse.json({ error: 'Error al procesar el duelo.' }, { status: 500 });
  }
}
