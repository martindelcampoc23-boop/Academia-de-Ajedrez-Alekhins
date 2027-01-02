'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { Chess, type Square } from 'chess.js';
import {
  Video,
  FlipVertical,
  Undo2,
  RotateCcw,
  Eraser,
  Lock,
  Unlock,
  Pencil,
  MousePointer2,
  Copy,
  Check,
  MessageCircle,
  Columns2,
  Maximize2,
  Users,
  Plus,
  Send,
  FileCode,
  ArrowLeft,
  Radio,
  Swords,
  Crown,
  Database,
  FileText,
  ChevronFirst,
  ChevronLeft,
  ChevronRight,
  ChevronLast,
  Play,
  Pause,
  ExternalLink,
  X,
  Calendar,
} from 'lucide-react';
import {
  AulaChessBoard,
  type AnnotationColor,
  type BoardArrow,
  type BoardCircle,
} from '@/components/aula/AulaChessBoard';
import { JitsiMeetPanel, type JitsiServer } from '@/components/aula/JitsiMeetPanel';
import { TacticalDuelPanel } from '@/components/aula/TacticalDuelPanel';
import { AulaLobby } from '@/components/aula/AulaLobby';
import { AulaLibraryDrawer } from '@/components/aula/AulaLibraryDrawer';
import type { ParsedPgnGame } from '@/lib/pgnUtils';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '525525350012';

const PIECE_ES_MAP: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };
const toSpanishSan = (san: string) => san.replace(/[KQRBN]/g, (c) => PIECE_ES_MAP[c] || c);

const PRESET_ROOMS = [
  { code: 'grupo-amateur', label: 'Grupo Amateur', sub: 'Mar-Jue 6:00 p. m.' },
  { code: 'grupo-pro', label: 'Grupo Pro', sub: 'Mar-Jue 7:30 p. m.' },
  { code: 'clase-1a1', label: 'Clase 1 a 1', sub: 'MI Roberto' },
];

const COLOR_SWATCHES: { id: AnnotationColor; label: string; bg: string }[] = [
  { id: 'green', label: 'Verde', bg: 'bg-[#15781B]' },
  { id: 'red', label: 'Rojo', bg: 'bg-[#C83737]' },
  { id: 'blue', label: 'Azul', bg: 'bg-[#2563EB]' },
  { id: 'amber', label: 'Dorado', bg: 'bg-[#D99B26]' },
];

interface MoveEntry {
  san: string;
  fen: string;
  from: string;
  to: string;
}

interface RoomState {
  code: string;
  title: string;
  fen: string;
  lastMove: { from: string; to: string } | null;
  arrows: BoardArrow[];
  circles: BoardCircle[];
  moveHistory: MoveEntry[];
  activePgnTitle?: string | null;
  activeMoveIndex?: number;
  activePdf?: { id: string; title: string; url: string } | null;
  orientation: 'w' | 'b';
  notes: string;
  allowStudentsMove: boolean;
  jitsiServer: JitsiServer;
  version: number;
  updatedBy: string;
  updatedAt: string;
}

interface AulaVirtualClientProps {
  initialRoomCode: string;
  initialShowLobby?: boolean;
  userName: string;
  userRole: string;
  isTeacher: boolean;
}

