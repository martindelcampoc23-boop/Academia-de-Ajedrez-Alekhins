import React from 'react';
import Link from 'next/link';
import { Lock, ShieldCheck, LogIn, MessageCircle, Crown } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { canAccessTraining } from '@/lib/trainingAccess';
import EntrenamientoClient from './EntrenamientoClient';

export const metadata = {
  title: 'Modo Entrenamiento | Academia Alekhins',
  description:
    'Plataforma exclusiva de entrenamiento táctico para alumnos, maestros y administradores autorizados de Academia Alekhins.',
};

export const dynamic = 'force-dynamic';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '525525350012';

export default async function ModoEntrenamientoPage() {
  const user = await getCurrentUser();
  const access = await canAccessTraining(user);

  if (!access.allowed) {
    const isGuest = access.reason === 'guest';
    const waText = isGuest
      ? 'Hola Maestro Roberto Martín del Campo, quiero registrarme y solicitar acceso al Modo Entrenamiento de Academia Alekhins.'
      : `Hola Maestro Roberto Martín del Campo, estoy registrado como ${user?.email} (${user?.name || 'usuario'}) y solicito autorización para entrar al Modo Entrenamiento.`;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;

    return (
      <div className="min-h-[82vh] bg-[#0B1626] text-[#FAF8F2] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full rounded-3xl bg-gradient-to-br from-[#172B46] via-[#12243C] to-[#0F1D30] border-2 border-[#C5A46D]/60 p-8 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-[#0F1D30] border-2 border-[#C5A46D] flex items-center justify-center mx-auto text-[#C5A46D] shadow-lg">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#C5A46D]">
              <Crown className="w-3.5 h-3.5" /> Acceso Exclusivo
            </span>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white">
              Modo Entrenamiento Restringido
            </h1>
            <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed">
              {isGuest ? (
                <>
                  El gimnasio táctico (Puzzle Storm, Supervivencia, Temas y Coordenadas con base real de Lichess) está
                  disponible únicamente para <strong>alumnos, maestros y perfiles autorizados</strong> de Academia Alekhins.
                </>
              ) : (
                <>
                  Tu cuenta (<strong className="text-white">{user?.email}</strong>) aún no cuenta con autorización de{' '}
                  <strong>Admin, Superadmin o Maestro</strong> para entrar al Modo Entrenamiento.
                </>
              )}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] text-left text-xs text-[#C4CBD4] space-y-1.5">
            <p className="font-bold text-[#C5A46D] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Perfiles con acceso:
            </p>
            <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
              <li>Superadmin, Admin y Maestros</li>
              <li>Alumnos aprobados de la Academia</li>
              <li>Visitantes autorizados manualmente desde el panel</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {isGuest ? (
              <Link
                href="/login?callbackUrl=/entrenamiento-tactico"
                className="btn-dorado flex-1 py-3 text-xs uppercase font-extrabold inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" /> Iniciar Sesión
              </Link>
            ) : (
              <Link
                href="/mi-cuenta"
                className="btn-navy-outline flex-1 py-3 text-xs uppercase font-extrabold inline-flex items-center justify-center gap-2"
              >
                Volver a Mi Cuenta
              </Link>
            )}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-xl bg-emerald-800/70 hover:bg-emerald-700 border border-emerald-500/60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Solicitar Acceso
            </a>
          </div>
        </div>
      </div>
    );
  }

  return <EntrenamientoClient />;
}
