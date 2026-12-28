import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import crypto from 'crypto';
import { z } from 'zod';
import { sendPasswordResetEmail, notifyAdmin } from '@/lib/email';

const resetRequestSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido.'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = resetRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Por favor ingresa un correo electrónico válido.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();

    // Buscar si existe el usuario
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Por seguridad (anti user enumeration), respondemos positivamente incluso si el correo no existe
    if (!user) {
      return NextResponse.json({
        success: true,
        message: 'Si el correo está registrado en la Academia, recibirás un enlace de recuperación en los próximos minutos.',
      });
    }

    // Invalidar tokens previos no usados para este email
    await prisma.passwordResetToken.updateMany({
      where: {
        email,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    // Generar token seguro
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hora de validez

    await prisma.passwordResetToken.create({
      data: {
        email,
        token,
        expiresAt,
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.ajedrezprofesional.com';
    const resetUrl = `${baseUrl}/login/nueva-contrasena?token=${token}`;

    console.info(`🔑 [PasswordReset] Token generado para ${email}: ${resetUrl}`);

    await Promise.allSettled([
      sendPasswordResetEmail(email, resetUrl),
      notifyAdmin({
        badge: 'RECUPERACIÓN DE CONTRASEÑA',
        title: `Solicitud de restablecimiento: ${email}`,
        rows: [{ label: 'Correo', value: email }],
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: 'Si el correo está registrado en la Academia, recibirás un enlace de recuperación en los próximos minutos.',
    });
  } catch (error: any) {
    console.error('❌ [PasswordReset] Error en reset-request:', error);
    return NextResponse.json(
      { error: 'Ocurrió un error al procesar la solicitud. Por favor intenta de nuevo.' },
      { status: 500 }
    );
  }
}
