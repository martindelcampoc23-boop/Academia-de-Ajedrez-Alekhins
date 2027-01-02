import { prisma } from '@/lib/db';
import type { UserSession } from '@/lib/auth';

const ALWAYS_ALLOWED_ROLES = new Set(['SUPERADMIN', 'ADMIN', 'COACH', 'OPERACIONES']);

export async function getTrainingAuthMap(): Promise<Map<string, boolean>> {
  const map = new Map<string, boolean>();
  try {
    const rows = await prisma.auditLog.findMany({
      where: { entity: 'TRAINING_AUTH' },
      orderBy: { timestamp: 'desc' },
      take: 500,
    });
    for (const r of rows) {
      if (!r.action || map.has(r.action)) continue;
      try {
        const d = JSON.parse(r.details || '{}');
        map.set(r.action, Boolean(d.allowed));
      } catch {
        map.set(r.action, false);
      }
    }
  } catch (error) {
    console.warn('[getTrainingAuthMap]', error);
  }
  return map;
}

export async function canAccessTraining(user: UserSession | null): Promise<{
  allowed: boolean;
  reason: 'ok' | 'guest' | 'unauthorized';
  studentStatus?: string | null;
}> {
  if (!user || !user.id) {
    return { allowed: false, reason: 'guest' };
  }

  if (ALWAYS_ALLOWED_ROLES.has(user.role)) {
    return { allowed: true, reason: 'ok' };
  }

  // Revisar autorización explícita de Admin / Superadmin / Maestro (override prioritario)
  try {
    const latestAuth = await prisma.auditLog.findFirst({
      where: { entity: 'TRAINING_AUTH', action: user.id },
      orderBy: { timestamp: 'desc' },
    });
    if (latestAuth?.details) {
      const parsed = JSON.parse(latestAuth.details);
      if (parsed.allowed === true) return { allowed: true, reason: 'ok' };
      if (parsed.allowed === false) return { allowed: false, reason: 'unauthorized' };
    }
  } catch {}

  // Alumnos con estatus APPROVED tienen acceso automático
  if (user.role === 'STUDENT') {
    try {
      const student = await prisma.student.findUnique({
        where: { userId: user.id },
        select: { status: true },
      });
      if (student?.status === 'APPROVED') {
        return { allowed: true, reason: 'ok', studentStatus: 'APPROVED' };
      }
      return { allowed: false, reason: 'unauthorized', studentStatus: student?.status || 'PENDING' };
    } catch {
      return { allowed: false, reason: 'unauthorized' };
    }
  }

  // Visitantes registrados (CUSTOMER) sin autorización explícita: bloqueados
  return { allowed: false, reason: 'unauthorized' };
}
