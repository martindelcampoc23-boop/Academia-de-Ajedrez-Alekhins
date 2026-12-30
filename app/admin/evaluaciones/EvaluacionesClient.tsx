'use client';

import React, { useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Search,
  RefreshCw,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  XCircle,
  Download,
  Mail,
  Phone,
  Clock,
  Brain,
  Timer,
  Users,
  Trophy,
  Sparkles,
} from 'lucide-react';

export interface EvalCategoryStat {
  cat: string;
  ok: number;
  total: number;
}

export interface EvalAnswerDetail {
  id: string;
  category: string;
  level: number;
  prompt: string;
  chosen: string;
  correct: string;
  isCorrect: boolean;
}

export interface EvalResultRow {
  id: string;
  timestamp: string;
  mode: 'quick' | 'complete';
  displayName: string;
  email: string | null;
  phone: string | null;
  hasContact: boolean;
  isRegisteredUser: boolean;
  correctCount: number;
  answeredCount: number;
  totalChessQuestions: number;
  percentage: number;
  elapsedSec: number;
  levelLabel: string;
  eloRange: string;
  recommendedProgram: string;
  secondaryProgram: string | null;
  strengths: string[];
  weaknesses: string[];
  byCategory: EvalCategoryStat[];
  profile: Record<string, string>;
  answers: EvalAnswerDetail[];
}

const PROFILE_LABELS: Record<string, string> = {
  who: 'Evaluación para',
  age: 'Edad',
  exp: 'Experiencia declarada',
  goal: 'Objetivo principal',
  time: 'Tiempo semanal',
};

const LEVEL_NAMES: Record<number, string> = {
  1: 'Básico',
  2: 'Intermedio',
  3: 'Avanzado',
  4: 'Experto',
};

