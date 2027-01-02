'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  Video,
  Users,
  Crown,
  ArrowRight,
  Swords,
  BookOpen,
  X,
  Radio,
  FileText,
  Trophy,
  Printer,
  Eye,
} from 'lucide-react';
import { ChessFenViewer } from '@/components/chess/ChessFenViewer';

export interface ScheduledClass {
  id: string;
  title: string;
  roomCode: string;
  groupLabel: string;
  date: string;
  time: string;
  durationMin: number;
  topic: string;
  instructorName: string;
  startsAtIso: string;
  createdAt: string;
}

export interface ClassReport {
  id: string;
  roomCode: string;
  title: string;
  instructorName: string;
  startedAt: string;
  endedAt: string;
  durationMin: number;
  notes: string;
  attendees: { userId: string; name: string; role: string; joinedAt?: string }[];
  positions: { fen: string; label?: string; timestamp: string }[];
  pgnTitles: string[];
  pdfs: { title: string; url: string }[];
  movesEs: string[];
  duelSummary: {
    totalRounds: number;
    ranking: { name: string; score: number; solvedCount: number; bestTimeMs: number | null }[];
  } | null;
  createdAt: string;
}

const PERMANENT_ROOMS = [
  {
    code: 'grupo-amateur',
    title: 'Grupo Amateur (-1800 Elo)',
    schedule: 'Martes a Jueves • 6:00 p. m. – 7:00 p. m.',
    desc: 'Fundamentos estratégicos, cálculo táctico, finales prácticos y partidas comentadas.',
  },
  {
    code: 'grupo-pro',
    title: 'Grupo Pro (+1800 Elo)',
    schedule: 'Martes a Jueves • 7:30 p. m. – 8:30 p. m.',
    desc: 'Repertorio avanzado, profilaxis, variantes críticas y análisis de nivel magistral.',
  },
  {
    code: 'clase-1a1',
    title: 'Clase Personalizada 1 a 1',
    schedule: 'Horario acordado con el MI Roberto Martín del Campo',
    desc: 'Sesión individual privada con revisión de partidas, PDFs y entrenamiento personalizado.',
  },
];

interface AulaLobbyProps {
  userName: string;
  userRole: string;
  isTeacher: boolean;
  onEnterRoom: (roomCode: string) => void;
}

function getStatusBadge(date: string, time: string, durationMin: number) {
  const start = new Date(`${date}T${time}:00`).getTime();
  const end = start + durationMin * 60 * 1000;
  const now = Date.now();
  if (now >= start - 10 * 60 * 1000 && now <= end) {
    return { label: 'En vivo / Por iniciar', cls: 'bg-emerald-950/80 border-emerald-500 text-emerald-300', live: true };
  }
  if (now < start) {
    return { label: 'Programada', cls: 'bg-[#C5A46D]/15 border-[#C5A46D]/60 text-[#C5A46D]', live: false };
  }
  return { label: 'Finalizada', cls: 'bg-[#0F1D30] border-[#233F65] text-[#9CA3AF]', live: false };
}

