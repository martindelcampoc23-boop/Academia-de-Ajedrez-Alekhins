import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AulaVirtualClient } from './AulaVirtualClient';

export const metadata = {
  title: 'Aula Virtual en Vivo | Academia Alekhins',
  description:
    'Clase de ajedrez en tiempo real con tablero interactivo sincronizado, flechas, indicaciones y videollamada Jitsi entre maestros y alumnos.',
};

export const dynamic = 'force-dynamic';

export default async function AulaVirtualPage({
  searchParams,
}: {
  searchParams?: { sala?: string };
}) {
  const user = await getCurrentUser();
  if (!user) {
    const sala = searchParams?.sala ? `?sala=${encodeURIComponent(searchParams.sala)}` : '';
    redirect(`/login?callbackUrl=${encodeURIComponent(`/aula-virtual${sala}`)}`);
  }

  const isTeacher = ['SUPERADMIN', 'ADMIN', 'COACH'].includes(user.role);
  const initialRoomCode = (searchParams?.sala || 'grupo-amateur')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40) || 'grupo-amateur';

  return (
    <AulaVirtualClient
      initialRoomCode={initialRoomCode}
      initialShowLobby={!searchParams?.sala}
      userId={user.id || user.email}
      userName={user.name || user.email?.split('@')[0] || 'Participante'}
      userRole={user.role}
      isTeacher={isTeacher}
    />
  );
}