function formatTime(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function EvaluacionesClient({ initialResults }: { initialResults: EvalResultRow[] }) {
  const [results, setResults] = useState<EvalResultRow[]>(initialResults);
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'quick' | 'complete'>('all');
  const [contactFilter, setContactFilter] = useState<'all' | 'with' | 'anon'>('all');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<EvalResultRow | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [answerFilter, setAnswerFilter] = useState<'all' | 'wrong' | 'right'>('all');

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/evaluaciones');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.results)) setResults(data.results);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Seguro que deseas eliminar este resultado de evaluación?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/evaluaciones?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) {
        setResults((prev) => prev.filter((r) => r.id !== id));
        if (selected?.id === id) setSelected(null);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return results.filter((r) => {
      if (modeFilter !== 'all' && r.mode !== modeFilter) return false;
      if (contactFilter === 'with' && !r.hasContact) return false;
      if (contactFilter === 'anon' && r.hasContact) return false;
      if (q) {
        const hay = `${r.displayName} ${r.email || ''} ${r.phone || ''} ${r.levelLabel} ${r.recommendedProgram}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [results, search, modeFilter, contactFilter]);

  const stats = useMemo(() => {
    const total = results.length;
    const completeCount = results.filter((r) => r.mode === 'complete').length;
    const quickCount = results.filter((r) => r.mode === 'quick').length;
    const withContact = results.filter((r) => r.hasContact).length;
    const avgPct = total > 0 ? Math.round(results.reduce((acc, r) => acc + r.percentage, 0) / total) : 0;
    return { total, completeCount, quickCount, withContact, avgPct };
  }, [results]);

  const exportCsv = () => {
    const headers = [
      'Fecha',
      'Nombre',
      'Correo',
      'Telefono',
      'Modo',
      'Aciertos',
      'Respondidas',
      'Total',
      'Porcentaje',
      'Nivel',
      'Elo',
      'Programa Recomendado',
      'TiempoSeg',
      'Fortalezas',
      'Debilidades',
    ];
    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((r) =>
      [
        new Date(r.timestamp).toLocaleString('es-MX'),
        r.displayName,
        r.email || '',
        r.phone || '',
        r.mode === 'complete' ? 'Completa (50)' : 'Rápido (10m)',
        r.correctCount,
        r.answeredCount,
        r.totalChessQuestions,
        `${r.percentage}%`,
        r.levelLabel,
        r.eloRange,
        r.recommendedProgram,
        r.elapsedSec,
        r.strengths.join('; '),
        r.weaknesses.join('; '),
      ]
        .map(escape)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resultados_tests_alekhins_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const modalAnswers = useMemo(() => {
    if (!selected) return [];
    if (answerFilter === 'wrong') return selected.answers.filter((a) => !a.isCorrect);
    if (answerFilter === 'right') return selected.answers.filter((a) => a.isCorrect);
    return selected.answers;
  }, [selected, answerFilter]);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#233F65] pb-5">
        <div>
          <span className="text-[11px] uppercase tracking-widest font-bold text-[#C5A46D] flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5" /> Solo Admin y Superadmin
          </span>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white mt-1">
            Resultados de Tests Diagnósticos
          </h1>
          <p className="text-xs text-[#C4CBD4] mt-1">
            Historial completo de evaluaciones rápidas (10 min) y evaluaciones del Maestro (50 preguntas). Se guardan automáticamente al finalizar el test.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="px-3.5 py-2 rounded-xl bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#FAF8F2] inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#C5A46D]" /> Exportar CSV
          </button>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-[#C5A46D] hover:bg-[#d8b87f] text-[#0F1D30] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Actualizar
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5 text-[#C5A46D]" /> Total Tests
          </span>
          <strong className="font-serif-editorial text-3xl text-white block mt-1">{stats.total}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center gap-1.5">
            <Brain className="w-3.5 h-3.5 text-[#C5A46D]" /> Completa (50)
          </span>
          <strong className="font-serif-editorial text-3xl text-[#C5A46D] block mt-1">{stats.completeCount}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5 text-sky-400" /> Rápido (10m)
          </span>
          <strong className="font-serif-editorial text-3xl text-sky-300 block mt-1">{stats.quickCount}</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65]">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-emerald-400" /> Promedio
          </span>
          <strong className="font-serif-editorial text-3xl text-emerald-400 block mt-1">{stats.avgPct}%</strong>
        </div>
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] col-span-2 lg:col-span-1">
          <span className="text-[10px] uppercase font-bold text-[#9CA3AF] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-amber-400" /> Con Contacto
          </span>
          <strong className="font-serif-editorial text-3xl text-amber-300 block mt-1">{stats.withContact}</strong>
        </div>
      </div>

      {/* Filtros */}
      <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo, teléfono, nivel o programa..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value as any)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
          >
            <option value="all">Todos los modos</option>
            <option value="complete">Evaluación completa (50)</option>
            <option value="quick">Test rápido (10 min)</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={contactFilter}
            onChange={(e) => setContactFilter(e.target.value as any)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white focus:border-[#C5A46D] outline-none"
          >
            <option value="all">Con o sin contacto</option>
            <option value="with">Con datos de contacto</option>
            <option value="anon">Solo anónimos</option>
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9CA3AF]">
            {results.length === 0
              ? 'Aún no hay evaluaciones registradas. En cuanto alguien termine el test aparecerá aquí automáticamente.'
              : 'No hay evaluaciones que coincidan con los filtros seleccionados.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-[#0F1D30] text-left text-[10px] uppercase tracking-wider text-[#9CA3AF] border-b border-[#233F65]">
                  <th className="py-3 px-4">Fecha</th>
                  <th className="py-3 px-4">Alumno / Visitante</th>
                  <th className="py-3 px-4">Modo</th>
                  <th className="py-3 px-4">Resultado</th>
                  <th className="py-3 px-4">Nivel / Elo</th>
                  <th className="py-3 px-4">Programa</th>
                  <th className="py-3 px-4">Tiempo</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-[#233F65]/60 hover:bg-[#1C3454]/40 transition">
                    <td className="py-3 px-4 text-[#C4CBD4] whitespace-nowrap">
                      {new Date(r.timestamp).toLocaleString('es-MX', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span>{r.displayName}</span>
                        {r.isRegisteredUser && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-900/60 text-emerald-300 border border-emerald-700/50">
                            Cuenta
                          </span>
                        )}
                      </div>
                      {r.email && (
                        <span className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                          <Mail className="w-3 h-3" /> {r.email}
                        </span>
                      )}
                      {r.phone && (
                        <span className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {r.phone}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {r.mode === 'complete' ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#C5A46D]/15 border border-[#C5A46D]/60 text-[#C5A46D] text-[10px] font-bold">
                          Completa (50)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-sky-950/60 border border-sky-700/60 text-sky-300 text-[10px] font-bold">
                          Rápido (10m)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <strong className="text-white font-mono">
                        {r.correctCount}/{r.answeredCount}
                      </strong>
                      <span
                        className={`ml-2 font-bold ${
                          r.percentage >= 70
                            ? 'text-emerald-400'
                            : r.percentage >= 45
                            ? 'text-amber-300'
                            : 'text-red-300'
                        }`}
                      >
                        {r.percentage}%
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-white block">{r.levelLabel}</span>
                      <span className="text-[11px] text-[#9CA3AF]">{r.eloRange}</span>
                    </td>
                    <td className="py-3 px-4 text-[#C4CBD4] max-w-[180px] truncate">{r.recommendedProgram}</td>
                    <td className="py-3 px-4 font-mono text-[#C4CBD4] whitespace-nowrap">
                      <Clock className="w-3 h-3 inline mr-1 text-[#9CA3AF]" />
                      {formatTime(r.elapsedSec)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(r);
                            setAnswerFilter('all');
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-[#C5A46D] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Ver
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === r.id}
                          onClick={() => handleDelete(r.id)}
                          title="Eliminar evaluación"
                          className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-red-500 text-red-400 disabled:opacity-40 cursor-pointer"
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

      {/* Modal de detalle */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#172B46] border-2 border-[#C5A46D] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#233F65] pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] block">
                  {selected.mode === 'complete' ? 'Evaluación del Maestro (50 preguntas)' : 'Test Rápido (10 min)'} •{' '}
                  {new Date(selected.timestamp).toLocaleString('es-MX')}
                </span>
                <h2 className="font-serif-editorial text-2xl font-bold text-white mt-0.5">{selected.displayName}</h2>
                <div className="flex flex-wrap gap-3 text-xs text-[#C4CBD4] mt-1">
                  {selected.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#C5A46D]" /> {selected.email}
                    </span>
                  )}
                  {selected.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-[#C5A46D]" /> {selected.phone}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-2 rounded-xl bg-[#0F1D30] border border-[#233F65] text-[#C4CBD4] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Resumen */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                <span className="text-[10px] uppercase text-[#9CA3AF] block">Aciertos</span>
                <strong className="text-xl text-[#C5A46D] font-mono">
                  {selected.correctCount}/{selected.answeredCount}
                </strong>
                <span className="text-[11px] text-[#C4CBD4] block">{selected.percentage}%</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                <span className="text-[10px] uppercase text-[#9CA3AF] block">Nivel</span>
                <strong className="text-base text-white">{selected.levelLabel}</strong>
                <span className="text-[11px] text-[#9CA3AF] block">{selected.eloRange}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                <span className="text-[10px] uppercase text-[#9CA3AF] block">Tiempo</span>
                <strong className="text-lg text-white font-mono">{formatTime(selected.elapsedSec)}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                <span className="text-[10px] uppercase text-[#9CA3AF] block">Programa</span>
                <strong className="text-xs text-[#C5A46D] flex items-center justify-center gap-1 mt-1">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" /> {selected.recommendedProgram}
                </strong>
              </div>
            </div>

            {/* Perfil */}
            {Object.keys(selected.profile).length > 0 && (
              <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D]">Perfil declarado</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {Object.entries(selected.profile).map(([k, v]) => (
                    <div key={k}>
                      <span className="text-[#9CA3AF]">{PROFILE_LABELS[k] || k}: </span>
                      <strong className="text-white">{v}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Desempeño por categoría */}
            {selected.byCategory.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D]">Desempeño por área</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selected.byCategory.map((c) => {
                    const p = c.total > 0 ? Math.round((c.ok / c.total) * 100) : 0;
                    return (
                      <div key={c.cat} className="space-y-1 p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                        <div className="flex justify-between text-xs">
                          <span className="font-bold text-white">{c.cat}</span>
                          <span className="font-mono text-[#C5A46D]">
                            {c.ok}/{c.total} ({p}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#172B46] overflow-hidden">
                          <div className="h-full bg-[#C5A46D]" style={{ width: `${p}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Desglose pregunta por pregunta */}
            {selected.answers.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D]">
                    Detalle de respuestas ({selected.answers.length})
                  </h3>
                  <div className="flex gap-1.5 text-[11px]">
                    {(['all', 'wrong', 'right'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setAnswerFilter(f)}
                        className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                          answerFilter === f
                            ? 'bg-[#C5A46D] text-[#0F1D30] border-[#C5A46D]'
                            : 'bg-[#0F1D30] text-[#C4CBD4] border-[#233F65]'
                        }`}
                      >
                        {f === 'all' ? 'Todas' : f === 'wrong' ? 'Falladas' : 'Acertadas'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {modalAnswers.map((a, idx) => (
                    <div
                      key={`${a.id}-${idx}`}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        a.isCorrect
                          ? 'bg-emerald-950/25 border-emerald-700/50'
                          : 'bg-red-950/25 border-red-700/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-white">
                          <span className="text-[#C5A46D] mr-1.5">
                            [{a.category} · {LEVEL_NAMES[a.level] || `N${a.level}`}]
                          </span>
                          {a.prompt}
                        </p>
                        {a.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                      </div>
                      <p className={a.isCorrect ? 'text-emerald-200' : 'text-red-200'}>
                        Respondió: <strong>{a.chosen}</strong>
                      </p>
                      {!a.isCorrect && (
                        <p className="text-emerald-300">
                          Correcta: <strong>{a.correct}</strong>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
