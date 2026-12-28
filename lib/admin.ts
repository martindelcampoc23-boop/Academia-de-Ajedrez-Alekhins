import { NextResponse } from 'next/server';
import { getCurrentUser, type UserSession } from '@/lib/auth';
import { prisma } from '@/lib/db';

/** Roles con acceso de LECTURA/ALTA al panel. */
export const PANEL_ROLES: UserSession['role'][] = ['SUPERADMIN', 'ADMIN', 'OPERACIONES'];
/** Roles que pueden MODIFICAR y ELIMINAR. */
export const MANAGER_ROLES: UserSession['role'][] = ['SUPERADMIN', 'ADMIN'];

type GuardOk = { ok: true; user: UserSession };
type GuardFail = { ok: false; response: NextResponse };

/**
 * Valida la sesión del usuario en una ruta API del panel.
 * - level 'panel'   → ADMIN, SUPERADMIN, OPERACIONES (consultar / crear)
 * - level 'manager' → ADMIN, SUPERADMIN (editar / eliminar)
 */
export async function guardAdmin(level: 'panel' | 'manager' = 'manager'): Promise<GuardOk | GuardFail> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, response: NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 }) };
  }
  const allowed = level === 'panel' ? PANEL_ROLES : MANAGER_ROLES;
  if (!allowed.includes(user.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'No tienes permisos para realizar esta acción. Se requiere rol Administrador.' },
        { status: 403 }
      ),
    };
  }
  return { ok: true, user };
}

/** Registra una acción administrativa en la bitácora (AuditLog). Nunca lanza errores. */
export async function logAudit(
  user: Pick<UserSession, 'id' | 'email'> | null,
  action: string,
  entity: string,
  entityId?: string | null,
  details?: unknown
) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: user?.id || null,
        userEmail: user?.email || null,
        action,
        entity,
        entityId: entityId || null,
        details: details === undefined ? null : typeof details === 'string' ? details : JSON.stringify(details),
      },
    });
  } catch (error) {
    console.warn('[AuditLog] No se pudo registrar la acción:', error);
  }
}

/** Convierte texto a slug seguro para URL. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
