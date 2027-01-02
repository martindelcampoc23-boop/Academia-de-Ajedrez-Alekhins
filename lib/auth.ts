import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth-options';

export interface UserSession {
  id: string;
  email: string;
  name: string | null;
  image?: string | null;
  role: 'SUPERADMIN' | 'ADMIN' | 'COACH' | 'OPERACIONES' | 'STUDENT' | 'CUSTOMER';
}

const VALID_ROLES = new Set<UserSession['role']>([
  'SUPERADMIN',
  'ADMIN',
  'COACH',
  'OPERACIONES',
  'STUDENT',
  'CUSTOMER',
]);

/**
 * Obtiene la sesión autenticada exclusivamente desde JWT firmado de NextAuth.
 * (Se eliminó el fallback de cookie sin firma que permitía suplantar UUIDs).
 */
export async function getCurrentUser(): Promise<UserSession | null> {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return null;

    const rawRole = (session.user as any).role as UserSession['role'];
    const role: UserSession['role'] = VALID_ROLES.has(rawRole) ? rawRole : 'CUSTOMER';
    const id = String((session.user as any).id || '');
    if (!id) return null;

    return {
      id,
      email: session.user.email,
      name: session.user.name || null,
      image: session.user.image || null,
      role,
    };
  } catch {
    return null;
  }
}