export function AulaLobby({ userName, userRole, isTeacher, onEnterRoom }: AulaLobbyProps) {
  const [lobbyTab, setLobbyTab] = useState<'schedule' | 'reports'>('schedule');
  const [classes, setClasses] = useState<ScheduledClass[]>([]);
  const [reports, setReports] = useState<ClassReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<ClassReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [customCode, setCustomCode] = useState('');

  // Form fields (solo maestro)
  const today = new Date().toISOString().slice(0, 10);
  const [title, setTitle] = useState('');
  const [roomCode, setRoomCode] = useState('grupo-amateur');
  const [groupLabel, setGroupLabel] = useState('Grupo Amateur');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('18:00');
  const [durationMin, setDurationMin] = useState(60);
  const [topic, setTopic] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const [sRes, rRes] = await Promise.all([
        fetch('/api/aula-virtual/schedule', { cache: 'no-store' }),
        fetch('/api/aula-virtual/reports', { cache: 'no-store' }),
      ]);
      if (sRes.ok) {
        const sData = await sRes.json();
        if (Array.isArray(sData.classes)) setClasses(sData.classes);
      }
      if (rRes.ok) {
        const rData = await rRes.json();
        if (Array.isArray(rData.reports)) setReports(rData.reports);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/aula-virtual/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          roomCode: roomCode.trim(),
          groupLabel: groupLabel.trim() || 'General',
          date,
          time,
          durationMin,
          topic: topic.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(`❌ ${data.error || 'Error al agendar'}`);
      } else {
        setMsg('✅ Sesión agendada y visible para todos los alumnos.');
        setTitle('');
        setTopic('');
        setShowForm(false);
        loadAll();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    if (!confirm('¿Eliminar esta clase de la agenda?')) return;
    const res = await fetch(`/api/aula-virtual/schedule?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) setClasses((prev) => prev.filter((c) => c.id !== id));
  };

  const handleDeleteReport = async (id: string) => {
    if (!confirm('¿Eliminar este reporte de clase grabada?')) return;
    const res = await fetch(`/api/aula-virtual/reports?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (selectedReport?.id === id) setSelectedReport(null);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#0B1626] text-[#FAF8F2] py-8 md:py-12 selection:bg-[#C5A46D] selection:text-[#0F1D30]"
      style={{
        backgroundImage:
          'linear-gradient(45deg, rgba(197,164,109,0.03) 25%, transparent 25%), linear-gradient(-45deg, rgba(197,164,109,0.03) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(197,164,109,0.03) 75%), linear-gradient(-45deg, transparent 75%, rgba(197,164,109,0.03) 75%)',
        backgroundSize: '48px 48px',
        backgroundPosition: '0 0, 0 24px, 24px -24px, -24px 0',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 space-y-8">
        {/* Hero / Preámbulo */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0F1D30] via-[#172B46] to-[#0F1D30] border-2 border-[#C5A46D]/50 p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-[#C5A46D]">
              <Crown className="w-4 h-4" /> Campus en Vivo • Academia Alekhins
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-white">
              Menú de Sesiones y Reportes
            </h1>
            <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed">
              Bienvenido, <strong className="text-white">{userName}</strong> ({isTeacher ? 'Maestro / Admin' : userRole}).
              {isTeacher
                ? ' Crea y agenda sesiones, entra a la clase con tablero sincronizado + videollamada + grabación inteligente, o revisa los reportes de clases finalizadas.'
                : ' Revisa tus sesiones agendadas, entra cuando sea tu horario o consulta los reportes con las posiciones vistas y resultados de duelos tácticos.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {isTeacher && (
              <button
                type="button"
                onClick={() => {
                  setLobbyTab('schedule');
                  setShowForm((s) => !s);
                }}
                className="btn-dorado text-xs uppercase font-extrabold px-5 py-3 inline-flex items-center gap-2 cursor-pointer"
              >
                {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{showForm ? 'Cerrar formulario' : 'Crear Sesión'}</span>
              </button>
            )}
            <Link
              href={isTeacher ? '/maestro' : '/mi-cuenta'}
              className="px-4 py-3 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-white"
            >
              ← Volver
            </Link>
          </div>
        </div>

        {/* Pestañas: Agenda vs Reportes de Clases */}
        <div className="flex flex-wrap gap-2 border-b border-[#233F65] pb-3">
          <button
            type="button"
            onClick={() => setLobbyTab('schedule')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition ${
              lobbyTab === 'schedule'
                ? 'bg-[#C5A46D] text-[#0F1D30]'
                : 'bg-[#172B46] text-[#C4CBD4] border border-[#233F65] hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" /> Sesiones y Salas ({classes.length})
          </button>
          <button
            type="button"
            onClick={() => setLobbyTab('reports')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition ${
              lobbyTab === 'reports'
                ? 'bg-[#C5A46D] text-[#0F1D30]'
                : 'bg-[#172B46] text-[#C4CBD4] border border-[#233F65] hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" /> Reportes de Clases Grabadas ({reports.length})
          </button>
        </div>

        {msg && (
          <div className="p-3 rounded-xl bg-[#172B46] border border-[#C5A46D] text-xs font-bold text-white text-center">
            {msg}
          </div>
        )}

        {lobbyTab === 'schedule' ? (
          <>
            {/* Formulario para agendar sesión */}
            {showForm && isTeacher && (
              <form
                onSubmit={handleSchedule}
                className="rounded-3xl bg-[#172B46] border-2 border-[#C5A46D] p-6 space-y-4 shadow-2xl"
              >
                <h2 className="font-serif-editorial text-xl font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#C5A46D]" /> Crear y agendar nueva sesión
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="md:col-span-2">
                    <label className="block font-bold text-[#C5A46D] mb-1">Título de la sesión</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ej. Finales de Torre: Lucena y Philidor"
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none focus:border-[#C5A46D]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#C5A46D] mb-1">Sala / Grupo</label>
                    <select
                      value={roomCode}
                      onChange={(e) => {
                        setRoomCode(e.target.value);
                        if (e.target.value === 'grupo-amateur') {
                          setGroupLabel('Grupo Amateur');
                          setTime('18:00');
                        } else if (e.target.value === 'grupo-pro') {
                          setGroupLabel('Grupo Pro');
                          setTime('19:30');
                        } else if (e.target.value === 'clase-1a1') {
                          setGroupLabel('Clase 1 a 1');
                        }
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                    >
                      <option value="grupo-amateur">Grupo Amateur (-1800)</option>
                      <option value="grupo-pro">Grupo Pro (+1800)</option>
                      <option value="clase-1a1">Clase 1 a 1</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-[#C5A46D] mb-1">Fecha</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#C5A46D] mb-1">Hora (CDMX)</label>
                    <input
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#C5A46D] mb-1">Duración (min)</label>
                    <input
                      type="number"
                      min={15}
                      max={240}
                      value={durationMin}
                      onChange={(e) => setDurationMin(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block font-bold text-[#C5A46D] mb-1">Tema / Material sugerido</label>
                    <textarea
                      rows={2}
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="Ej. Analizaremos el PGN de Najdorf y haremos Duelo Táctico de 5 rondas."
                      className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs font-bold text-[#C4CBD4] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-dorado px-6 py-2.5 text-xs uppercase font-extrabold cursor-pointer"
                  >
                    {saving ? 'Guardando...' : 'Publicar Sesión'}
                  </button>
                </div>
              </form>
            )}

            {/* Sesiones Agendadas */}
            <section className="space-y-4">
              <h2 className="font-serif-editorial text-2xl font-bold text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#C5A46D]" /> Sesiones Agendadas
              </h2>

              {loading ? (
                <div className="p-8 rounded-2xl bg-[#172B46] border border-[#233F65] text-center text-xs text-[#9CA3AF]">
                  Cargando sesiones...
                </div>
              ) : classes.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#172B46]/70 border border-[#233F65] text-center space-y-2">
                  <p className="text-sm font-bold text-white">No hay sesiones programadas aún.</p>
                  <p className="text-xs text-[#9CA3AF]">
                    {isTeacher
                      ? 'Pulsa «Crear Sesión» arriba para agendar la próxima clase.'
                      : 'Puedes entrar a las salas permanentes de abajo según tu grupo.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {classes.map((c) => {
                    const badge = getStatusBadge(c.date, c.time, c.durationMin);
                    return (
                      <div
                        key={c.id}
                        className={`rounded-2xl bg-[#172B46] border p-5 flex flex-col justify-between gap-4 shadow-lg transition hover:border-[#C5A46D] ${
                          badge.live ? 'border-emerald-500/80 ring-1 ring-emerald-500/30' : 'border-[#233F65]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${badge.cls}`}
                            >
                              {badge.live && <Radio className="w-3 h-3 animate-pulse" />}
                              {badge.label}
                            </span>
                            <span className="text-[10px] font-bold text-[#C5A46D]">{c.groupLabel}</span>
                          </div>
                          <h3 className="font-serif-editorial text-lg font-bold text-white leading-snug">{c.title}</h3>
                          <div className="space-y-1 text-xs text-[#C4CBD4]">
                            <p className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" /> {c.date}
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#C5A46D]" /> {c.time} hrs ({c.durationMin} min)
                            </p>
                            <p className="flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-[#C5A46D]" /> {c.instructorName}
                            </p>
                          </div>
                          {c.topic && <p className="text-[11px] text-[#9CA3AF] leading-relaxed">{c.topic}</p>}
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-[#233F65]">
                          <button
                            type="button"
                            onClick={() => onEnterRoom(c.roomCode)}
                            className="btn-dorado flex-1 py-2.5 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Video className="w-3.5 h-3.5" /> Entrar a sesión
                          </button>
                          {isTeacher && (
                            <button
                              type="button"
                              onClick={() => handleDeleteSchedule(c.id)}
                              title="Eliminar sesión"
                              className="p-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-red-500 text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Salas Permanentes */}
            <section className="space-y-4">
              <h2 className="font-serif-editorial text-2xl font-bold text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#C5A46D]" /> Salas Permanentes
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PERMANENT_ROOMS.map((r) => (
                  <div
                    key={r.code}
                    className="rounded-2xl bg-gradient-to-br from-[#172B46] to-[#0F1D30] border border-[#C5A46D]/40 p-5 flex flex-col justify-between gap-4 hover:border-[#C5A46D] transition shadow-xl"
                  >
                    <div className="space-y-2">
                      <h3 className="font-serif-editorial text-xl font-bold text-white">{r.title}</h3>
                      <p className="text-[11px] font-bold text-[#C5A46D] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {r.schedule}
                      </p>
                      <p className="text-xs text-[#C4CBD4] leading-relaxed">{r.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEnterRoom(r.code)}
                      className="btn-navy-outline w-full py-2.5 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Entrar a la sala</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Código privado */}
            <div className="rounded-2xl bg-[#172B46] border border-[#233F65] p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs">
                <strong className="text-white text-sm flex items-center gap-1.5">
                  <Swords className="w-4 h-4 text-[#C5A46D]" /> ¿Tienes un código de sala privada?
                </strong>
                <span className="text-[#9CA3AF]">Escríbelo aquí para ingresar al tablero, videollamada o Duelo Táctico.</span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = customCode.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
                  if (clean) onEnterRoom(clean);
                }}
                className="flex gap-2 w-full sm:w-auto"
              >
                <input
                  type="text"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  placeholder="ej. torneo-abril"
                  className="px-3.5 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-white outline-none focus:border-[#C5A46D] flex-1 sm:w-48"
                />
                <button type="submit" className="btn-dorado px-5 py-2.5 text-xs font-extrabold cursor-pointer">
                  Entrar
                </button>
              </form>
            </div>
          </>
        ) : (
          /* TAB REPORTES DE CLASES FINALIZADAS */
          <section className="space-y-4">
            {reports.length === 0 ? (
              <div className="p-10 rounded-3xl bg-[#172B46]/70 border border-[#233F65] text-center space-y-2">
                <FileText className="w-10 h-10 text-[#9CA3AF] mx-auto" />
                <p className="text-sm font-bold text-white">Aún no hay reportes de clases grabadas.</p>
                <p className="text-xs text-[#9CA3AF]">
                  Dentro de una sala, el maestro puede activar <strong>Grabación Inteligente</strong> y al finalizar se guardará aquí el reporte completo (posiciones vistas, asistencia, PGN, PDFs y duelo táctico).
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="rounded-2xl bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] p-5 space-y-3 shadow-lg transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-[#C5A46D]">
                          {rep.roomCode} • {new Date(rep.startedAt).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                        <h3 className="font-serif-editorial text-lg font-bold text-white mt-0.5">{rep.title}</h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#0F1D30] border border-[#233F65] text-[10px] font-mono text-[#C4CBD4] shrink-0">
                        {rep.durationMin} min
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[11px] text-[#C4CBD4]">
                      <span className="px-2 py-0.5 rounded bg-[#0F1D30]">
                        👥 {rep.attendees.length} asistentes
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#0F1D30]">
                        ♟ {rep.positions.length} posiciones
                      </span>
                      {rep.pgnTitles.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-[#0F1D30]">
                          📂 {rep.pgnTitles.length} PGN
                        </span>
                      )}
                      {rep.duelSummary && (
                        <span className="px-2 py-0.5 rounded bg-[#C5A46D]/15 text-[#C5A46D] font-bold">
                          🏆 Duelo incluido
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-[#233F65]">
                      <button
                        type="button"
                        onClick={() => setSelectedReport(rep)}
                        className="btn-dorado flex-1 py-2 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Ver reporte completo
                      </button>
                      {isTeacher && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReport(rep.id)}
                          className="p-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-red-500 text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Modal Reporte Completo de Clase */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#172B46] border-2 border-[#C5A46D] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#233F65] pb-4">
              <div>
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] block">
                  Reporte Inteligente de Clase • {selectedReport.roomCode}
                </span>
                <h2 className="font-serif-editorial text-2xl font-bold text-white mt-0.5">{selectedReport.title}</h2>
                <p className="text-xs text-[#C4CBD4] mt-1">
                  Prof. {selectedReport.instructorName} •{' '}
                  {new Date(selectedReport.startedAt).toLocaleString('es-MX')} • Duración: {selectedReport.durationMin} min
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#C5A46D] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="p-2 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Asistencia */}
            <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Asistencia ({selectedReport.attendees.length})
              </h3>
              <div className="flex flex-wrap gap-2 text-xs">
                {selectedReport.attendees.length === 0 ? (
                  <span className="text-[#9CA3AF]">Sin registros de asistencia.</span>
                ) : (
                  selectedReport.attendees.map((a) => (
                    <span
                      key={a.userId}
                      className="px-2.5 py-1 rounded-full bg-[#172B46] border border-[#233F65] text-white"
                    >
                      {a.name} <span className="text-[10px] text-[#C5A46D]">({a.role})</span>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Indicaciones y material */}
            {(selectedReport.notes || selectedReport.pgnTitles.length > 0 || selectedReport.pdfs.length > 0) && (
              <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-3 text-xs">
                {selectedReport.notes && (
                  <div>
                    <h4 className="font-bold uppercase text-[#C5A46D] text-[10px] mb-1">Indicaciones / Resumen</h4>
                    <p className="text-[#FAF8F2] whitespace-pre-wrap leading-relaxed">{selectedReport.notes}</p>
                  </div>
                )}
                {selectedReport.pgnTitles.length > 0 && (
                  <div>
                    <h4 className="font-bold uppercase text-[#C5A46D] text-[10px] mb-1">Partidas / PGN vistos</h4>
                    <ul className="list-disc pl-5 text-[#C4CBD4]">
                      {selectedReport.pgnTitles.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {selectedReport.pdfs.length > 0 && (
                  <div>
                    <h4 className="font-bold uppercase text-[#C5A46D] text-[10px] mb-1">PDFs compartidos</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedReport.pdfs.map((p, idx) => (
                        <a
                          key={idx}
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-[#172B46] border border-[#C5A46D]/50 text-[#C5A46D] hover:underline"
                        >
                          📄 {p.title}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Resultados Duelo Táctico */}
            {selectedReport.duelSummary && (
              <div className="p-4 rounded-2xl bg-[#0F1D30] border-2 border-[#C5A46D]/60 space-y-2.5 text-xs">
                <h3 className="font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" /> Resultados del Duelo Táctico ({selectedReport.duelSummary.totalRounds} rondas)
                </h3>
                <div className="space-y-1.5">
                  {selectedReport.duelSummary.ranking.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#172B46]"
                    >
                      <span className="text-white font-bold">
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} {r.name}
                      </span>
                      <span className="font-mono text-[#C5A46D] font-bold">
                        {r.score} pts ({r.solvedCount} aciertos)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Posiciones estudiadas (Mini tableros con piezas Lichess!) */}
            {selectedReport.positions.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D]">
                  Posiciones vistas durante la clase ({selectedReport.positions.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedReport.positions.map((pos, idx) => (
                    <div
                      key={`${pos.fen}-${idx}`}
                      className="p-3 rounded-2xl bg-[#0F1D30] border border-[#233F65] flex flex-col items-center space-y-2"
                    >
                      <ChessFenViewer
                        fen={pos.fen}
                        size="sm"
                        caption={pos.label || `Posición #${idx + 1}`}
                      />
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
