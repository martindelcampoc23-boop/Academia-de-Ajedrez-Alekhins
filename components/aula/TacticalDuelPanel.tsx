'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  Swords,
  Trophy,
  Crown,
  Medal,
  Timer,
  Play,
  ArrowRight,
  Flag,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Volume2,
  VolumeX,
  Users,
  Sparkles,
  Flame,
  Zap,
} from 'lucide-react';
import { InteractiveChessBoard } from '@/components/training/InteractiveChessBoard';
import { CHESS_PUZZLES, type PuzzleTheme } from '@/lib/puzzlesData';

interface DuelPlayerRoundResult {
  solved: boolean;
  attempts: number;
  points: number;
  elapsedMs: number;
  rank?: number;
}

interface DuelParticipant {
  userId: string;
  name: string;
  role: string;
  score: number;
  solvedCount: number;
  wrongAttempts: number;
  bestTimeMs: number | null;
  rounds: Record<number, DuelPlayerRoundResult>;
  lastSeenAt: string;
}

interface DuelState {
  code: string;
  status: 'idle' | 'playing' | 'between_rounds' | 'finished';
  totalRounds: number;
  roundSeconds: number;
  difficulty: 'all' | 'init' | 'amateur' | 'pro';
  theme: 'Todos' | PuzzleTheme;
  puzzleIds: string[];
  currentRound: number;
  roundStartedAt: string | null;
  participants: Record<string, DuelParticipant>;
  version: number;
  updatedAt: string;
}

const THEMES: ('Todos' | PuzzleTheme)[] = [
  'Todos',
  'Mate',
  'Última fila',
  'Ataque doble',
  'Clavada',
  'Descubierto',
  'Desviación',
  'Sacrificio',
  'Finales',
];

function playDuelSound(kind: 'correct' | 'wrong' | 'tick' | 'start' | 'congrats', muted: boolean, winnerName?: string) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const note = (freq: number, start: number, dur: number, type: OscillatorType = 'triangle', vol = 0.12) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(vol, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur);
    };

    if (kind === 'correct') {
      note(523.25, 0, 0.14, 'sine', 0.14);
      note(659.25, 0.08, 0.16, 'sine', 0.14);
      note(783.99, 0.16, 0.25, 'triangle', 0.14);
    } else if (kind === 'wrong') {
      note(210, 0, 0.14, 'sawtooth', 0.09);
      note(165, 0.1, 0.2, 'sawtooth', 0.09);
    } else if (kind === 'start') {
      note(440, 0, 0.12, 'triangle', 0.12);
      note(554.37, 0.12, 0.12, 'triangle', 0.12);
      note(659.25, 0.24, 0.28, 'triangle', 0.14);
    } else if (kind === 'tick') {
      note(880, 0, 0.05, 'sine', 0.05);
    } else if (kind === 'congrats') {
      // Fanfarria triunfal estilo podio de torneo
      note(523.25, 0.0, 0.16, 'triangle', 0.16); // C5
      note(523.25, 0.18, 0.12, 'triangle', 0.16); // C5
      note(523.25, 0.32, 0.14, 'triangle', 0.16); // C5
      note(659.25, 0.48, 0.32, 'triangle', 0.18); // E5
      note(587.33, 0.82, 0.18, 'triangle', 0.16); // D5
      note(659.25, 1.02, 0.2, 'triangle', 0.17); // E5
      note(783.99, 1.24, 0.65, 'triangle', 0.2); // G5
      note(1046.5, 1.24, 0.7, 'sine', 0.14); // C6 harmony

      // Voz "Congratulations!" al ganador
      if ('speechSynthesis' in window) {
        setTimeout(() => {
          try {
            window.speechSynthesis.cancel();
            const phrase = winnerName
              ? `Congratulations, ${winnerName}!`
              : 'Congratulations to the winner!';
            const utter = new SpeechSynthesisUtterance(phrase);
            utter.lang = 'en-US';
            utter.rate = 0.96;
            utter.pitch = 1.1;
            window.speechSynthesis.speak(utter);
          } catch {}
        }, 650);
      }
    }
  } catch {}
}

interface TacticalDuelPanelProps {
  roomCode: string;
  userName: string;
  isTeacher: boolean;
}

