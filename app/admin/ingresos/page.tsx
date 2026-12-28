'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  Copy,
  Download,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  TrendingUp,
  Calendar,
  CreditCard,
  Users,
  Receipt,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

interface IncomeEntry {
  id: string;
  type: string;
  category: string;
  concept: string;
  amount: number;
  date: string;
  paymentMethod: string;
  notes?: string | null;
  receiptUrl?: string | null;
}

interface Summary {
  thisMonth: number;
  lastMonth: number;
  changePct: number | null;
  ytd: number;
  activeMemberships: number;
  averageTicket: number;
  monthly: { month: number; manual: number; membresias: number }[];
  year: number;
}

interface TrainingPlan {
  id: string;
  name: string;
  price: number;
  billingPeriod: string;
}

interface SubscriptionRow {
  id: string;
  stripeSubscriptionId: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  user: { id: string; name: string | null; email: string };
  plan: TrainingPlan;
}

const MONTH_LABELS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const money = (v: number) =>
  `$${Number(v || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const toDateInput = (iso?: string) => (iso ? new Date(iso).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);

export default function AdminIngresosPage() {
  const [tab, setTab] = useState<'manuales' | 'suscripciones'>('manuales');
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Manual incomes state
  const [items, setItems] = useState<IncomeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 25, total: 0, pages: 1 });
  const [totals, setTotals] = useState({ sum: 0, count: 0, average: 0 });
  const [summary, setSummary] = useState<Summary>({
    thisMonth: 0,
    lastMonth: 0,
    changePct: null,
    ytd: 0,
    activeMemberships: 0,
    averageTicket: 0,
    monthly: [],
    year: new Date().getFullYear(),
  });
  const [categories, setCategories] = useState<string[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<string[]>([]);

  // Filters
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [preset, setPreset] = useState<'all' | 'this_month' | 'last_month' | 'year' | 'custom'>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sort, setSort] = useState('date');
  const [dir, setDir] = useState<'desc' | 'asc'>('desc');

  // Bulk
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCat, setBulkCat] = useState('');
  const [bulkBusy, setBulkBusy] = useState(false);

  // Manual modal
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<IncomeEntry | null>(null);
  const [fConcept, setFConcept] = useState('');
  const [fAmount, setFAmount] = useState('');
  const [fDate, setFDate] = useState(toDateInput());
  const [fCategory, setFCategory] = useState('');
  const [fMethod, setFMethod] = useState('');
  const [fNotes, setFNotes] = useState('');
  const [fReceipt, setFReceipt] = useState('');
  const [fError, setFError] = useState('');
  const [fSaving, setFSaving] = useState(false);

  // Delete modal (manual)
  const [deleteTarget, setDeleteTarget] = useState<{ ids: string[]; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Subscriptions state
  const [subs, setSubs] = useState<SubscriptionRow[]>([]);
  const [subsTotal, setSubsTotal] = useState(0);
  const [subsLoading, setSubsLoading] = useState(false);
  const [subStatuses, setSubStatuses] = useState<string[]>(['ACTIVE', 'TRIALING', 'PAST_DUE', 'CANCELED', 'PAUSED']);
  const [plans, setPlans] = useState<TrainingPlan[]>([]);
  const [subQ, setSubQ] = useState('');
  const [subStatusFilter, setSubStatusFilter] = useState('');

  // Edit subscription modal
  const [editingSub, setEditingSub] = useState<SubscriptionRow | null>(null);
  const [sPlanId, setSPlanId] = useState('');
  const [sStatus, setSStatus] = useState('');
  const [sStart, setSStart] = useState('');
  const [sEnd, setSEnd] = useState('');
  const [sCancelAtEnd, setSCancelAtEnd] = useState(false);
  const [sError, setSError] = useState('');
  const [sSaving, setSSaving] = useState(false);

  // Delete subscription modal
  const [deletingSub, setDeletingSub] = useState<SubscriptionRow | null>(null);

  const buildQueryString = useCallback(
    (includePage = true) => {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set('q', q.trim());
      if (catFilter) sp.set('category', catFilter);
      if (methodFilter) sp.set('method', methodFilter);
      if (fromDate) sp.set('from', fromDate);
      if (toDate) sp.set('to', toDate);
      sp.set('sort', sort);
      sp.set('dir', dir);
      if (includePage) {
        sp.set('page', String(page));
        sp.set('pageSize', '25');
      }
      return sp.toString();
    },
    [q, catFilter, methodFilter, fromDate, toDate, sort, dir, page]
  );

  const fetchIncomes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/ingresos?${buildQueryString(true)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al cargar ingresos.');
      setItems(data.items || []);
      setPagination(data.pagination || { page: 1, pageSize: 25, total: 0, pages: 1 });
      setTotals(data.totals || { sum: 0, count: 0, average: 0 });
      if (data.summary) setSummary(data.summary);
      if (data.categories) setCategories(data.categories);
      if (data.paymentMethods) setPaymentMethods(data.paymentMethods);
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'No se pudieron cargar los ingresos.' });
    } finally {
      setLoading(false);
    }
  }, [buildQueryString]);

  const fetchSubs = useCallback(async () => {
    setSubsLoading(true);
    try {
      const sp = new URLSearchParams();
      if (subQ.trim()) sp.set('q', subQ.trim());
      if (subStatusFilter) sp.set('status', subStatusFilter);
      const [sRes, pRes] = await Promise.all([
        fetch(`/api/admin/ingresos/suscripciones?${sp.toString()}`),
        fetch('/api/admin/ingresos/planes'),
      ]);
      const sData = await sRes.json();
      if (!sRes.ok) throw new Error(sData.error || 'Error al cargar suscripciones.');
      setSubs(sData.items || []);
      setSubsTotal(sData.total || 0);
      if (sData.statuses) setSubStatuses(sData.statuses);
      if (pRes.ok) {
        const pData = await pRes.json();
        setPlans(pData.plans || []);
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message || 'Error al cargar membresías.' });
    } finally {
      setSubsLoading(false);
    }
  }, [subQ, subStatusFilter]);

  useEffect(() => {
    fetchIncomes();
  }, [fetchIncomes]);

  useEffect(() => {
    if (tab === 'suscripciones') fetchSubs();
  }, [tab, fetchSubs]);

  const applyPreset = (p: typeof preset) => {
    setPreset(p);
    setPage(1);
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    if (p === 'all') {
      setFromDate('');
      setToDate('');
    } else if (p === 'this_month') {
      setFromDate(new Date(y, m, 1).toISOString().split('T')[0]);
      setToDate(new Date(y, m + 1, 0).toISOString().split('T')[0]);
    } else if (p === 'last_month') {
      setFromDate(new Date(y, m - 1, 1).toISOString().split('T')[0]);
      setToDate(new Date(y, m, 0).toISOString().split('T')[0]);
    } else if (p === 'year') {
      setFromDate(`${y}-01-01`);
      setToDate(`${y}-12-31`);
    }
  };

  const openCreateModal = () => {
    setEditingEntry(null);
    setFConcept('');
    setFAmount('');
    setFDate(toDateInput());
    setFCategory(categories[0] || 'Colegiatura / Membresía Academia');
    setFMethod(paymentMethods[0] || 'Transferencia / SPEI');
    setFNotes('');
    setFReceipt('');
    setFError('');
    setIncomeModalOpen(true);
  };

  const openEditModal = (entry: IncomeEntry) => {
    setEditingEntry(entry);
    setFConcept(entry.concept);
    setFAmount(String(entry.amount));
    setFDate(toDateInput(entry.date));
    setFCategory(entry.category);
    setFMethod(entry.paymentMethod);
    setFNotes(entry.notes || '');
    setFReceipt(entry.receiptUrl || '');
    setFError('');
    setIncomeModalOpen(true);
  };

  const duplicateEntry = (entry: IncomeEntry) => {
    setEditingEntry(null);
    setFConcept(`${entry.concept} (Copia)`);
    setFAmount(String(entry.amount));
    setFDate(toDateInput());
    setFCategory(entry.category);
    setFMethod(entry.paymentMethod);
    setFNotes(entry.notes || '');
    setFReceipt(entry.receiptUrl || '');
    setFError('');
    setIncomeModalOpen(true);
  };

  const saveIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    setFError('');
    const amt = parseFloat(fAmount);
    if (!fConcept.trim() || isNaN(amt) || amt <= 0) {
      setFError('Ingresa concepto y un monto válido mayor a 0.');
      return;
    }
    setFSaving(true);
    try {
      const url = editingEntry ? `/api/admin/ingresos/${editingEntry.id}` : '/api/admin/ingresos';
      const res = await fetch(url, {
        method: editingEntry ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concept: fConcept.trim(),
          amount: amt,
          date: new Date(`${fDate}T12:00:00`).toISOString(),
          category: fCategory,
          paymentMethod: fMethod,
          notes: fNotes.trim() || null,
          receiptUrl: fReceipt.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar el ingreso.');
      setIncomeModalOpen(false);
      setBanner({
        type: 'success',
        text: editingEntry ? 'Ingreso actualizado correctamente.' : 'Ingreso registrado correctamente.',
      });
      fetchIncomes();
    } catch (err: any) {
      setFError(err.message);
    } finally {
      setFSaving(false);
    }
  };

  const confirmDeleteIncomes = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.ids.length === 1) {
        const res = await fetch(`/api/admin/ingresos/${deleteTarget.ids[0]}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al eliminar.');
      } else {
        const res = await fetch('/api/admin/ingresos/bulk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'delete', ids: deleteTarget.ids }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al eliminar.');
      }
      setBanner({ type: 'success', text: `Se eliminó: ${deleteTarget.label}.` });
      setSelectedIds((prev) => prev.filter((id) => !deleteTarget.ids.includes(id)));
      setDeleteTarget(null);
      fetchIncomes();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setDeleting(false);
    }
  };

  const applyBulkCategory = async () => {
    if (!selectedIds.length || !bulkCat) return;
    setBulkBusy(true);
    try {
      const res = await fetch('/api/admin/ingresos/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'changeCategory', ids: selectedIds, category: bulkCat }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al actualizar categoría.');
      setBanner({ type: 'success', text: `${data.count} ingreso(s) actualizados.` });
      setSelectedIds([]);
      setBulkCat('');
      fetchIncomes();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBulkBusy(false);
    }
  };

  const openEditSub = (s: SubscriptionRow) => {
    setEditingSub(s);
    setSPlanId(s.plan.id);
    setSStatus(s.status);
    setSStart(toDateInput(s.currentPeriodStart));
    setSEnd(toDateInput(s.currentPeriodEnd));
    setSCancelAtEnd(s.cancelAtPeriodEnd);
    setSError('');
  };

  const saveSub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSub) return;
    setSError('');
    setSSaving(true);
    try {
      const res = await fetch(`/api/admin/ingresos/suscripciones/${editingSub.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: sPlanId,
          status: sStatus,
          currentPeriodStart: new Date(`${sStart}T00:00:00`).toISOString(),
          currentPeriodEnd: new Date(`${sEnd}T23:59:59`).toISOString(),
          cancelAtPeriodEnd: sCancelAtEnd,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo actualizar la membresía.');
      setEditingSub(null);
      setBanner({ type: 'success', text: 'Membresía actualizada correctamente.' });
      fetchSubs();
      fetchIncomes();
    } catch (err: any) {
      setSError(err.message);
    } finally {
      setSSaving(false);
    }
  };

  const confirmDeleteSub = async () => {
    if (!deletingSub) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/ingresos/suscripciones/${deletingSub.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo eliminar.');
      setBanner({
        type: 'success',
        text: `Membresía eliminada de los ingresos (${data.enrollmentsUnlinked || 0} inscripción(es) desvinculadas).`,
      });
      setDeletingSub(null);
      fetchSubs();
      fetchIncomes();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setDeleting(false);
    }
  };

  const chartData = useMemo(
    () =>
      summary.monthly.map((m) => ({
        mes: MONTH_LABELS[m.month] || '',
        Manuales: Math.round(m.manual),
        Membresias: Math.round(m.membresias),
      })),
    [summary.monthly]
  );

  const allSelected = items.length > 0 && items.every((x) => selectedIds.includes(x.id));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#233F65] pb-5">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[#C5A46D] block">
            Tesorería &amp; Colegiaturas
          </span>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-[#C5A46D]" /> Ingresos de la Academia
          </h1>
          <p className="text-xs text-[#9CA3AF] mt-1">
            Crea, edita o elimina colegiaturas, clases privadas, inscripciones a torneos y membresías de alumnos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-lg bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Registrar ingreso
          </button>
          <a
            href={`/api/admin/ingresos/export?${buildQueryString(false)}`}
            className="px-3.5 py-2.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#C5A46D] inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> Exportar CSV
          </a>
          <button
            type="button"
            onClick={() => {
              fetchIncomes();
              if (tab === 'suscripciones') fetchSubs();
            }}
            aria-label="Actualizar"
            className="p-2.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C5A46D] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading || subsLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Banner */}
      {banner && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            banner.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-200'
              : 'bg-red-950/50 border-red-800/60 text-red-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            )}
            {banner.text}
          </span>
          <button type="button" onClick={() => setBanner(null)} className="text-[11px] underline cursor-pointer">
            Cerrar
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center justify-between">
            Este mes <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <p className="font-serif-editorial text-xl font-bold text-emerald-400">{money(summary.thisMonth)}</p>
          <span className="text-[11px] text-[#9CA3AF] block">
            {summary.changePct === null
              ? 'Sin mes previo'
              : `${summary.changePct >= 0 ? '▲' : '▼'} ${Math.abs(summary.changePct).toFixed(1)}% vs mes anterior`}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center justify-between">
            Mes anterior <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" />
          </span>
          <p className="font-serif-editorial text-xl font-bold text-white">{money(summary.lastMonth)}</p>
          <span className="text-[11px] text-[#9CA3AF] block">Manuales + Membresías</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center justify-between">
            Año {summary.year} <Receipt className="w-3.5 h-3.5 text-[#C5A46D]" />
          </span>
          <p className="font-serif-editorial text-xl font-bold text-[#C5A46D]">{money(summary.ytd)}</p>
          <span className="text-[11px] text-[#9CA3AF] block">Acumulado anual</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center justify-between">
            Membresías activas <Users className="w-3.5 h-3.5 text-blue-400" />
          </span>
          <p className="font-serif-editorial text-xl font-bold text-white">{summary.activeMemberships}</p>
          <span className="text-[11px] text-[#9CA3AF] block">Alumnos con plan vigente</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center justify-between">
            Ticket promedio <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <p className="font-serif-editorial text-xl font-bold text-white">{money(summary.averageTicket)}</p>
          <span className="text-[11px] text-[#9CA3AF] block">Promedio {summary.year}</span>
        </div>
      </div>

      {/* Gráfica mensual */}
      <div className="p-5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-editorial text-base font-bold text-white">
              Ingresos mensuales de la Academia ({summary.year})
            </h2>
            <p className="text-[11px] text-[#9CA3AF]">Ingresos manuales vs Membresías activadas</p>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="text-emerald-400 font-semibold">● Manuales</span>
            <span className="text-[#C5A46D] font-semibold">● Membresías</span>
          </div>
        </div>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#233F65" vertical={false} />
              <XAxis dataKey="mes" stroke="#9CA3AF" fontSize={11} tickLine={false} />
              <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0F1D30', borderColor: '#233F65', borderRadius: 10, fontSize: 12, color: '#FAF8F2' }}
                formatter={(v: any) => [money(Number(v))]}
              />
              <Bar dataKey="Manuales" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Membresias" fill="#C5A46D" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#233F65] pb-3">
        <button
          type="button"
          onClick={() => setTab('manuales')}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
            tab === 'manuales'
              ? 'bg-[#C5A46D] text-[#0F1D30]'
              : 'bg-[#172B46] text-[#C4CBD4] border border-[#233F65] hover:text-white'
          }`}
        >
          Ingresos manuales ({pagination.total})
        </button>
        <button
          type="button"
          onClick={() => setTab('suscripciones')}
          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
            tab === 'suscripciones'
              ? 'bg-[#C5A46D] text-[#0F1D30]'
              : 'bg-[#172B46] text-[#C4CBD4] border border-[#233F65] hover:text-white'
          }`}
        >
          Membresías / Suscripciones
        </button>
      </div>

      {/* TAB 1: INGRESOS MANUALES */}
      {tab === 'manuales' && (
        <div className="space-y-4">
          {/* Filtros */}
          <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Buscar concepto, categoría o nota..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
                />
              </div>

              <select
                value={catFilter}
                onChange={(e) => {
                  setCatFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
              >
                <option value="">Todas las categorías</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={methodFilter}
                onChange={(e) => {
                  setMethodFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
              >
                <option value="">Todos los métodos</option>
                {paymentMethods.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <div className="flex gap-2">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
                >
                  <option value="date">Orden: Fecha</option>
                  <option value="amount">Orden: Monto</option>
                  <option value="concept">Orden: Concepto</option>
                  <option value="category">Orden: Categoría</option>
                </select>
                <button
                  type="button"
                  onClick={() => setDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                  className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs font-bold text-[#C5A46D] cursor-pointer"
                >
                  {dir === 'desc' ? '↓' : '↑'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'Todo el historial'],
                    ['this_month', 'Este mes'],
                    ['last_month', 'Mes anterior'],
                    ['year', `Año ${summary.year}`],
                    ['custom', 'Personalizado'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => applyPreset(k)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      preset === k ? 'bg-[#C5A46D] text-[#0F1D30]' : 'bg-[#0F1D30] text-[#C4CBD4] border border-[#233F65]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {preset === 'custom' && (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => {
                      setFromDate(e.target.value);
                      setPage(1);
                    }}
                    className="px-2.5 py-1 rounded bg-[#0F1D30] border border-[#233F65] text-xs text-white"
                  />
                  <span className="text-[#9CA3AF]">a</span>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => {
                      setToDate(e.target.value);
                      setPage(1);
                    }}
                    className="px-2.5 py-1 rounded bg-[#0F1D30] border border-[#233F65] text-xs text-white"
                  />
                </div>
              )}

              <div className="text-[#C4CBD4]">
                Filtrado: <strong className="text-emerald-400">{money(totals.sum)} MXN</strong> ({totals.count} reg. • prom.{' '}
                {money(totals.average)})
              </div>
            </div>
          </div>

          {/* Bulk bar */}
          {selectedIds.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-[#1C3454] border border-[#C5A46D] flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-bold text-white">{selectedIds.length} ingreso(s) seleccionado(s)</span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={bulkCat}
                  onChange={(e) => setBulkCat(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white"
                >
                  <option value="">Cambiar categoría...</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={bulkBusy || !bulkCat}
                  onClick={applyBulkCategory}
                  className="px-3 py-1.5 rounded-lg bg-[#C5A46D] text-[#0F1D30] font-bold disabled:opacity-40 cursor-pointer"
                >
                  Aplicar
                </button>
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() =>
                    setDeleteTarget({ ids: selectedIds, label: `${selectedIds.length} registro(s) de ingreso` })
                  }
                  className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-600 text-white font-bold cursor-pointer"
                >
                  Eliminar seleccionados
                </button>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-xs text-[#9CA3AF]">Cargando ingresos...</div>
            ) : items.length === 0 ? (
              <div className="p-10 text-center space-y-2 text-xs text-[#9CA3AF]">
                <p>No hay ingresos registrados con esos filtros.</p>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="px-4 py-2 rounded-lg bg-[#C5A46D] text-[#0F1D30] font-extrabold cursor-pointer"
                >
                  Registrar primer ingreso
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-[10px] uppercase tracking-wider text-[#9CA3AF] border-b border-[#233F65] bg-[#0F1D30]/60">
                      <th className="py-3 px-3 w-8">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={() =>
                            setSelectedIds(allSelected ? [] : items.map((x) => x.id))
                          }
                          aria-label="Seleccionar todos"
                          className="w-4 h-4 accent-[#C5A46D]"
                        />
                      </th>
                      <th className="py-3 px-3">Fecha</th>
                      <th className="py-3 px-3">Concepto</th>
                      <th className="py-3 px-3">Categoría</th>
                      <th className="py-3 px-3">Método</th>
                      <th className="py-3 px-3 text-right">Monto</th>
                      <th className="py-3 px-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b border-[#233F65]/60 hover:bg-[#1C3454]/40">
                        <td className="py-3 px-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={() =>
                              setSelectedIds((prev) =>
                                prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                              )
                            }
                            className="w-4 h-4 accent-[#C5A46D]"
                          />
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-[#C4CBD4]">
                          {new Date(item.date).toLocaleDateString('es-MX')}
                        </td>
                        <td className="py-3 px-3">
                          <strong className="text-white block">{item.concept}</strong>
                          {item.notes && <span className="text-[11px] text-[#9CA3AF] line-clamp-1">{item.notes}</span>}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-[#0F1D30] border border-[#233F65] text-[10px] text-[#C5A46D] font-semibold">
                            {item.category}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#C4CBD4]">{item.paymentMethod}</td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-400 whitespace-nowrap">
                          +{money(item.amount)}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title="Editar"
                              className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0F1D30] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => duplicateEntry(item)}
                              title="Duplicar"
                              className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-white cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ ids: [item.id], label: item.concept })}
                              title="Eliminar"
                              className="p-1.5 rounded-lg bg-red-950/60 border border-red-800/60 text-red-300 hover:bg-red-900 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between text-xs text-[#C4CBD4]">
              <span>
                Página {pagination.page} de {pagination.pages} ({pagination.total} registros)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="p-2 rounded-lg bg-[#172B46] border border-[#233F65] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((p) => p + 1)}
                  className="p-2 rounded-lg bg-[#172B46] border border-[#233F65] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEMBRESÍAS / SUSCRIPCIONES */}
      {tab === 'suscripciones' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={subQ}
                  onChange={(e) => setSubQ(e.target.value)}
                  placeholder="Buscar alumno, correo, plan o ID Stripe..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
                />
              </div>
              <select
                value={subStatusFilter}
                onChange={(e) => setSubStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-xs text-white focus:border-[#C5A46D] outline-none"
              >
                <option value="">Todos los estados</option>
                {subStatuses.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="text-xs text-[#C4CBD4]">
              Total listado: <strong className="text-[#C5A46D]">{money(subsTotal)} MXN</strong> ({subs.length})
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-700/50 text-[11px] text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Nota: editar o eliminar una suscripción aquí ajusta tus reportes e inscripciones en el sitio, pero{' '}
              <strong>no cancela cobros recurrentes en Stripe</strong>.
            </span>
          </div>

          <div className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-hidden">
            {subsLoading ? (
              <div className="p-10 text-center text-xs text-[#9CA3AF]">Cargando membresías...</div>
            ) : subs.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#9CA3AF]">No hay membresías registradas.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-[10px] uppercase tracking-wider text-[#9CA3AF] border-b border-[#233F65] bg-[#0F1D30]/60">
                      <th className="py-3 px-3">Alumno</th>
                      <th className="py-3 px-3">Plan</th>
                      <th className="py-3 px-3">Precio</th>
                      <th className="py-3 px-3">Estado</th>
                      <th className="py-3 px-3">Periodo</th>
                      <th className="py-3 px-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subs.map((s) => (
                      <tr key={s.id} className="border-b border-[#233F65]/60 hover:bg-[#1C3454]/40">
                        <td className="py-3 px-3">
                          <strong className="text-white block">{s.user.name || 'Sin nombre'}</strong>
                          <span className="text-[11px] text-[#9CA3AF]">{s.user.email}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-white font-semibold block">{s.plan.name}</span>
                          <span className="text-[10px] font-mono text-[#9CA3AF]">{s.stripeSubscriptionId}</span>
                        </td>
                        <td className="py-3 px-3 font-bold text-[#C5A46D] whitespace-nowrap">{money(s.plan.price)}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0F1D30] border border-[#233F65] text-white">
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#C4CBD4] whitespace-nowrap text-[11px]">
                          {new Date(s.currentPeriodStart).toLocaleDateString('es-MX')} →{' '}
                          {new Date(s.currentPeriodEnd).toLocaleDateString('es-MX')}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditSub(s)}
                              title="Editar"
                              className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0F1D30] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingSub(s)}
                              title="Eliminar"
                              className="p-1.5 rounded-lg bg-red-950/60 border border-red-800/60 text-red-300 hover:bg-red-900 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL CREAR / EDITAR INGRESO */}
      {incomeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[#172B46] border border-[#233F65] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
              <h2 className="font-serif-editorial text-lg font-bold text-white">
                {editingEntry ? 'Editar ingreso' : 'Registrar nuevo ingreso'}
              </h2>
              <button type="button" onClick={() => setIncomeModalOpen(false)} className="text-[#9CA3AF] hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {fError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200">{fError}</div>
            )}
            <form onSubmit={saveIncome} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#C4CBD4] mb-1">Concepto / Descripción *</label>
                <input
                  required
                  value={fConcept}
                  onChange={(e) => setFConcept(e.target.value)}
                  placeholder="Ej. Mensualidad Abril - Juan Pérez"
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#C4CBD4] mb-1">Monto (MXN) *</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={fAmount}
                    onChange={(e) => setFAmount(e.target.value)}
                    placeholder="699.00"
                    className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#C4CBD4] mb-1">Fecha *</label>
                  <input
                    required
                    type="date"
                    value={fDate}
                    onChange={(e) => setFDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#C4CBD4] mb-1">Categoría</label>
                  <select
                    value={fCategory}
                    onChange={(e) => setFCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#C4CBD4] mb-1">Método de pago</label>
                  <select
                    value={fMethod}
                    onChange={(e) => setFMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                  >
                    {paymentMethods.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#C4CBD4] mb-1">URL de comprobante (opcional)</label>
                <input
                  value={fReceipt}
                  onChange={(e) => setFReceipt(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#C4CBD4] mb-1">Notas (opcional)</label>
                <textarea
                  rows={2}
                  value={fNotes}
                  onChange={(e) => setFNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIncomeModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#233F65] text-[#C4CBD4] font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={fSaving}
                  className="px-5 py-2 rounded-lg bg-[#C5A46D] text-[#0F1D30] font-extrabold cursor-pointer disabled:opacity-50"
                >
                  {fSaving ? 'Guardando...' : editingEntry ? 'Guardar cambios' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR SUSCRIPCIÓN */}
      {editingSub && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[#172B46] border border-[#233F65] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
              <h2 className="font-serif-editorial text-lg font-bold text-white">Editar membresía</h2>
              <button type="button" onClick={() => setEditingSub(null)} className="text-[#9CA3AF] hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#C4CBD4]">
              Alumno: <strong className="text-white">{editingSub.user.name || editingSub.user.email}</strong>
            </p>
            {sError && <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-xs text-red-200">{sError}</div>}
            <form onSubmit={saveSub} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#C4CBD4] mb-1">Plan</label>
                <select
                  value={sPlanId}
                  onChange={(e) => setSPlanId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {money(p.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#C4CBD4] mb-1">Estado</label>
                <select
                  value={sStatus}
                  onChange={(e) => setSStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white"
                >
                  {subStatuses.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#C4CBD4] mb-1">Inicio de periodo</label>
                  <input
                    type="date"
                    value={sStart}
                    onChange={(e) => setSStart(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#C4CBD4] mb-1">Fin de periodo</label>
                  <input
                    type="date"
                    value={sEnd}
                    onChange={(e) => setSEnd(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white"
                  />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sCancelAtEnd}
                  onChange={(e) => setSCancelAtEnd(e.target.checked)}
                  className="w-4 h-4 accent-[#C5A46D]"
                />
                <span className="text-white">Cancelar al finalizar el periodo</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingSub(null)}
                  className="px-4 py-2 rounded-lg border border-[#233F65] text-[#C4CBD4] font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={sSaving}
                  className="px-5 py-2 rounded-lg bg-[#C5A46D] text-[#0F1D30] font-extrabold cursor-pointer disabled:opacity-50"
                >
                  {sSaving ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ELIMINAR INGRESO MANUAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[#172B46] border border-red-800/70 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-editorial text-lg font-bold text-white">Confirmar eliminación</h3>
            <p className="text-xs text-[#C4CBD4] leading-relaxed">
              ¿Eliminar <strong className="text-white">{deleteTarget.label}</strong>? El monto dejará de contabilizarse en
              los reportes de ingresos y finanzas.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#233F65] text-xs font-bold text-[#C4CBD4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteIncomes}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ELIMINAR SUSCRIPCIÓN */}
      {deletingSub && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-[#172B46] border border-red-800/70 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-editorial text-lg font-bold text-white">Eliminar membresía</h3>
            <p className="text-xs text-[#C4CBD4] leading-relaxed">
              Se eliminará la suscripción de <strong className="text-white">{deletingSub.user.name || deletingSub.user.email}</strong>{' '}
              ({deletingSub.plan.name}, {money(deletingSub.plan.price)}) de los reportes de ingresos y se desvinculará su
              inscripción. <strong className="text-amber-300">No cancela cobros en Stripe.</strong>
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingSub(null)}
                className="px-4 py-2 rounded-lg border border-[#233F65] text-xs font-bold text-[#C4CBD4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteSub}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Eliminando...' : 'Sí, eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
