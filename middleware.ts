import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

async function resolveEdgeSecret(): Promise<string | undefined> {
  if (process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_SECRET.trim().length > 0) {
    return process.env.NEXTAUTH_SECRET.trim();
  }

  const serverEntropy =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.STRIPE_SECRET_KEY ||
    process.env.DATABASE_URL ||
    process.env.DIRECT_URL;

  if (!serverEntropy || !globalThis.crypto?.subtle) {
    return undefined;
  }

  const data = new TextEncoder().encode(`nextauth-jwt-v1:${serverEntropy}`);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hasSessionCookie(req: NextRequest): boolean {
  return Boolean(
    req.cookies.get('__Secure-next-auth.session-token')?.value ||
      req.cookies.get('next-auth.session-token')?.value
  );
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const secret = await resolveEdgeSecret();
  const token = secret ? await getToken({ req, secret }) : null;

  // Si no se pudo decodificar el JWT en Edge pero existe cookie de sesión de NextAuth,
  // delegar la validación estricta al Server Component / layout (getCurrentUser en Node.js).
  if (!token && hasSessionCookie(req)) {
    return NextResponse.next();
  }

  // 1. Proteger panel de administración (/admin/*)
  if (pathname.startsWith('/admin')) {
    if (!token) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const role = (token as any)?.role;
    if (!['SUPERADMIN', 'ADMIN', 'OPERACIONES'].includes(role)) {
      return NextResponse.redirect(new URL('/mi-cuenta', req.url));
    }
  }

  // 2. Proteger panel docente / maestro (/maestro/*)
  if (pathname.startsWith('/maestro')) {
    if (!token) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const role = (token as any)?.role;
    if (!['SUPERADMIN', 'ADMIN', 'COACH'].includes(role)) {
      return NextResponse.redirect(new URL('/mi-cuenta', req.url));
    }
  }

  // 3. Proteger portal del alumno (/mi-cuenta/*)
  if (pathname.startsWith('/mi-cuenta')) {
    if (!token) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/maestro/:path*', '/mi-cuenta/:path*'],
};