export function TacticalDuelPanel({ roomCode, userName, isTeacher }: TacticalDuelPanelProps) {
  const [duel, setDuel] = useState<DuelState | null>(null);
  const [muted, setMuted] = useState(false);

  // Configuración del duelo (solo maestro)
  const [cfgRounds, setCfgRounds] = useState(5);
  const [cfgSeconds, setCfgSeconds] = useState(45);
  const [cfgDifficulty, setCfgDifficulty] = useState<'all' | 'init' | 'amateur' | 'pro'>('all');
  const [cfgTheme, setCfgTheme] = useState<'Todos' | PuzzleTheme>('Todos');

  // Estado local del tablero en la ronda actual
  const [boardFen, setBoardFen] = useState('start');
  const [moveStep, setMoveStep] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [roundSolvedLocal, setRoundSolvedLocal] = useState(false);
  const [lastRoundEarned, setLastRoundEarned] = useState<number | null>(null);
  const [remainingSec, setRemainingSec] = useState(45);
  const [actionBusy, setActionBusy] = useState(false);

  const versionRef = useRef(0);
  const loadedRoundKeyRef = useRef<string>('');
  const congratsPlayedRef = useRef<string>('');
  const joinedRef = useRef<string>('');

  const fetchDuel = useCallback(
    async (isPoll = false) => {
      try {
        const sinceQuery = isPoll && versionRef.current > 0 ? `&since=${versionRef.current}` : '';
        const res = await fetch(`/api/aula-virtual/duel?code=${encodeURIComponent(roomCode)}${sinceQuery}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data.unchanged) return;
        if (data.state) {
          versionRef.current = data.state.version;
          setDuel(data.state);
        }
      } catch {}
    },
    [roomCode]
  );

  const sendAction = useCallback(
    async (payload: Record<string, any>) => {
      setActionBusy(true);
      try {
        const res = await fetch('/api/aula-virtual/duel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: roomCode, ...payload }),
        });
        const data = await res.json();
        if (data.state) {
          versionRef.current = data.state.version;
          setDuel(data.state);
        }
        return data.state as DuelState | undefined;
      } finally {
        setActionBusy(false);
      }
    },
    [roomCode]
  );

  // Al entrar a la sala, registrarse en el lobby del duelo
  useEffect(() => {
    versionRef.current = 0;
    loadedRoundKeyRef.current = '';
    fetchDuel(false);
    if (joinedRef.current !== roomCode) {
      joinedRef.current = roomCode;
      fetch('/api/aula-virtual/duel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: roomCode, action: 'join' }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.state) {
            versionRef.current = d.state.version;
            setDuel(d.state);
          }
        })
        .catch(() => {});
    }

    const interval = setInterval(() => fetchDuel(true), 1000);
    return () => clearInterval(interval);
  }, [roomCode, fetchDuel]);

  const activePuzzle = useMemo(() => {
    if (!duel || duel.puzzleIds.length === 0) return null;
    const pid = duel.puzzleIds[duel.currentRound];
    return CHESS_PUZZLES.find((p) => p.id === pid) || null;
  }, [duel]);

  // Cargar tablero cuando inicia una nueva ronda
  useEffect(() => {
    if (!duel || duel.status !== 'playing' || !activePuzzle) return;
    const key = `${duel.version > 0 ? duel.puzzleIds.join(',') : ''}-r${duel.currentRound}-${duel.roundStartedAt}`;
    if (loadedRoundKeyRef.current === key) return;
    loadedRoundKeyRef.current = key;

    setBoardFen(activePuzzle.fen);
    setMoveStep(0);
    setLastMove(
      activePuzzle.setupFrom && activePuzzle.setupTo
        ? { from: activePuzzle.setupFrom, to: activePuzzle.setupTo }
        : null
    );
    setFeedback(null);
    setRoundSolvedLocal(false);
    setLastRoundEarned(null);
    playDuelSound('start', muted);
  }, [duel, activePuzzle, muted]);

  // Reloj regresivo sincronizado desde `roundStartedAt`
  useEffect(() => {
    if (!duel || duel.status !== 'playing' || !duel.roundStartedAt) return;
    const updateClock = () => {
      const elapsedSec = (Date.now() - new Date(duel.roundStartedAt!).getTime()) / 1000;
      const left = Math.max(0, Math.ceil(duel.roundSeconds - elapsedSec));
      setRemainingSec(left);
    };
    updateClock();
    const t = setInterval(updateClock, 250);
    return () => clearInterval(t);
  }, [duel]);

  // Clasificación Top 10 ordenada por puntos y mejor tiempo
  const top10 = useMemo(() => {
    if (!duel) return [];
    return Object.values(duel.participants)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.solvedCount !== a.solvedCount) return b.solvedCount - a.solvedCount;
        return (a.bestTimeMs ?? 999999) - (b.bestTimeMs ?? 999999);
      })
      .slice(0, 10);
  }, [duel]);

  // Sonido de Congratulations al llegar al podio final
  useEffect(() => {
    if (!duel || duel.status !== 'finished') return;
    const key = `${duel.code}-${duel.puzzleIds.join(',')}-${duel.updatedAt.slice(0, 16)}`;
    if (congratsPlayedRef.current === key) return;
    congratsPlayedRef.current = key;
    playDuelSound('congrats', muted, top10[0]?.name);
  }, [duel, muted, top10]);

  const handleMove = async (uci: string) => {
    if (!duel || duel.status !== 'playing' || !activePuzzle || roundSolvedLocal || remainingSec === 0) return;

    const expected = activePuzzle.moves[moveStep];
    if (!expected) return;

    let isRight = uci === expected || uci.slice(0, 4) === expected.slice(0, 4);
    if (!isRight && moveStep === activePuzzle.moves.length - 1) {
      try {
        const t = new Chess(boardFen);
        t.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
        if (t.isCheckmate()) isRight = true;
      } catch {}
    }

    const elapsedMs = duel.roundStartedAt
      ? Math.max(0, Date.now() - new Date(duel.roundStartedAt).getTime())
      : 0;

    if (isRight) {
      const c = new Chess(boardFen);
      const res = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
      if (!res) return;
      setBoardFen(c.fen());
      setLastMove({ from: res.from, to: res.to });

      const nextStep = moveStep + 1;
      if (nextStep < activePuzzle.moves.length) {
        // Respuesta del rival
        setMoveStep(nextStep);
        setTimeout(() => {
          const opp = activePuzzle.moves[nextStep];
          const c2 = new Chess(c.fen());
          const r2 = c2.move({ from: opp.slice(0, 2), to: opp.slice(2, 4), promotion: opp[4] || 'q' });
          if (r2) {
            setBoardFen(c2.fen());
            setLastMove({ from: r2.from, to: r2.to });
            setMoveStep(nextStep + 1);
          }
        }, 280);
      } else {
        // ¡Ronda resuelta!
        setRoundSolvedLocal(true);
        setFeedback('correct');
        playDuelSound('correct', muted);
        const updated = await sendAction({
          action: 'submit',
          roundIndex: duel.currentRound,
          solved: true,
          elapsedMs,
        });
        const me = updated
          ? Object.values(updated.participants).find((p) => p.name === userName)
          : undefined;
        const myRound = me?.rounds[duel.currentRound];
        if (myRound) setLastRoundEarned(myRound.points);
      }
    } else {
      // Fallo
      setFeedback('wrong');
      playDuelSound('wrong', muted);
      sendAction({
        action: 'submit',
        roundIndex: duel.currentRound,
        solved: false,
        elapsedMs,
      });
      setTimeout(() => setFeedback(null), 550);
    }
  };

  const puzzleOrientation = useMemo(() => {
    if (!activePuzzle) return 'w' as const;
    try {
      return new Chess(activePuzzle.fen).turn() === 'b' ? 'b' : 'w';
    } catch {
      return 'w' as const;
    }
  }, [activePuzzle]);

  const progressPct = duel ? Math.min(100, Math.round((remainingSec / Math.max(1, duel.roundSeconds)) * 100)) : 0;

  // ─── VISTA PODIO FINAL ───────────────────────────────────────────────────
  if (duel?.status === 'finished') {
    const first = top10[0];
    const second = top10[1];
    const third = top10[2];

    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1729] via-[#132642] to-[#0F1D30] border-2 border-[#C5A46D] p-6 sm:p-10 shadow-2xl space-y-8">
        {/* Confeti dorado estilizado */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-80">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="absolute block w-2.5 h-2.5 rounded-sm animate-bounce"
              style={{
                left: `${(i * 4.3) % 98}%`,
                top: `${(i * 11) % 30}%`,
                backgroundColor: i % 3 === 0 ? '#C5A46D' : i % 3 === 1 ? '#FAF8F2' : '#F59E0B',
                animationDuration: `${1.8 + (i % 4) * 0.4}s`,
                animationDelay: `${(i % 5) * 0.15}s`,
              }}
            />
          ))}
        </div>

        <div className="relative text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C5A46D]/15 border border-[#C5A46D] text-[#C5A46D] text-xs font-black uppercase tracking-widest">
            <Trophy className="w-4 h-4" /> Podio Final • Duelo Táctico
          </div>
          <h2 className="font-serif-editorial text-3xl sm:text-5xl font-bold text-white">
            ¡Congratulations{first ? `, ${first.name}` : ''}!
          </h2>
          <p className="text-xs sm:text-sm text-[#C4CBD4]">
            Resultados finales tras {duel.totalRounds} rondas de ejercicios reales de Lichess.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => playDuelSound('congrats', false, first?.name)}
              className="px-4 py-2 rounded-xl bg-[#0F1D30] border border-[#C5A46D] text-[#C5A46D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#172B46]"
            >
              <Volume2 className="w-4 h-4" /> Reproducir Congratulations
            </button>
            {isTeacher && (
              <button
                type="button"
                onClick={() => sendAction({ action: 'reset' })}
                className="btn-dorado text-xs font-extrabold px-5 py-2 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Nuevo Duelo Táctico
              </button>
            )}
          </div>
        </div>

        {/* Podio visual 2° - 1° - 3° */}
        <div className="relative grid grid-cols-3 gap-3 sm:gap-5 max-w-2xl mx-auto items-end pt-4">
          {/* 2° Lugar (Plata) */}
          <div className="text-center space-y-2">
            {second ? (
              <>
                <div className="w-12 h-12 mx-auto rounded-full bg-slate-300/20 border-2 border-slate-300 flex items-center justify-center text-slate-200 font-black text-lg">
                  {second.name[0]?.toUpperCase()}
                </div>
                <p className="text-xs sm:text-sm font-bold text-white truncate">{second.name}</p>
                <p className="text-xs font-mono font-extrabold text-slate-300">{second.score} pts</p>
                <div className="h-24 sm:h-28 rounded-t-2xl bg-gradient-to-t from-slate-700/70 to-slate-400/40 border-t-4 border-slate-300 flex flex-col items-center justify-center">
                  <Medal className="w-6 h-6 text-slate-200" />
                  <span className="font-serif-editorial text-2xl font-black text-white">2°</span>
                </div>
              </>
            ) : (
              <div className="h-24 rounded-t-2xl bg-[#172B46]/50 border-t-2 border-[#233F65] flex items-center justify-center text-xs text-[#9CA3AF]">
                2°
              </div>
            )}
          </div>

          {/* 1° Lugar (Oro) */}
          <div className="text-center space-y-2">
            {first ? (
              <>
                <Crown className="w-8 h-8 text-[#C5A46D] mx-auto animate-bounce" />
                <div className="w-16 h-16 mx-auto rounded-full bg-[#C5A46D]/25 border-2 border-[#C5A46D] flex items-center justify-center text-[#C5A46D] font-black text-2xl shadow-lg shadow-[#C5A46D]/30">
                  {first.name[0]?.toUpperCase()}
                </div>
                <p className="text-sm sm:text-base font-extrabold text-white truncate">{first.name}</p>
                <p className="text-sm font-mono font-black text-[#C5A46D]">{first.score} pts</p>
                <div className="h-32 sm:h-40 rounded-t-2xl bg-gradient-to-t from-[#7A5C29]/80 to-[#C5A46D]/50 border-t-4 border-[#FDE68A] flex flex-col items-center justify-center shadow-2xl">
                  <Trophy className="w-8 h-8 text-[#FDE68A]" />
                  <span className="font-serif-editorial text-3xl font-black text-white">1°</span>
                </div>
              </>
            ) : (
              <div className="h-32 rounded-t-2xl bg-[#172B46]/50 border-t-2 border-[#C5A46D]/40 flex items-center justify-center text-xs text-[#9CA3AF]">
                Sin ganador
              </div>
            )}
          </div>

          {/* 3° Lugar (Bronce) */}
          <div className="text-center space-y-2">
            {third ? (
              <>
                <div className="w-12 h-12 mx-auto rounded-full bg-amber-700/25 border-2 border-amber-600 flex items-center justify-center text-amber-300 font-black text-lg">
                  {third.name[0]?.toUpperCase()}
                </div>
                <p className="text-xs sm:text-sm font-bold text-white truncate">{third.name}</p>
                <p className="text-xs font-mono font-extrabold text-amber-400">{third.score} pts</p>
                <div className="h-20 sm:h-24 rounded-t-2xl bg-gradient-to-t from-amber-950/80 to-amber-700/40 border-t-4 border-amber-500 flex flex-col items-center justify-center">
                  <Medal className="w-6 h-6 text-amber-400" />
                  <span className="font-serif-editorial text-2xl font-black text-white">3°</span>
                </div>
              </>
            ) : (
              <div className="h-20 rounded-t-2xl bg-[#172B46]/50 border-t-2 border-[#233F65] flex items-center justify-center text-xs text-[#9CA3AF]">
                3°
              </div>
            )}
          </div>
        </div>

        {/* Clasificación completa Top 10 */}
        <div className="relative max-w-2xl mx-auto rounded-2xl bg-[#0F1D30]/90 border border-[#233F65] p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5 pb-1">
            <Sparkles className="w-3.5 h-3.5" /> Clasificación Final (Top 10)
          </h3>
          {top10.map((p, i) => (
            <div
              key={p.userId}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs ${
                i === 0
                  ? 'bg-[#C5A46D]/20 border border-[#C5A46D]/60'
                  : i < 3
                  ? 'bg-[#172B46] border border-[#233F65]'
                  : 'bg-[#172B46]/40'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 h-6 rounded-full bg-[#0F1D30] border border-[#C5A46D]/60 text-[#C5A46D] font-bold flex items-center justify-center text-[11px] shrink-0">
                  {i + 1}
                </span>
                <span className="font-bold text-white truncate">{p.name}</span>
                <span className="text-[10px] text-[#9CA3AF] hidden sm:inline">
                  {p.solvedCount}/{duel.totalRounds} aciertos
                  {p.bestTimeMs ? ` · mejor ${(p.bestTimeMs / 1000).toFixed(1)}s` : ''}
                </span>
              </div>
              <strong className="font-mono font-extrabold text-[#C5A46D] shrink-0">{p.score} pts</strong>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─── VISTA LOBBY / CONFIGURACIÓN ─────────────────────────────────────────
  if (!duel || duel.status === 'idle') {
    const waitingPlayers = Object.values(duel?.participants || {});
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-[#172B46] via-[#13253E] to-[#0F1D30] border-2 border-[#C5A46D]/60 p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A46D]/15 border border-[#C5A46D] text-[#C5A46D] text-[11px] font-black uppercase tracking-widest">
              <Swords className="w-3.5 h-3.5" /> Arena Competitiva en Vivo
            </span>
            <button
              type="button"
              onClick={() => setMuted(!muted)}
              className="p-2 rounded-xl bg-[#0F1D30] border border-[#233F65] text-[#C5A46D] cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white">
              Duelo Táctico por Rondas
            </h2>
            <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed">
              Todos los alumnos reciben el <strong>mismo ejercicio real de Lichess</strong> al mismo tiempo. Quien resuelva{' '}
              <strong className="text-[#C5A46D]">correcto y más rápido</strong> suma más puntos (hasta +500 por velocidad y
              +150 extra al 1° de la ronda). Al terminar, se corona el <strong>Podio Top 3</strong> con fanfarria.
            </p>
          </div>

          {isTeacher ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-[#C5A46D] mb-1">Rondas</label>
                  <select
                    value={cfgRounds}
                    onChange={(e) => setCfgRounds(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                  >
                    <option value={3}>3 rondas</option>
                    <option value={5}>5 rondas</option>
                    <option value={7}>7 rondas</option>
                    <option value={10}>10 rondas</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#C5A46D] mb-1">Tiempo/ronda</label>
                  <select
                    value={cfgSeconds}
                    onChange={(e) => setCfgSeconds(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                  >
                    <option value={30}>30 seg</option>
                    <option value={45}>45 seg</option>
                    <option value={60}>60 seg</option>
                    <option value={90}>90 seg</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#C5A46D] mb-1">Dificultad</label>
                  <select
                    value={cfgDifficulty}
                    onChange={(e) => setCfgDifficulty(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                  >
                    <option value="all">Todas</option>
                    <option value="init">Iniciación (&lt;1100)</option>
                    <option value="amateur">Amateur (1100–1699)</option>
                    <option value="pro">Pro (1700+)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#C5A46D] mb-1">Tema</label>
                  <select
                    value={cfgTheme}
                    onChange={(e) => setCfgTheme(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white outline-none"
                  >
                    {THEMES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={actionBusy}
                onClick={() =>
                  sendAction({
                    action: 'start',
                    totalRounds: cfgRounds,
                    roundSeconds: cfgSeconds,
                    difficulty: cfgDifficulty,
                    theme: cfgTheme,
                  })
                }
                className="btn-dorado w-full py-4 text-sm uppercase font-extrabold flex items-center justify-center gap-2 shadow-xl cursor-pointer disabled:opacity-60"
              >
                <Play className="w-4 h-4 fill-current" /> Iniciar Duelo Táctico ({cfgRounds} rondas)
              </button>
            </div>
          ) : (
            <div className="p-5 rounded-2xl bg-[#0F1D30] border border-[#C5A46D]/40 flex items-center gap-3 text-xs text-[#FAF8F2]">
              <Flame className="w-6 h-6 text-[#C5A46D] shrink-0 animate-pulse" />
              <div>
                <strong className="block text-sm text-white">Ya estás dentro de la sala</strong>
                <span className="text-[#9CA3AF]">
                  Esperando a que el maestro inicie la primera ronda del duelo táctico...
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Participantes listos */}
        <div className="lg:col-span-5 rounded-3xl bg-[#172B46] border border-[#233F65] p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-editorial text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#C5A46D]" /> Jugadores en Sala ({waitingPlayers.length})
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-700/50">
              En vivo
            </span>
          </div>

          {waitingPlayers.length === 0 ? (
            <p className="text-xs text-[#9CA3AF]">Cargando participantes...</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {waitingPlayers.map((p) => (
                <div
                  key={p.userId}
                  className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#172B46] border border-[#C5A46D] flex items-center justify-center text-[#C5A46D] font-black">
                      {p.name[0]?.toUpperCase()}
                    </div>
                    <span className="font-bold text-white">{p.name}</span>
                  </div>
                  <span className="text-[10px] text-emerald-300 font-semibold">Listo ✓</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── VISTA RONDA EN VIVO / ENTRE RONDAS ──────────────────────────────────
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Tablero y barra de tiempo */}
      <div className="lg:col-span-7 space-y-3">
        <div className="p-4 rounded-2xl bg-[#172B46] border border-[#C5A46D]/60 space-y-2.5 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-black uppercase tracking-wider text-[#C5A46D]">
              <Swords className="w-4 h-4" /> Ronda {duel.currentRound + 1} de {duel.totalRounds}
              {activePuzzle && (
                <span className="ml-1 px-2 py-0.5 rounded-full bg-[#0F1D30] border border-[#233F65] text-[10px] font-mono text-[#FAF8F2]">
                  {activePuzzle.rating} Elo
                </span>
              )}
            </span>

            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 font-mono text-base font-extrabold px-2.5 py-0.5 rounded-lg bg-[#0F1D30] border ${
                  remainingSec <= 10 ? 'border-red-500 text-red-400 animate-pulse' : 'border-[#233F65] text-[#C5A46D]'
                }`}
              >
                <Timer className="w-4 h-4" /> {remainingSec}s
              </span>
              <button
                type="button"
                onClick={() => setMuted(!muted)}
                className="p-1.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C5A46D] cursor-pointer"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="h-2 rounded-full bg-[#0F1D30] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                remainingSec <= 10 ? 'bg-red-500' : 'bg-gradient-to-r from-[#C5A46D] to-[#FDE68A]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#C4CBD4]">
            <span>
              <strong className="text-white">
                {puzzleOrientation === 'w' ? '⚪ Juegan Blancas' : '⚫ Juegan Negras'}
              </strong>
              {activePuzzle?.setupSan ? ` — Tras ${activePuzzle.setupSan}` : ''}
            </span>
            {roundSolvedLocal && (
              <span className="font-extrabold text-emerald-400 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> ¡Resuelto!{' '}
                {lastRoundEarned ? `+${lastRoundEarned} pts` : ''}
              </span>
            )}
          </div>
        </div>

        {duel.status === 'between_rounds' && activePuzzle && (
          <div className="p-4 rounded-2xl bg-[#0F1D30] border-2 border-[#C5A46D] text-xs space-y-1">
            <strong className="text-[#C5A46D] uppercase tracking-wider text-[11px] block">
              Solución de la Ronda {duel.currentRound + 1}
            </strong>
            <p className="text-white font-semibold">{activePuzzle.explanation}</p>
          </div>
        )}

        <InteractiveChessBoard
          fen={boardFen}
          orientation={puzzleOrientation}
          interactive={duel.status === 'playing' && !roundSolvedLocal && remainingSec > 0}
          onMove={handleMove}
          lastMove={lastMove}
          feedback={feedback}
        />

        {/* Controles del maestro */}
        {isTeacher && (
          <div className="p-3 rounded-2xl bg-[#172B46] border border-[#233F65] flex flex-wrap gap-2 justify-center">
            {duel.status === 'playing' && (
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => sendAction({ action: 'show_round_results' })}
                className="px-4 py-2 rounded-xl bg-[#0F1D30] border border-[#C5A46D]/60 text-[#C5A46D] text-xs font-bold cursor-pointer"
              >
                Revelar solución
              </button>
            )}
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => sendAction({ action: 'next_round' })}
              className="btn-dorado px-5 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {duel.currentRound + 1 >= duel.totalRounds ? (
                <>
                  <Trophy className="w-4 h-4" /> Ver Podio Final
                </>
              ) : (
                <>
                  Siguiente Ronda <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => sendAction({ action: 'finish' })}
              className="px-4 py-2 rounded-xl bg-red-950/50 border border-red-700/60 text-red-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" /> Finalizar y Podio
            </button>
          </div>
        )}
      </div>

      {/* Clasificación en vivo Top 10 */}
      <div className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-[#172B46] to-[#0F1D30] border-2 border-[#C5A46D]/50 p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
          <h3 className="font-serif-editorial text-xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#C5A46D]" /> Clasificación Top 10
          </h3>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-700/50 flex items-center gap-1">
            <Zap className="w-3 h-3" /> En vivo
          </span>
        </div>

        <div className="space-y-2">
          {top10.length === 0 ? (
            <p className="text-xs text-[#9CA3AF] py-6 text-center">Esperando las primeras jugadas...</p>
          ) : (
            top10.map((p, i) => {
              const rd = p.rounds[duel.currentRound];
              const isLeader = i === 0;
              return (
                <div
                  key={p.userId}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs transition ${
                    isLeader
                      ? 'bg-[#C5A46D]/20 border-[#C5A46D] shadow-lg'
                      : i === 1
                      ? 'bg-slate-400/10 border-slate-400/40'
                      : i === 2
                      ? 'bg-amber-700/15 border-amber-600/40'
                      : 'bg-[#0F1D30] border-[#233F65]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                        i === 0
                          ? 'bg-[#C5A46D] text-[#0F1D30]'
                          : i === 1
                          ? 'bg-slate-300 text-[#0F1D30]'
                          : i === 2
                          ? 'bg-amber-600 text-white'
                          : 'bg-[#172B46] text-[#C5A46D] border border-[#233F65]'
                      }`}
                    >
                      {i === 0 ? <Crown className="w-4 h-4" /> : i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">{p.name}</p>
                      <p className="text-[10px] text-[#9CA3AF] flex items-center gap-1">
                        {rd?.solved ? (
                          <span className="text-emerald-400 font-semibold inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" /> {(rd.elapsedMs / 1000).toFixed(1)}s (+{rd.points})
                          </span>
                        ) : rd && rd.attempts > 0 ? (
                          <span className="text-red-300 inline-flex items-center gap-0.5">
                            <XCircle className="w-3 h-3" /> {rd.attempts} intento(s)
                          </span>
                        ) : (
                          <span>⏳ Calculando...</span>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <strong className="font-mono text-sm font-black text-[#C5A46D] block">{p.score}</strong>
                    <span className="text-[10px] text-[#9CA3AF]">{p.solvedCount} ok</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
