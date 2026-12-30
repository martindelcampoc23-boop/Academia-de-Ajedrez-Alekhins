import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import {
  ShoppingBag,
  Users,
  DollarSign,
  Package,
  AlertTriangle,
  ArrowRight,
  Crown,
  TrendingUp,
  GraduationCap,
  EyeOff,
  History,
  Plus,
  Zap,
  ClipboardCheck,
  Video,
} from 'lucide-react';

export const metadata = {
  title: 'Panel de Administración | Academia Alekhins',
};

export const revalidate = 0;
export const dynamic = 'force-dynamic';

const money = (n: number) =>
  `$${Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  let ordersCount = 0;
  let revenueTotal = 0;
  let revenueMonth = 0;
  let revenuePrevMonth = 0;
  let leadsNew = 0;
  let productsTotal = 0;
  let productsHidden = 0;
  let studentsCount = 0;
  let academyMonth = 0;
  let academyPrev = 0;
  let activeMemberships = 0;
  let lowStock: any[] = [];
  let recentOrders: any[] = [];
  let recentAudit: any[] = [];
  let dbError = false;

  const validOrders = { status: { notIn: ['CANCELLED', 'REFUNDED'] } };

  try {
    const [
      oCount,
      revAll,
      revMonth,
      revPrev,
      lCount,
      pCount,
      pHidden,
      sCount,
      manualMonth,
      manualPrev,
      subsMonth,
      subsPrev,
      activeSubs,
      lowStockVariants,
      lastOrders,
      lastAudit,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ where: validOrders, _sum: { totalAmount: true } }),
      prisma.order.aggregate({ where: { ...validOrders, createdAt: { gte: monthStart } }, _sum: { totalAmount: true } }),
      prisma.order.aggregate({
        where: { ...validOrders, createdAt: { gte: prevMonthStart, lt: monthStart } },
        _sum: { totalAmount: true },
      }),
      prisma.lead.count({ where: { status: 'NEW' } }),
      prisma.product.count(),
      prisma.product.count({ where: { isPublished: false } }),
      prisma.student.count(),
      prisma.financeEntry.aggregate({
        where: { type: 'INCOME', date: { gte: monthStart } },
        _sum: { amount: true },
      }),
      prisma.financeEntry.aggregate({
        where: { type: 'INCOME', date: { gte: prevMonthStart, lt: monthStart } },
        _sum: { amount: true },
      }),
      prisma.subscription.findMany({ where: { createdAt: { gte: monthStart } }, include: { plan: true } }),
      prisma.subscription.findMany({
        where: { createdAt: { gte: prevMonthStart, lt: monthStart } },
        include: { plan: true },
      }),
      prisma.subscription.count({ where: { status: { in: ['ACTIVE', 'active', 'TRIALING', 'trialing'] } } }),
      prisma.productVariant.findMany({
        where: { stock: { lte: 5 } },
        include: { product: true },
        orderBy: { stock: 'asc' },
        take: 6,
      }),
      prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { user: { select: { name: true } } } }),
      prisma.auditLog.findMany({ orderBy: { timestamp: 'desc' }, take: 6 }),
    ]);

    ordersCount = oCount;
    revenueTotal = revAll._sum.totalAmount || 0;
    revenueMonth = revMonth._sum.totalAmount || 0;
    revenuePrevMonth = revPrev._sum.totalAmount || 0;
    leadsNew = lCount;
    productsTotal = pCount;
    productsHidden = pHidden;
    studentsCount = sCount;
    academyMonth = (manualMonth._sum.amount || 0) + subsMonth.reduce((a, s) => a + s.plan.price, 0);
    academyPrev = (manualPrev._sum.amount || 0) + subsPrev.reduce((a, s) => a + s.plan.price, 0);
    activeMemberships = activeSubs;
    lowStock = lowStockVariants;
    recentOrders = lastOrders;
    recentAudit = lastAudit;
  } catch (error) {
    dbError = true;
    console.warn('⚠️ [AdminDashboardPage] Database query fallback:', error);
  }

  const delta = (cur: number, prev: number) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null);
  const storeDelta = delta(revenueMonth, revenuePrevMonth);
  const academyDelta = delta(academyMonth, academyPrev);

  const DeltaBadge = ({ value }: { value: number | null }) =>
    value === null ? (
      <span className="text-[11px] text-[#9CA3AF]">Sin mes anterior para comparar</span>
    ) : (
      <span className={`text-[11px] font-semibold ${value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
        {value >= 0 ? '▲' : '▼'} {Math.abs(value)}% vs mes anterior
      </span>
    );

  const quickActions = [
    { href: '/admin/productos', label: 'Nuevo producto', icon: Plus },
    { href: '/admin/ingresos', label: 'Registrar ingreso', icon: GraduationCap },
    { href: '/admin/pedidos', label: 'Ver pedidos', icon: ShoppingBag },
    { href: '/admin/leads', label: 'Atender leads', icon: Users },
    { href: '/admin/evaluaciones', label: 'Resultados Tests', icon: ClipboardCheck },
    { href: '/aula-virtual', label: 'Aula Virtual', icon: Video },
    { href: '/entrenamiento-tactico', label: 'Modo Entrenamiento', icon: Zap },
  ];

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#233F65] pb-5">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[#C5A46D] block">
            Control central • Academia Alekhins
          </span>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white">
            Hola, {user?.name?.split(' ')[0] || 'Administrador'}
          </h1>
          <p className="text-xs text-[#9CA3AF]">
            {now.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.href + a.label}
                href={a.href}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-white transition"
              >
                <Icon className="w-3.5 h-3.5 text-[#C5A46D]" /> {a.label}
              </Link>
            );
          })}
        </div>
      </div>

      {dbError && (
        <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-700/50 text-xs text-amber-200">
          No se pudo consultar la base de datos. Algunos indicadores pueden aparecer en cero.
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1.5">
          <div className="flex justify-between items-center text-[#9CA3AF]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Ventas de tienda (mes)</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-serif-editorial text-2xl font-bold text-white">{money(revenueMonth)}</p>
          <DeltaBadge value={storeDelta} />
          <p className="text-[11px] text-[#9CA3AF]">Acumulado histórico: {money(revenueTotal)}</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1.5">
          <div className="flex justify-between items-center text-[#9CA3AF]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Ingresos Academia (mes)</span>
            <TrendingUp className="w-4 h-4 text-[#C5A46D]" />
          </div>
          <p className="font-serif-editorial text-2xl font-bold text-white">{money(academyMonth)}</p>
          <DeltaBadge value={academyDelta} />
          <Link href="/admin/ingresos" className="text-[11px] text-[#C5A46D] font-bold hover:underline inline-flex items-center gap-1">
            Modificar ingresos <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1.5">
          <div className="flex justify-between items-center text-[#9CA3AF]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Catálogo</span>
            <Package className="w-4 h-4 text-blue-400" />
          </div>
          <p className="font-serif-editorial text-2xl font-bold text-white">{productsTotal} productos</p>
          <p className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
            <EyeOff className="w-3 h-3" /> {productsHidden} ocultos • {ordersCount} pedidos en total
          </p>
          <Link href="/admin/productos" className="text-[11px] text-[#C5A46D] font-bold hover:underline inline-flex items-center gap-1">
            Administrar productos <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1.5">
          <div className="flex justify-between items-center text-[#9CA3AF]">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Alumnos y prospectos</span>
            <Crown className="w-4 h-4 text-[#C5A46D]" />
          </div>
          <p className="font-serif-editorial text-2xl font-bold text-white">{studentsCount} alumnos</p>
          <p className="text-[11px] text-[#9CA3AF]">
            {activeMemberships} membresías activas • {leadsNew} leads nuevos
          </p>
          <Link href="/admin/leads" className="text-[11px] text-[#C5A46D] font-bold hover:underline inline-flex items-center gap-1">
            Ir al CRM <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Stock bajo */}
        <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3">
          <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
            <h2 className="font-serif-editorial text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Inventario bajo
            </h2>
            <Link href="/admin/productos" className="text-[11px] text-[#C5A46D] font-bold hover:underline">
              Reabastecer
            </Link>
          </div>
          {lowStock.length > 0 ? (
            <div className="space-y-2">
              {lowStock.map((v) => (
                <div
                  key={v.id}
                  className="p-3 bg-[#0F1D30] rounded-xl border border-[#233F65] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <strong className="text-white block truncate">{v.product.name}</strong>
                    <span className="text-[#9CA3AF] text-[11px]">
                      {v.name} • SKU {v.sku}
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded font-bold shrink-0 border ${
                      v.stock <= 0
                        ? 'bg-red-950/70 text-red-300 border-red-800'
                        : 'bg-amber-950/70 text-amber-300 border-amber-800'
                    }`}
                  >
                    {v.stock <= 0 ? 'Agotado' : `${v.stock} uds.`}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9CA3AF]">Todo el inventario cuenta con stock saludable.</p>
          )}
        </div>

        {/* Últimos pedidos */}
        <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3">
          <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
            <h2 className="font-serif-editorial text-base font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#C5A46D]" /> Últimos pedidos
            </h2>
            <Link href="/admin/pedidos" className="text-[11px] text-[#C5A46D] font-bold hover:underline">
              Ver todos
            </Link>
          </div>
          {recentOrders.length > 0 ? (
            <div className="space-y-2">
              {recentOrders.map((o) => (
                <div
                  key={o.id}
                  className="p-3 bg-[#0F1D30] rounded-xl border border-[#233F65] flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <strong className="text-white block truncate">
                      {o.orderNumber} • {o.user?.name || o.guestEmail || 'Cliente'}
                    </strong>
                    <span className="text-[#9CA3AF] text-[11px]">
                      {new Date(o.createdAt).toLocaleDateString('es-MX')} • {o.status}
                    </span>
                  </div>
                  <span className="font-bold text-[#C5A46D] shrink-0">{money(o.totalAmount)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#9CA3AF]">Aún no hay pedidos registrados.</p>
          )}
        </div>
      </div>

      {/* Actividad reciente */}
      <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3">
        <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
          <h2 className="font-serif-editorial text-base font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-[#C5A46D]" /> Actividad administrativa reciente
          </h2>
          <Link href="/admin/actividad" className="text-[11px] text-[#C5A46D] font-bold hover:underline">
            Ver bitácora completa
          </Link>
        </div>
        {recentAudit.length > 0 ? (
          <ul className="space-y-2 text-xs">
            {recentAudit.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65]">
                <span className="text-white">
                  <strong className="text-[#C5A46D]">{a.action}</strong> • {a.entity}
                  {a.details ? <span className="text-[#9CA3AF]"> — {String(a.details).slice(0, 80)}</span> : null}
                </span>
                <span className="text-[11px] text-[#9CA3AF]">
                  {a.userEmail || 'sistema'} • {new Date(a.timestamp).toLocaleString('es-MX')}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-[#9CA3AF]">
            Aquí aparecerán los cambios hechos en productos e ingresos (quién, cuándo y qué).
          </p>
        )}
      </div>
    </div>
  );
}
