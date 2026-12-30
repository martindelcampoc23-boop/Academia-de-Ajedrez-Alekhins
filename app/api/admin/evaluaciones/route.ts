import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function isAuthorized(role?: string | null) {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || !isAuthorized(user.role)) {
      return NextResponse.json({ error: 'Acceso restringido a Admin y Superadmin.' }, { status: 403 });
    }

    const rows = await prisma.auditLog.findMany({
      where: { entity: 'LEVEL_TEST' },
      orderBy: { timestamp: 'desc' },
      take: 250,
      include: { user: { select: { name: true, email: true, role: true } } },
    });

    const results = rows.map((r) => {
      let d: any = {};
      try {
        d = r.details ? JSON.parse(r.details) : {};
      } catch {
        d = {};
      }

      return {
        id: r.id,
        timestamp: r.timestamp.toISOString(),
        mode: (r.action === 'complete' ? 'complete' : 'quick') as 'quick' | 'complete',
        displayName:
          d.leadName ||
          d.studentName ||
          r.user?.name ||
          (d.leadEmail || r.userEmail ? (d.leadEmail || r.userEmail).split('@')[0] : 'Visitante anónimo'),
        email: d.leadEmail || d.studentEmail || r.user?.email || r.userEmail || null,
        phone: d.leadPhone || null,
        hasContact: Boolean(d.leadEmail || d.leadName || d.studentEmail || r.user?.email),
        isRegisteredUser: Boolean(r.userId),
        correctCount: Number(d.correctCount || 0),
        answeredCount: Number(d.answeredCount || 0),
        totalChessQuestions: Number(d.totalChessQuestions || d.answeredCount || 0),
        percentage: Number(d.percentage || 0),
        elapsedSec: Number(d.elapsedSec || 0),
        levelLabel: String(d.levelLabel || 'Sin clasificar'),
        eloRange: String(d.eloRange || '—'),
        recommendedProgram: String(d.recommendedProgram || '—'),
        secondaryProgram: d.secondaryProgram ? String(d.secondaryProgram) : null,
        strengths: Array.isArray(d.strengths) ? d.strengths : [],
        weaknesses: Array.isArray(d.weaknesses) ? d.weaknesses : [],
        byCategory: Array.isArray(d.byCategory) ? d.byCategory : [],
        profile: d.profile && typeof d.profile === 'object' ? d.profile : {},
        answers: Array.isArray(d.answers) ? d.answers : [],
      };
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.warn('[AdminEvaluaciones GET]', error);
    return NextResponse.json({ error: 'Error al cargar evaluaciones.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || !isAuthorized(user.role)) {
      return NextResponse.json({ error: 'Acceso restringido a Admin y Superadmin.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Falta el ID de la evaluación.' }, { status: 400 });
    }

    const existing = await prisma.auditLog.findUnique({ where: { id } });
    if (!existing || existing.entity !== 'LEVEL_TEST') {
      return NextResponse.json({ error: 'Evaluación no encontrada.' }, { status: 404 });
    }

    await prisma.auditLog.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.warn('[AdminEvaluaciones DELETE]', error);
    return NextResponse.json({ error: 'No se pudo eliminar.' }, { status: 500 });
  }
}
