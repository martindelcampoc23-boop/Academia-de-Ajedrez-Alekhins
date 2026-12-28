import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { History, ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Bitácora de Actividad | Panel Administrativo',
};

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 50;

export default async function ActividadPage({
  searchParams,
}: {
  searchParams?: { entidad?: string; q?: string };
}) {
  const entidad = searchParams?.entidad || '';
  const q = (searchParams?.q || '').trim();

  let logs: any[] = [];
  let entities: string[] = [];
  let failed = false;

  try {
    const [rows, distinct] = await Promise.all([
      prisma.auditLog.findMany({
        where: {
          ...(entidad ? { entity: entidad } : {}),
          ...(q
            ? {
                OR: [
                  { action: { contains: q } },
                  { userEmail: { contains: q } },
                  { details: { contains: q } },
                ],
              }
            : {}),
        },
        orderBy: { timestamp: 'desc' },
        take: PAGE_SIZE,
      }),
      prisma.auditLog.findMany({ distinct: ['entity'], select: { entity: true } }),
    ]);
    logs = rows;
    entities = distinct.map((d) => d.entity).sort();
  } catch (error) {
    failed = true;
    console.warn('[Actividad] Error consultando la bitácora:', error);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#233F65] pb-5">
        <Link href="/admin" className="inline-flex items-center gap-1 text-xs text-[#9CA3AF] hover:text-[#C5A46D] mb-2">
          <ArrowLeft className="w-3.5 h-3.5" /> Resumen
        </Link>
        <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <History className="w-6 h-6 text-[#C5A46D]" /> Bitácora de actividad
        </h1>
        <p className="text-xs text-[#9CA3AF] mt-1">
          Registro de los cambios realizados en el panel: quién modificó o eliminó productos, ingresos y más.
        </p>
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por acción, usuario o detalle..."
          className="flex-1 min-w-[220px] px-3 py-2.5 rounded-lg bg-[#172B46] border border-[#233F65] text-xs text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none"
        />
        <select
          name="entidad"
          defaultValue={entidad}
          className="px-3 py-2.5 rounded-lg bg-[#172B46] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
        >
          <option value="">Todas las entidades</option>
          {entities.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        <button type="submit" className="px-4 py-2.5 rounded-lg bg-[#C5A46D] text-[#0F1D30] text-xs font-extrabold cursor-pointer">
          Filtrar
        </button>
      </form>

      {failed ? (
        <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-700/50 text-xs text-amber-200">
          No se pudo leer la bitácora en este momento.
        </div>
      ) : logs.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#172B46] border border-[#233F65] text-center text-xs text-[#9CA3AF]">
          Sin registros todavía. Los cambios que hagas en productos e ingresos aparecerán aquí.
        </div>
      ) : (
        <div className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-wider text-[#9CA3AF] border-b border-[#233F65] bg-[#0F1D30]/60">
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Usuario</th>
                <th className="py-3 px-4">Acción</th>
                <th className="py-3 px-4">Entidad</th>
                <th className="py-3 px-4">Detalle</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id} className="border-b border-[#233F65]/60 hover:bg-[#1C3454]/50 align-top">
                  <td className="py-3 px-4 text-[#C4CBD4] whitespace-nowrap">
                    {new Date(l.timestamp).toLocaleString('es-MX')}
                  </td>
                  <td className="py-3 px-4 text-white">{l.userEmail || 'sistema'}</td>
                  <td className="py-3 px-4 font-bold text-[#C5A46D]">{l.action}</td>
                  <td className="py-3 px-4 text-[#C4CBD4]">
                    {l.entity}
                    {l.entityId ? <span className="block text-[10px] text-[#9CA3AF] font-mono">{l.entityId.slice(0, 8)}</span> : null}
                  </td>
                  <td className="py-3 px-4 text-[#9CA3AF] max-w-md break-words">{l.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[11px] text-[#9CA3AF]">Se muestran los {PAGE_SIZE} registros más recientes.</p>
    </div>
  );
}
