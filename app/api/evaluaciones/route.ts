import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const categoryStatSchema = z.object({
  cat: z.string(),
  ok: z.number().int().min(0),
  total: z.number().int().min(0),
});

const answerDetailSchema = z.object({
  id: z.string(),
  category: z.string(),
  level: z.number().int().min(1).max(4),
  prompt: z.string(),
  chosen: z.string(),
  correct: z.string(),
  isCorrect: z.boolean(),
});

const createTestSchema = z.object({
  mode: z.enum(['quick', 'complete']),
  correctCount: z.number().int().min(0),
  answeredCount: z.number().int().min(0),
  totalChessQuestions: z.number().int().min(1),
  percentage: z.number().int().min(0).max(100),
  elapsedSec: z.number().int().min(0),
  levelLabel: z.string(),
  eloRange: z.string(),
  recommendedProgram: z.string(),
  secondaryProgram: z.string().optional(),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  byCategory: z.array(categoryStatSchema).default([]),
  profile: z.record(z.string(), z.string()).default({}),
  answers: z.array(answerDetailSchema).default([]),
});

const patchLeadSchema = z.object({
  testId: z.string().min(1),
  leadName: z.string().trim().min(1).max(150),
  leadEmail: z.string().trim().email().max(200),
  leadPhone: z.string().trim().max(50).optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = createTestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos de evaluación inválidos.' }, { status: 400 });
    }

    const user = await getCurrentUser().catch(() => null);
    const data = parsed.data;

    const payload = {
      ...data,
      studentName: user?.name || null,
      studentEmail: user?.email || null,
      leadName: null as string | null,
      leadEmail: null as string | null,
      leadPhone: null as string | null,
    };

    const row = await prisma.auditLog.create({
      data: {
        userId: user?.id || null,
        userEmail: user?.email || null,
        action: data.mode,
        entity: 'LEVEL_TEST',
        details: JSON.stringify(payload),
      },
    });

    return NextResponse.json({ saved: true, testId: row.id }, { status: 201 });
  } catch (error) {
    console.warn('[Evaluaciones POST]', error);
    return NextResponse.json({ saved: false }, { status: 200 });
  }
}

export async function PATCH(req: Request) {
  try {
    const parsed = patchLeadSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Datos de contacto inválidos.' }, { status: 400 });
    }

    const { testId, leadName, leadEmail, leadPhone } = parsed.data;
    const existing = await prisma.auditLog.findUnique({ where: { id: testId } });
    if (!existing || existing.entity !== 'LEVEL_TEST') {
      return NextResponse.json({ error: 'Evaluación no encontrada.' }, { status: 404 });
    }

    let details: Record<string, any> = {};
    try {
      details = existing.details ? JSON.parse(existing.details) : {};
    } catch {
      details = {};
    }

    // Evitar sobrescribir los datos de contacto de una evaluación ya registrada
    if (details.leadEmail && details.leadEmail !== leadEmail) {
      return NextResponse.json(
        { error: 'Esta evaluación ya tiene datos de contacto registrados.' },
        { status: 409 }
      );
    }

    const updated = {
      ...details,
      leadName,
      leadEmail,
      leadPhone: leadPhone || null,
    };

    await prisma.auditLog.update({
      where: { id: testId },
      data: {
        userEmail: existing.userEmail || leadEmail,
        details: JSON.stringify(updated),
      },
    });

    return NextResponse.json({ updated: true });
  } catch (error) {
    console.warn('[Evaluaciones PATCH]', error);
    return NextResponse.json({ updated: false }, { status: 200 });
  }
}
