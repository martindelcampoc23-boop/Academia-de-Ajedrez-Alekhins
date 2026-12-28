import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AdminNav } from '@/components/admin/AdminNav';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user || !['SUPERADMIN', 'ADMIN', 'OPERACIONES'].includes(user.role)) {
    redirect('/login?callbackUrl=/admin');
  }

  return (
    <div className="bg-[#0F1D30] text-[#FAF8F2] min-h-screen selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <div className="max-w-[1500px] mx-auto px-3 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 items-start">
        <AdminNav userName={user.name || user.email} role={user.role} />
        <main className="flex-1 min-w-0 w-full">{children}</main>
      </div>
    </div>
  );
}
