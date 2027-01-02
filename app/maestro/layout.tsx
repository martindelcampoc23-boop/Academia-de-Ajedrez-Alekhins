import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function MaestroLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?callbackUrl=/maestro');
  }
  if (!['SUPERADMIN', 'ADMIN', 'COACH'].includes(user.role)) {
    redirect('/mi-cuenta');
  }
  return <>{children}</>;
}
