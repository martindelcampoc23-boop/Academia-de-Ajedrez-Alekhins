import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { canAccessTraining } from '@/lib/trainingAccess';

export const dynamic = 'force-dynamic';

const runSchema = z.object({
  mode: z.enum(['storm', 'rush', 'theme', 'coordinates']),
  score: z.number().int().min(0),
  solved: z.number().int().min(0),
  attempts: z.number().int().min(0),
  bestStreak: z.number().int().min(0),
  durationSec: z.number().int().min(0),
  failedIds: z.array(z.string()).max(100).default([]),
});

export interface StoredRun {
  id: string;
  mode: 'storm' | 'rush' | 'theme' | 'coordinates';
  score: number;
  solved: number;
  attempts: number;
  bestStreak: number;
  durationSec: number;
  failedIds: string[];
  timestamp: string;
  userEmail?: string;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    const access = await canAccessTraining(user);
    if (!access.allowed) {
      return NextResponse.json({ authenticated: Boolean(user), allowed: false, history: [], leaderboard: [] }, { status: 403 });
    }

    const [myRows, topRows] = await Promise.all([
      user?.id
        ? prisma.auditLog.findMany({
            where: { entity: 'TRAINING_RUN', userId: user.id },
            orderBy: { timestamp: 'desc' },
            take: 40,
          })
        : Promise.resolve([]),
      prisma.auditLog.findMany({
        where: { entity: 'TRAINING_RUN', action: 'storm' },
        orderBy: { timestamp: 'desc' },
        take: 100,
        include: { user: { select: { name: true, role: true } } },
      }),
    ]);

    const parseDetails = (raw: string | null) => {
      try {
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    };

    const history: StoredRun[] = myRows.map((r) => {
      const d = parseDetails(r.details);
      return {
        id: r.id,
        mode: (r.action as StoredRun['mode']) || 'storm',
        score: Number(d.score || 0),
        solved: Number(d.solved || 0),
        attempts: Number(d.attempts || 0),
        bestStreak: Number(d.bestStreak || 0),
        durationSec: Number(d.durationSec || 0),
        failedIds: Array.isArray(d.failedIds) ? d.failedIds : [],
        timestamp: r.timestamp.toISOString(),
        userEmail: r.userEmail || undefined,
      };
    });

    // Ranking de Puzzle Storm (mejor marca por usuario)
    const bestByUser = new Map<string, { name: string; role: string; score: number; bestStreak: number; timestamp: string }>();
    for (const row of topRows) {
      const d = parseDetails(row.details);
      const key = row.userId || row.userEmail || row.id;
      const score = Number(d.score || 0);
      const prev = bestByUser.get(key);
      if (!prev || score > prev.score) {
        bestByUser.set(key, {
          name: row.user?.name || row.userEmail?.split('@')[0] || 'Jugador',
          role: row.user?.role || 'STUDENT',
          score,
          bestStreak: Number(d.bestStreak || 0),
          timestamp: row.timestamp.toISOString(),
        });
      }
    }

    const leaderboard = Array.from(bestByUser.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    return NextResponse.json({
      authenticated: Boolean(user),
      history,
      leaderboard,
    });
  } catch (error) {
    console.warn('[TrainingHistory GET]', error);
    return NextResponse.json({ authenticated: false, history: [], leaderboard: [] });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const access = await canAccessTraining(user);
    if (!user || !access.allowed) {
      return NextResponse.json({ saved: false, error: 'No autorizado para guardar entrenamientos.' }, { status: 403 });
    }

    const parsed = runSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos inválidos.' }, { status: 400 });
    }

    const d = parsed.data;
    const row = await prisma.auditLog.create({
      data: {
        userId: user.id || null,
        userEmail: user.email,
        action: d.mode,
        entity: 'TRAINING_RUN',
        details: JSON.stringify(d),
      },
    });

    return NextResponse.json({ saved: true, id: row.id }, { status: 201 });
  } catch (error) {
    console.warn('[TrainingHistory POST]', error);
    return NextResponse.json({ saved: false }, { status: 200 });
  }
}
