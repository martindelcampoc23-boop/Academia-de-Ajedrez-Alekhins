import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const OWNER_SUPERADMIN_EMAIL = 'martindelcampoc23@gmail.com';
const JWT_SYNC_INTERVAL_MS = 5 * 60 * 1000; // Re-sincronizar rol con BD cada 5 minutos

function resolveNextAuthSecret(): string | undefined {
  if (process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_SECRET.trim().length > 0) {
    return process.env.NEXTAUTH_SECRET.trim();
  }

  // Fallback seguro derivado (256-bit SHA-256) de una variable secreta exclusiva del servidor
  // para evitar caída 500 (NO_SECRET) si NEXTAUTH_SECRET aún no está configurado en Vercel.
  const serverEntropy =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.STRIPE_SECRET_KEY ||
    process.env.DATABASE_URL ||
    process.env.DIRECT_URL;

  if (serverEntropy) {
    console.warn(
      '⚠️ [Auth] NEXTAUTH_SECRET no está definido; derivando clave JWT segura desde el entorno del servidor. Configura NEXTAUTH_SECRET en Vercel para rotación independiente.'
    );
    return crypto
      .createHash('sha256')
      .update(`nextauth-jwt-v1:${serverEntropy}`)
      .digest('hex');
  }

  return undefined;
}

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: resolveNextAuthSecret(),
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Correo Electrónico', type: 'email', placeholder: 'tu@correo.com' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Por favor ingresa tu correo y contraseña.');
        }

        const email = credentials.email.trim().toLowerCase();
        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.passwordHash) {
          throw new Error('Correo o contraseña incorrectos.');
        }

        // Validación estricta mediante bcrypt (sin bypasses de texto plano o hashes demo)
        const isPasswordValid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isPasswordValid) {
          throw new Error('Contraseña incorrecta. Por favor verifica tus credenciales.');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name || '',
          role: user.role,
          image: user.image || null,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google' && user.email) {
        try {
          const email = user.email.trim().toLowerCase();
          let dbUser = await prisma.user.findUnique({
            where: { email },
            include: { student: true, customer: true },
          });

          if (!dbUser) {
            dbUser = await prisma.user.create({
              data: {
                email,
                name: user.name || 'Usuario Google',
                image: user.image || null,
                role: 'STUDENT',
                customer: { create: {} },
                student: {
                  create: {
                    level: 'Principiante',
                    status: 'PENDING',
                  },
                },
              },
              include: { student: true, customer: true },
            });
          } else {
            if (!dbUser.student) {
              await prisma.student.create({
                data: {
                  userId: dbUser.id,
                  level: 'Principiante',
                  status: 'PENDING',
                },
              });
            }
            if (!dbUser.customer) {
              await prisma.customer.create({ data: { userId: dbUser.id } });
            }
            const updateData: Record<string, string> = {};
            if (user.image && !dbUser.image) updateData.image = user.image;
            if (user.name && !dbUser.name) updateData.name = user.name;
            if (Object.keys(updateData).length > 0) {
              await prisma.user.update({ where: { id: dbUser.id }, data: updateData });
            }
          }
          return true;
        } catch (error) {
          console.error('Error al sincronizar usuario de Google en BD:', error);
          return true;
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || 'STUDENT';
        token.picture = user.image;
        token.lastSyncedAt = 0; // Forzar sincronización inmediata con UUID real de BD
      }

      if (trigger === 'update' && session?.name) {
        token.name = session.name;
        token.lastSyncedAt = 0;
      }

      const lastSyncedAt = Number(token.lastSyncedAt || 0);
      const needsSync =
        Boolean(token.email) &&
        (!token.id || Date.now() - lastSyncedAt > JWT_SYNC_INTERVAL_MS);

      if (needsSync && token.email) {
        try {
          const emailLower = token.email.trim().toLowerCase();
          const dbUser = await prisma.user.findUnique({
            where: { email: emailLower },
            select: { id: true, role: true, name: true, image: true },
          });
          if (dbUser) {
            token.id = dbUser.id;
            token.role = emailLower === OWNER_SUPERADMIN_EMAIL ? 'SUPERADMIN' : dbUser.role;
            if (dbUser.name) token.name = dbUser.name;
            if (dbUser.image) token.picture = dbUser.image;
            token.lastSyncedAt = Date.now();
          }
        } catch (err) {
          console.error('Error sincronizando JWT con BD:', err);
        }
      }

      if (token.email && token.email.trim().toLowerCase() === OWNER_SUPERADMIN_EMAIL) {
        token.role = 'SUPERADMIN';
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = (token.id as string) || '';
        (session.user as any).role = (token.role as string) || 'CUSTOMER';
        if (token.picture) session.user.image = token.picture as string;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
};
