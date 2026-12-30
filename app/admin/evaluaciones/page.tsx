import React from 'react';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { EvaluacionesClient, type EvalResultRow } from './EvaluacionesClient';

export const metadata = {
  title: 'Resultados de Tests | Admin Alekhins',
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AdminEvaluacionesPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'SUPERADMIN' && user.role !== 'ADMIN')) {
    redirect('/admin');
  }

  let results: EvalResultRow[] = [];
  try {
    const rows = await prisma.auditLog.findMany({
      where: { entity: 'LEVEL_TEST' },
      orderBy: { timestamp: 'desc' },
      take: 250,
      include: { user: { select: { name: true, email: true, role: true } } },
    });

    results = rows.map((r) => {
      let d: any = {};
      try {
        d = r.details ? JSON.parse(r.details) : {};
      } catch {
        d = {};
      }

      return {
        id: r.id,
        timestamp: r.timestamp.toISOString(),
        mode: r.action === 'complete' ? 'complete' : 'quick',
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
  } catch (error) {
    console.warn('[AdminEvaluacionesPage] fallback:', error);
  }

  return <EvaluacionesClient initialResults={results} />;
}