export function AulaVirtualClient({
  initialRoomCode,
  initialShowLobby = false,
  userName,
  userRole,
  isTeacher,
}: AulaVirtualClientProps) {
  const [inLobby, setInLobby] = useState(initialShowLobby);
  const [roomCode, setRoomCode] = useState(initialRoomCode || 'grupo-amateur');
  const [customCodeInput, setCustomCodeInput] = useState('');
  const [room, setRoom] = useState<RoomState | null>(null);
  const [localOrientation, setLocalOrientation] = useState<'w' | 'b'>('w');
  const [syncStatus, setSyncStatus] = useState<'connecting' | 'live' | 'error'>('connecting');
  const [layout, setLayout] = useState<'split' | 'board' | 'video'>('split');
  const [activeTab, setActiveTab] = useState<'class' | 'duel'>('class');
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [loadedBaseFen, setLoadedBaseFen] = useState<string>(START_FEN);

  // Herramientas de pizarra
  const [drawMode, setDrawMode] = useState(false);
  const [drawColor, setDrawColor] = useState<AnnotationColor>('green');
  const [fenInput, setFenInput] = useState('');
  const [showFenBox, setShowFenBox] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const versionRef = useRef(0);
  const pushInFlightRef = useRef(0);
  const notesFocusedRef = useRef(false);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const applyServerState = useCallback((next: RoomState, forceNotes = false) => {
    versionRef.current = next.version;
    setRoom(next);
    setLocalOrientation((prev) => (prev === next.orientation ? prev : next.orientation));
    if (forceNotes || !notesFocusedRef.current) {
      setNotesDraft(next.notes || '');
    }
    setSyncStatus('live');
  }, []);

  // Carga inicial y cambio de sala
  const fetchRoom = useCallback(
    async (code: string, isPoll = false) => {
      try {
        const sinceQuery = isPoll && versionRef.current > 0 ? `&since=${versionRef.current}` : '';
        const res = await fetch(`/api/aula-virtual/room?code=${encodeURIComponent(code)}${sinceQuery}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          setSyncStatus('error');
          return;
        }
        const data = await res.json();
        if (data.unchanged) {
          setSyncStatus('live');
          return;
        }
        if (data.state && pushInFlightRef.current === 0) {
          applyServerState(data.state, !isPoll);
        }
      } catch {
        setSyncStatus('error');
      }
    },
    [applyServerState]
  );

  useEffect(() => {
    if (inLobby) return;
    versionRef.current = 0;
    setSyncStatus('connecting');
    fetchRoom(roomCode, false);

    const interval = setInterval(() => {
      if (pushInFlightRef.current === 0) {
        fetchRoom(roomCode, true);
      }
    }, 1100);

    return () => clearInterval(interval);
  }, [roomCode, fetchRoom, inLobby]);

  const pushUpdate = useCallback(
    async (patch: Partial<RoomState>) => {
      // Actualización optimista local inmediata
      setRoom((prev) => (prev ? { ...prev, ...patch } : prev));
      pushInFlightRef.current += 1;
      try {
        const res = await fetch('/api/aula-virtual/room', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: roomCode, ...patch }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data.state) applyServerState(data.state);
          showNotice(data.error || 'No se pudo actualizar.');
          return;
        }
        if (data.state) {
          versionRef.current = data.state.version;
          setRoom(data.state);
          setSyncStatus('live');
        }
      } catch {
        setSyncStatus('error');
        showNotice('Error de conexión al sincronizar.');
      } finally {
        pushInFlightRef.current = Math.max(0, pushInFlightRef.current - 1);
      }
    },
    [roomCode, applyServerState]
  );

  const canModifyBoard = Boolean(isTeacher || room?.allowStudentsMove);

  const handleMove = (from: Square, to: Square, promotion?: string) => {
    if (!room || !canModifyBoard) return;
    try {
      const c = new Chess(room.fen);
      const res = c.move({ from, to, promotion: promotion || 'q' });
      if (!res) return;
      const newFen = c.fen();
      const entry: MoveEntry = {
        san: toSpanishSan(res.san),
        fen: newFen,
        from: res.from,
        to: res.to,
      };
      pushUpdate({
        fen: newFen,
        lastMove: { from: res.from, to: res.to },
        moveHistory: [...room.moveHistory, entry],
        arrows: [],
        circles: [],
      });
    } catch {}
  };

  const handleUndo = () => {
    if (!room || !canModifyBoard || room.moveHistory.length === 0) return;
    const nextHistory = room.moveHistory.slice(0, -1);
    const prev = nextHistory[nextHistory.length - 1];
    pushUpdate({
      fen: prev ? prev.fen : START_FEN,
      lastMove: prev ? { from: prev.from, to: prev.to } : null,
      moveHistory: nextHistory,
      arrows: [],
      circles: [],
    });
  };

  const handleReset = () => {
    if (!room || !canModifyBoard) return;
    pushUpdate({
      fen: START_FEN,
      lastMove: null,
      moveHistory: [],
      arrows: [],
      circles: [],
    });
    showNotice('Tablero reiniciado a posición inicial.');
  };

  const handleLoadFen = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = fenInput.trim();
    if (!cleaned) return;
    try {
      const c = new Chess(cleaned);
      pushUpdate({
        fen: c.fen(),
        lastMove: null,
        moveHistory: [],
        arrows: [],
        circles: [],
      });
      setFenInput('');
      setShowFenBox(false);
      showNotice('Posición FEN cargada para toda la clase.');
    } catch {
      showNotice('FEN inválido. Verifica la cadena.');
    }
  };

  const handleSwitchRoom = (code: string) => {
    const clean = code.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!clean) return;
    setRoomCode(clean);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('sala', clean);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleCreateCustomRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const clean =
      customCodeInput.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') ||
      `clase-${Math.random().toString(36).slice(2, 7)}`;
    setCustomCodeInput('');
    handleSwitchRoom(clean);
    showNotice(`Entrando a la sala: ${clean}`);
  };

  const inviteUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/aula-virtual?sala=${encodeURIComponent(roomCode)}`
      : `https://www.academiaalekhins.com/aula-virtual?sala=${encodeURIComponent(roomCode)}`;

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedInvite(true);
      showNotice('Enlace de la clase copiado.');
      setTimeout(() => setCopiedInvite(false), 1800);
    } catch {}
  };

  const whatsappInvite = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `¡Hola! Te comparto el enlace de nuestra clase en el Aula Virtual de Academia Alekhins (${room?.title || roomCode}): ${inviteUrl}`
  )}`;

  const handleLoadPgnGame = useCallback(
    (game: ParsedPgnGame, dbTitle: string) => {
      setAutoPlay(false);
      setLoadedBaseFen(game.initialFen || START_FEN);
      const label = `${game.white} vs ${game.black} (${game.result}) — ${dbTitle}`;
      pushUpdate({
        fen: game.initialFen || START_FEN,
        lastMove: null,
        moveHistory: game.moves,
        activePgnTitle: label,
        activeMoveIndex: -1,
        arrows: [],
        circles: [],
      });
      setActiveTab('class');
      showNotice(`Partida cargada para toda la clase: ${game.white} vs ${game.black}`);
    },
    [pushUpdate]
  );

  const jumpToPly = useCallback(
    (targetIdx: number) => {
      if (!room || !canModifyBoard) return;
      const clamped = Math.max(-1, Math.min(room.moveHistory.length - 1, targetIdx));
      if (clamped === -1) {
        pushUpdate({
          fen: loadedBaseFen || START_FEN,
          lastMove: null,
          activeMoveIndex: -1,
          arrows: [],
          circles: [],
        });
      } else {
        const mv = room.moveHistory[clamped];
        if (!mv) return;
        pushUpdate({
          fen: mv.fen,
          lastMove: { from: mv.from, to: mv.to },
          activeMoveIndex: clamped,
          arrows: [],
          circles: [],
        });
      }
    },
    [room, canModifyBoard, loadedBaseFen, pushUpdate]
  );

  // Auto-reproducción sincronizada de partidas PGN
  useEffect(() => {
    if (!autoPlay || !room || !canModifyBoard) return;
    const cur = typeof room.activeMoveIndex === 'number' ? room.activeMoveIndex : room.moveHistory.length - 1;
    if (cur >= room.moveHistory.length - 1) {
      setAutoPlay(false);
      return;
    }
    const t = setTimeout(() => {
      jumpToPly(cur + 1);
    }, 1500);
    return () => clearTimeout(t);
  }, [autoPlay, room, canModifyBoard, jumpToPly]);

  // Formatear pares de jugadas (1. e4 e5)
  const movePairs: { num: number; white?: MoveEntry; whiteIdx: number; black?: MoveEntry; blackIdx: number }[] = [];
  if (room) {
    for (let i = 0; i < room.moveHistory.length; i += 2) {
      movePairs.push({
        num: i / 2 + 1,
        white: room.moveHistory[i],
        whiteIdx: i,
        black: room.moveHistory[i + 1],
        blackIdx: i + 1,
      });
    }
  }

  const currentPlyIdx =
    room && typeof room.activeMoveIndex === 'number'
      ? room.activeMoveIndex
      : (room?.moveHistory.length || 0) - 1;

  // Mostrar Preámbulo / Agenda antes de entrar a una sala
  if (inLobby) {
    return (
      <AulaLobby
        userName={userName}
        userRole={userRole}
        isTeacher={isTeacher}
        onEnterRoom={(code) => {
          handleSwitchRoom(code);
          setInLobby(false);
        }}
      />
    );
  }

  return (
    <div
      className="min-h-screen bg-[#0B1626] text-[#FAF8F2] py-6 md:py-8 selection:bg-[#C5A46D] selection:text-[#0F1D30]"
      style={{
        backgroundImage:
          'linear-gradient(45deg, rgba(197,164,109,0.03) 25%, transparent 25%), linear-gradient(-45deg, rgba(197,164,109,0.03) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(197,164,109,0.03) 75%), linear-gradient(-45deg, transparent 75%, rgba(197,164,109,0.03) 75%)',
        backgroundSize: '48px 48px',
        backgroundPosition: '0 0, 0 24px, 24px -24px, -24px 0',
      }}
    >
      <div className="max-w-[1550px] mx-auto px-3 sm:px-6 space-y-5">
        {/* Header elegante estilo Academia de Ajedrez */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0F1D30] via-[#172B46] to-[#0F1D30] border border-[#C5A46D]/45 p-5 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#C5A46D]/15 border-2 border-[#C5A46D] flex items-center justify-center text-[#C5A46D] shrink-0 shadow-lg">
              <Crown className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-widest">
                <span className="text-[#C5A46D] inline-flex items-center gap-1.5">
                  Aula Virtual • Academia Alekhins
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] border ${
                    syncStatus === 'live'
                      ? 'bg-emerald-950/70 border-emerald-700/60 text-emerald-300'
                      : syncStatus === 'connecting'
                      ? 'bg-amber-950/70 border-amber-700/60 text-amber-300'
                      : 'bg-red-950/70 border-red-700/60 text-red-300'
                  }`}
                >
                  <Radio className={`w-3 h-3 ${syncStatus === 'live' ? 'animate-pulse' : ''}`} />
                  {syncStatus === 'live'
                    ? 'En vivo'
                    : syncStatus === 'connecting'
                    ? 'Conectando...'
                    : 'Sin conexión'}
                </span>
              </div>
              <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
                {room?.title || 'Aula Virtual'}
              </h1>
              <p className="text-xs text-[#C4CBD4]">
                Conectado como <strong className="text-white">{userName}</strong> ({isTeacher ? 'Maestro / Admin' : userRole})
                {room?.updatedBy && ` • Último movimiento por ${room.updatedBy}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Switcher Clase en Vivo vs Duelo Táctico */}
            <div className="inline-flex rounded-xl bg-[#0F1D30] border border-[#C5A46D]/50 p-1 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setActiveTab('class')}
                className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition ${
                  activeTab === 'class'
                    ? 'bg-[#C5A46D] text-[#0F1D30] shadow'
                    : 'text-[#FAF8F2] hover:text-[#C5A46D]'
                }`}
              >
                <Video className="w-4 h-4" /> Clase en Vivo
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('duel')}
                className={`px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition ${
                  activeTab === 'duel'
                    ? 'bg-gradient-to-r from-[#C5A46D] to-[#E8C988] text-[#0F1D30] shadow'
                    : 'text-[#C5A46D] hover:text-white'
                }`}
              >
                <Swords className="w-4 h-4" /> Duelo Táctico
              </button>
            </div>

            {activeTab === 'class' && (
              <div className="inline-flex rounded-xl bg-[#0F1D30] border border-[#233F65] p-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setLayout('split')}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                    layout === 'split' ? 'bg-[#1C3454] text-[#C5A46D]' : 'text-[#C4CBD4] hover:text-white'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" /> Dividida
                </button>
                <button
                  type="button"
                  onClick={() => setLayout('board')}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                    layout === 'board' ? 'bg-[#1C3454] text-[#C5A46D]' : 'text-[#C4CBD4] hover:text-white'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" /> Tablero
                </button>
                <button
                  type="button"
                  onClick={() => setLayout('video')}
                  className={`px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                    layout === 'video' ? 'bg-[#1C3454] text-[#C5A46D]' : 'text-[#C4CBD4] hover:text-white'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" /> Video
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={copyInviteLink}
              className="px-3 py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#FAF8F2] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedInvite ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#C5A46D]" />}
              <span>Invitar</span>
            </button>

            <a
              href={whatsappInvite}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-emerald-900/50 border border-emerald-700/60 hover:bg-emerald-800/60 text-xs font-bold text-emerald-200 inline-flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setInLobby(true)}
              className="px-3 py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#C5A46D] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" /> Agenda
            </button>

            <Link
              href={isTeacher ? '/maestro' : '/mi-cuenta'}
              className="px-3 py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-white inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Salir
            </Link>
          </div>
        </div>

        {/* Selector de salas rápidas + crear sala */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-[#172B46] border border-[#233F65] rounded-2xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-[#9CA3AF] px-1 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#C5A46D]" /> Salas:
            </span>
            {PRESET_ROOMS.map((r) => (
              <button
                key={r.code}
                type="button"
                onClick={() => handleSwitchRoom(r.code)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  roomCode === r.code
                    ? 'bg-[#C5A46D] text-[#0F1D30]'
                    : 'bg-[#0F1D30] text-[#FAF8F2] border border-[#233F65] hover:border-[#C5A46D]'
                }`}
              >
                {r.label}
                <span className={`ml-1.5 text-[10px] font-normal ${roomCode === r.code ? 'text-[#0F1D30]/80' : 'text-[#9CA3AF]'}`}>
                  {r.sub}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={handleCreateCustomRoom} className="flex items-center gap-2">
            <input
              type="text"
              value={customCodeInput}
              onChange={(e) => setCustomCodeInput(e.target.value)}
              placeholder="Código sala (ej. torneo-1)"
              className="px-3 py-1.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none w-44"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-[#0F1D30] border border-[#C5A46D]/70 hover:bg-[#C5A46D] hover:text-[#0F1D30] text-xs font-bold text-[#C5A46D] inline-flex items-center gap-1 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Entrar / Crear
            </button>
          </form>
        </div>

        {toast && (
          <div className="p-2.5 rounded-xl bg-[#0F1D30] border border-[#C5A46D] text-center text-xs font-bold text-[#C5A46D]">
            {toast}
          </div>
        )}

        {/* Área principal: Duelo Táctico OR Clase en Vivo (Tablero + Jitsi) */}
        {activeTab === 'duel' ? (
          <div className="space-y-6">
            <TacticalDuelPanel
              roomCode={roomCode}
              userName={userName}
              isTeacher={isTeacher}
            />
            <details className="rounded-2xl bg-[#172B46] border border-[#233F65] overflow-hidden">
              <summary className="px-5 py-3 text-xs font-bold text-[#C5A46D] cursor-pointer hover:bg-[#1C3454] flex items-center gap-2">
                <Video className="w-4 h-4" /> Mostrar / ocultar videollamada Jitsi durante el Duelo
              </summary>
              <div className="p-3 border-t border-[#233F65]">
                <JitsiMeetPanel
                  roomCode={roomCode}
                  displayName={userName}
                  server={room?.jitsiServer || 'meet.ffmuc.net'}
                  isTeacher={isTeacher}
                  onServerChange={(srv) => pushUpdate({ jitsiServer: srv })}
                  heightClass="h-[420px]"
                />
              </div>
            </details>
          </div>
        ) : (
        <div
          className={`grid grid-cols-1 gap-6 items-start ${
            layout === 'split' ? 'xl:grid-cols-12' : 'xl:grid-cols-1'
          }`}
        >
          {/* TABLERO SINCRONIZADO Y CONTROLES */}
          {layout !== 'video' && (
            <div className={`${layout === 'split' ? 'xl:col-span-7' : 'max-w-5xl mx-auto w-full'} space-y-4`}>
              {/* Barra de herramientas del tablero */}
              <div className="p-3 rounded-2xl bg-[#172B46] border border-[#233F65] flex flex-wrap items-center justify-between gap-2 text-xs">
                {/* Mover vs Dibujar flechas */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDrawMode(false)}
                    className={`px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer ${
                      !drawMode
                        ? 'bg-[#C5A46D] text-[#0F1D30]'
                        : 'bg-[#0F1D30] text-[#C4CBD4] border border-[#233F65]'
                    }`}
                  >
                    <MousePointer2 className="w-3.5 h-3.5" /> Mover
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawMode(true)}
                    disabled={!canModifyBoard}
                    className={`px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer ${
                      drawMode
                        ? 'bg-[#C5A46D] text-[#0F1D30]'
                        : 'bg-[#0F1D30] text-[#C4CBD4] border border-[#233F65]'
                    }`}
                  >
                    <Pencil className="w-3.5 h-3.5" /> Flechas
                  </button>

                  {/* Selector de color de flecha/círculo */}
                  <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0F1D30] border border-[#233F65]">
                    {COLOR_SWATCHES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setDrawColor(s.id)}
                        title={`Color ${s.label} (también con clic derecho)`}
                        className={`w-4 h-4 rounded-full ${s.bg} cursor-pointer transition ${
                          drawColor === s.id ? 'ring-2 ring-white scale-110' : 'opacity-65 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Acciones del tablero */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canModifyBoard}
                    onClick={() => pushUpdate({ arrows: [], circles: [] })}
                    title="Limpiar todas las flechas y círculos"
                    className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] disabled:opacity-40 cursor-pointer"
                  >
                    <Eraser className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!canModifyBoard || !room?.moveHistory.length}
                    onClick={handleUndo}
                    title="Deshacer última jugada"
                    className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] disabled:opacity-40 cursor-pointer"
                  >
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = localOrientation === 'w' ? 'b' : 'w';
                      setLocalOrientation(next);
                      if (isTeacher) pushUpdate({ orientation: next });
                    }}
                    title="Girar tablero"
                    className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] cursor-pointer"
                  >
                    <FlipVertical className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!canModifyBoard}
                    onClick={handleReset}
                    title="Posición inicial"
                    className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-[#C4CBD4] disabled:opacity-40 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLibraryOpen(true)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#C5A46D]/20 border border-[#C5A46D]/70 hover:bg-[#C5A46D] hover:text-[#0F1D30] text-[#C5A46D] font-bold inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <Database className="w-3.5 h-3.5" /> PGN / PDF
                  </button>
                  {isTeacher && (
                    <>
                      <button
                        type="button"
                        onClick={() => setShowFenBox((s) => !s)}
                        title="Cargar posición FEN"
                        className="px-2 py-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-[#C5A46D] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <FileCode className="w-3.5 h-3.5" /> FEN
                      </button>
                      <button
                        type="button"
                        onClick={() => pushUpdate({ allowStudentsMove: !room?.allowStudentsMove })}
                        className={`px-2.5 py-1.5 rounded-lg border font-bold inline-flex items-center gap-1 cursor-pointer ${
                          room?.allowStudentsMove
                            ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
                            : 'bg-amber-950/60 border-amber-700/60 text-amber-300'
                        }`}
                      >
                        {room?.allowStudentsMove ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" /> Alumnos mueven
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Solo maestro
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Cargar FEN */}
              {showFenBox && isTeacher && (
                <form onSubmit={handleLoadFen} className="flex gap-2">
                  <input
                    type="text"
                    value={fenInput}
                    onChange={(e) => setFenInput(e.target.value)}
                    placeholder="Pega una posición FEN (ej. r1bqkb1r/pppp1ppp/...)"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0F1D30] border border-[#C5A46D]/60 text-xs font-mono text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-dorado px-4 py-2 text-xs font-extrabold cursor-pointer"
                  >
                    Cargar
                  </button>
                </form>
              )}

              {/* Visor de PDF sincronizado en tiempo real */}
              {room?.activePdf && (
                <div className="rounded-2xl bg-[#172B46] border-2 border-[#C5A46D] overflow-hidden shadow-2xl">
                  <div className="px-4 py-2.5 bg-[#0F1D30] border-b border-[#233F65] flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#C5A46D] inline-flex items-center gap-1.5 truncate">
                      <FileText className="w-4 h-4 shrink-0" /> PDF en vivo: {room.activePdf.title}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={room.activePdf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-[#172B46] text-[#C4CBD4] hover:text-white inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Abrir
                      </a>
                      {isTeacher && (
                        <button
                          type="button"
                          onClick={() => pushUpdate({ activePdf: null })}
                          className="p-1 rounded-lg bg-red-950/60 text-red-300 hover:bg-red-900 cursor-pointer"
                          title="Cerrar PDF para todos"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <iframe
                    src={room.activePdf.url}
                    title={room.activePdf.title}
                    className="w-full h-[460px] bg-white border-0"
                  />
                </div>
              )}

              {/* Tablero principal */}
              <AulaChessBoard
                fen={room?.fen || START_FEN}
                orientation={localOrientation}
                canMove={canModifyBoard}
                drawMode={drawMode}
                drawColor={drawColor}
                lastMove={room?.lastMove || null}
                arrows={room?.arrows || []}
                circles={room?.circles || []}
                onMove={handleMove}
                onArrowsChange={(next) => pushUpdate({ arrows: next })}
                onCirclesChange={(next) => pushUpdate({ circles: next })}
              />

              {/* Controles de reproducción de PGN sincronizados */}
              {room && room.moveHistory.length > 0 && (
                <div className="p-3 rounded-2xl bg-[#172B46] border border-[#C5A46D]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#C5A46D] truncate max-w-[260px]">
                    {room.activePgnTitle || 'Partida en curso'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!canModifyBoard}
                      onClick={() => {
                        setAutoPlay(false);
                        jumpToPly(-1);
                      }}
                      title="Inicio de la partida"
                      className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white hover:border-[#C5A46D] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronFirst className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={!canModifyBoard}
                      onClick={() => {
                        setAutoPlay(false);
                        jumpToPly(currentPlyIdx - 1);
                      }}
                      title="Jugada anterior"
                      className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white hover:border-[#C5A46D] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={!canModifyBoard}
                      onClick={() => setAutoPlay((p) => !p)}
                      title="Auto-reproducir"
                      className={`px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 ${
                        autoPlay
                          ? 'bg-red-600 text-white'
                          : 'bg-[#C5A46D] text-[#0F1D30]'
                      }`}
                    >
                      {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      <span>{autoPlay ? 'Pausa' : 'Auto'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!canModifyBoard}
                      onClick={() => {
                        setAutoPlay(false);
                        jumpToPly(currentPlyIdx + 1);
                      }}
                      title="Siguiente jugada"
                      className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white hover:border-[#C5A46D] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={!canModifyBoard}
                      onClick={() => {
                        setAutoPlay(false);
                        jumpToPly(room.moveHistory.length - 1);
                      }}
                      title="Final de la partida"
                      className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white hover:border-[#C5A46D] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLast className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-[#9CA3AF] text-center">
                Tip: Arrastra piezas suavemente o da clic-clic. Para <strong className="text-[#C5A46D]">flechas y círculos en tiempo real</strong> usa clic derecho (<kbd className="px-1 bg-[#172B46] rounded">Shift</kbd> rojo, <kbd className="px-1 bg-[#172B46] rounded">Alt</kbd> azul) o activa el botón <strong>Flechas</strong> en celular/tablet.
              </p>

              {/* Indicaciones en tiempo real + Historial de jugadas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D]">
                      Indicaciones del Maestro
                    </h3>
                    {isTeacher && (
                      <button
                        type="button"
                        onClick={() => {
                          pushUpdate({ notes: notesDraft });
                          showNotice('Indicaciones enviadas a todos.');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#C5A46D] text-[#0F1D30] text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" /> Enviar
                      </button>
                    )}
                  </div>
                  {isTeacher ? (
                    <textarea
                      rows={3}
                      value={notesDraft}
                      onFocus={() => {
                        notesFocusedRef.current = true;
                      }}
                      onBlur={() => {
                        notesFocusedRef.current = false;
                        if (room && notesDraft !== room.notes) {
                          pushUpdate({ notes: notesDraft });
                        }
                      }}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Escribe ideas, planes, jugadas candidatas o preguntas para la clase..."
                      className="w-full p-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-xs text-white placeholder-[#9CA3AF] focus:border-[#C5A46D] outline-none resize-none"
                    />
                  ) : (
                    <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] min-h-[78px] text-xs text-[#FAF8F2] whitespace-pre-wrap leading-relaxed">
                      {room?.notes ? room.notes : <span className="text-[#9CA3AF] italic">El maestro aún no ha escrito indicaciones.</span>}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D]">
                    Jugadas de la clase (Notación Español)
                  </h3>
                  <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] h-[88px] overflow-y-auto font-mono text-xs space-y-1">
                    {movePairs.length === 0 ? (
                      <p className="text-[#9CA3AF] font-sans italic">Aún no hay jugadas en esta posición.</p>
                    ) : (
                      movePairs.map((p) => (
                        <div key={p.num} className="flex gap-2 items-center">
                          <span className="text-[#9CA3AF] w-6">{p.num}.</span>
                          <button
                            type="button"
                            disabled={!canModifyBoard}
                            onClick={() => jumpToPly(p.whiteIdx)}
                            className={`px-1.5 py-0.5 rounded font-bold w-16 text-left cursor-pointer disabled:cursor-default ${
                              currentPlyIdx === p.whiteIdx
                                ? 'bg-[#C5A46D] text-[#0F1D30]'
                                : 'text-white hover:bg-[#172B46]'
                            }`}
                          >
                            {p.white?.san}
                          </button>
                          {p.black && (
                            <button
                              type="button"
                              disabled={!canModifyBoard}
                              onClick={() => jumpToPly(p.blackIdx)}
                              className={`px-1.5 py-0.5 rounded font-bold w-16 text-left cursor-pointer disabled:cursor-default ${
                                currentPlyIdx === p.blackIdx
                                  ? 'bg-[#C5A46D] text-[#0F1D30]'
                                  : 'text-[#C5A46D] hover:bg-[#172B46]'
                              }`}
                            >
                              {p.black.san}
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIDEOLLAMADA JITSI MEET */}
          {layout !== 'board' && (
            <div className={layout === 'split' ? 'xl:col-span-5' : 'max-w-5xl mx-auto w-full'}>
              <JitsiMeetPanel
                roomCode={roomCode}
                displayName={userName}
                server={room?.jitsiServer || 'meet.ffmuc.net'}
                isTeacher={isTeacher}
                onServerChange={(srv) => pushUpdate({ jitsiServer: srv })}
                heightClass={layout === 'video' ? 'h-[650px]' : 'h-[500px] xl:h-[640px]'}
              />
            </div>
          )}
        </div>
        )}
      </div>

      {/* Modal de Biblioteca PGN / Bases de Partidas / PDFs en la nube */}
      <AulaLibraryDrawer
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        isTeacher={isTeacher}
        onLoadPgnGame={handleLoadPgnGame}
        onShowPdf={(pdf) => {
          pushUpdate({ activePdf: pdf });
          showNotice(`Mostrando PDF a toda la clase: ${pdf.title}`);
        }}
      />
    </div>
  );
}
