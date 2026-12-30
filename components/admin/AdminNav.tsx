'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  GraduationCap,
  DollarSign,
  Users,
  Crown,
  History,
  ExternalLink,
  Menu,
  X,
  Zap,
  ClipboardCheck,
  Video,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/admin', label: 'Resumen', icon: LayoutDashboard, exact: true },
  { href: '/admin/productos', label: 'Productos', icon: Package },
  { href: '/admin/pedidos', label: 'Pedidos', icon: ShoppingBag },
  { href: '/admin/ingresos', label: 'Ingresos Academia', icon: GraduationCap },
  { href: '/admin/finanzas', label: 'Finanzas', icon: DollarSign },
  { href: '/admin/alumnos', label: 'Alumnos', icon: Crown },
  { href: '/admin/evaluaciones', label: 'Resultados Tests', icon: ClipboardCheck, adminOnly: true },
  { href: '/admin/leads', label: 'CRM / Leads', icon: Users },
  { href: '/admin/actividad', label: 'Bitácora', icon: History },
  { href: '/aula-virtual', label: 'Aula Virtual', icon: Video },
  { href: '/entrenamiento-tactico', label: 'Modo Entrenamiento', icon: Zap },
];

export function AdminNav({ userName, role }: { userName: string; role: string }) {
  const pathname = usePathname() || '';
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.adminOnly || role === 'SUPERADMIN' || role === 'ADMIN'
  );

  const links = (
    <nav className="space-y-1" aria-label="Navegación del panel administrativo">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition ${
              active
                ? 'bg-[#C5A46D] text-[#0F1D30] shadow'
                : 'text-[#C4CBD4] hover:bg-[#1C3454] hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
      <Link
        href="/"
        target="_blank"
        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#9CA3AF] hover:text-[#C5A46D] transition mt-2 border-t border-[#233F65] pt-4"
      >
        <ExternalLink className="w-4 h-4 shrink-0" />
        <span>Ver sitio público</span>
      </Link>
    </nav>
  );

  return (
    <>
      {/* Móvil: barra superior desplegable */}
      <div className="lg:hidden bg-[#172B46] border border-[#233F65] rounded-2xl p-3">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between text-xs font-bold text-white cursor-pointer"
          aria-expanded={open}
        >
          <span className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-[#C5A46D]" /> Menú del panel
          </span>
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
        {open && <div className="pt-3">{links}</div>}
      </div>

      {/* Escritorio: barra lateral */}
      <aside className="hidden lg:block w-60 shrink-0">
        <div className="sticky top-28 space-y-4">
          <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1">
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] block">
              Panel administrativo
            </span>
            <p className="text-sm font-bold text-white truncate">{userName}</p>
            <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-[#0F1D30] border border-[#C5A46D]/50 text-[#C5A46D] font-bold">
              {role}
            </span>
          </div>
          <div className="p-3 rounded-2xl bg-[#172B46] border border-[#233F65]">{links}</div>
        </div>
      </aside>
    </>
  );
}
