'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Chess } from 'chess.js';
import Link from 'next/link';
import {
  Zap,
  Flame,
  Target,
  Compass,
  Trophy,
  History,
  Volume2,
  VolumeX,
  RotateCcw,
  Lightbulb,
  Eye,
  Heart,
  Timer,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Sparkles,
  Play,
  FlipVertical,
} from 'lucide-react';
import { InteractiveChessBoard } from '@/components/training/InteractiveChessBoard';
import { CHESS_PUZZLES, type ChessPuzzle, type PuzzleTheme } from '@/lib/puzzlesData';

type Mode = 'storm' | 'rush' | 'theme' | 'coordinates' | 'history';
type RunState = 'idle' | 'playing' | 'finished';

interface RunRecord {
  id: string;
  mode: 'storm' | 'rush' | 'theme' | 'coordinates';
  score: number;
  solved: number;
  attempts: number;
  bestStreak: number;
  durationSec: number;
  failedIds: string[];
  timestamp: string;
}

interface LeaderboardRow {
  name: string;
  role: string;
  score: number;
  bestStreak: number;
  timestamp: string;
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

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'];

const LOCAL_STORAGE_KEY = 'alekhins_training_history_v1';

function playTone(type: 'move' | 'success' | 'error' | 'bonus', muted: boolean) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (type === 'bonus') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.28);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.setValueAtTime(140, now + 0.09);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  } catch {
    // ignore audio errors
  }
}

export default function ModoEntrenamientoPage() {
  const [mode, setMode] = useState<Mode>('storm');
  const [muted, setMuted] = useState(false);

  // Run state (Storm / Rush / Theme)
  const [runState, setRunState] = useState<RunState>('idle');
  const [queue, setQueue] = useState<ChessPuzzle[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [currentFen, setCurrentFen] = useState('start');
  const [moveStep, setMoveStep] = useState(0);
  const [orientation, setOrientation] = useState<'w' | 'b'>('w');
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [hintSq, setHintSq] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Metrics
  const [score, setScore] = useState(0);
  const [solved, setSolved] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(180);
  const [bonusToast, setBonusToast] = useState<string | null>(null);
  const [failedIds, setFailedIds] = useState<string[]>([]);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const runStartRef = useRef<number>(Date.now());
  const failedThisPuzzleRef = useRef<boolean>(false);

  // Theme mode filters
  const [themeFilter, setThemeFilter] = useState<'Todos' | PuzzleTheme>('Todos');
  const [levelFilter, setLevelFilter] = useState<'all' | 'init' | 'amateur' | 'pro'>('all');

  // Coordinates drill
  const [coordState, setCoordState] = useState<RunState>('idle');
  const [coordTime, setCoordTime] = useState(60);
  const [coordTarget, setCoordTarget] = useState('e4');
  const [coordScore, setCoordScore] = useState(0);
  const [coordAttempts, setCoordAttempts] = useState(0);
  const [coordOrientation, setCoordOrientation] = useState<'w' | 'b'>('w');
  const [coordHighlight, setCoordHighlight] = useState<string[]>([]);

  // History & Leaderboard
  const [history, setHistory] = useState<RunRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [authenticated, setAuthenticated] = useState(false);

  // Review modal for failed puzzles
  const [reviewIds, setReviewIds] = useState<string[] | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewStep, setReviewStep] = useState(0);

  const loadHistory = useCallback(async () => {
    let localRuns: RunRecord[] = [];
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) localRuns = JSON.parse(raw);
    } catch {}

    try {
      const res = await fetch('/api/training/history');
      if (res.ok) {
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        const serverRuns: RunRecord[] = Array.isArray(data.history) ? data.history : [];
        if (serverRuns.length > 0) {
          setHistory(serverRuns);
          return;
        }
      }
    } catch {}

    setHistory(localRuns);
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const saveRun = useCallback(
    async (record: Omit<RunRecord, 'id' | 'timestamp'>) => {
      const entry: RunRecord = {
        ...record,
        id: `local_${Date.now()}`,
        timestamp: new Date().toISOString(),
      };

      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 40);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });

      try {
        await fetch('/api/training/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        });
        loadHistory();
      } catch {}
    },
    [loadHistory]
  );

  const loadPuzzleIntoBoard = useCallback((puzzle: ChessPuzzle) => {
    const c = new Chess(puzzle.fen);
    setCurrentFen(c.fen());
    setOrientation(c.turn() === 'b' ? 'b' : 'w');
    setMoveStep(0);
    setLastMove(
      puzzle.setupFrom && puzzle.setupTo
        ? { from: puzzle.setupFrom, to: puzzle.setupTo }
        : null
    );
    setFeedback(null);
    setHintSq(null);
    setShowExplanation(false);
    failedThisPuzzleRef.current = false;
  }, []);

  const buildQueue = (targetMode: 'storm' | 'rush' | 'theme') => {
    if (targetMode === 'theme') {
      const filtered = CHESS_PUZZLES.filter((p) => {
        if (themeFilter !== 'Todos' && !p.themes.includes(themeFilter)) return false;
        if (levelFilter === 'init' && p.rating >= 1150) return false;
        if (levelFilter === 'amateur' && (p.rating < 1150 || p.rating > 1650)) return false;
        if (levelFilter === 'pro' && p.rating <= 1650) return false;
        return true;
      });
      return [...(filtered.length > 0 ? filtered : CHESS_PUZZLES)].sort((a, b) => a.rating - b.rating);
    }

    // Para Storm y Rush: orden progresivo por rating con ligera mezcla dentro de cada banda
    const bands = [
      CHESS_PUZZLES.filter((p) => p.rating < 1050),
      CHESS_PUZZLES.filter((p) => p.rating >= 1050 && p.rating < 1450),
      CHESS_PUZZLES.filter((p) => p.rating >= 1450),
    ];
    const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);
    return [...shuffle(bands[0]), ...shuffle(bands[1]), ...shuffle(bands[2])];
  };

  const startPuzzleRun = (targetMode: 'storm' | 'rush' | 'theme') => {
    const q = buildQueue(targetMode);
    setMode(targetMode);
    setQueue(q);
    setQIdx(0);
    setScore(0);
    setSolved(0);
    setAttempts(0);
    setStreak(0);
    setBestStreak(0);
    setLives(3);
    setTimeLeft(180);
    setFailedIds([]);
    setSolvedIds([]);
    setBonusToast(null);
    runStartRef.current = Date.now();
    loadPuzzleIntoBoard(q[0]);
    setRunState('playing');
  };

  const finishPuzzleRun = useCallback(
    (
      finalMode: 'storm' | 'rush' | 'theme',
      finalScore: number,
      finalSolved: number,
      finalAttempts: number,
      finalBestStreak: number,
      finalFailed: string[]
    ) => {
      setRunState('finished');
      const durationSec = Math.max(1, Math.round((Date.now() - runStartRef.current) / 1000));
      if (finalAttempts > 0 || finalSolved > 0) {
        saveRun({
          mode: finalMode,
          score: finalScore,
          solved: finalSolved,
          attempts: finalAttempts,
          bestStreak: finalBestStreak,
          durationSec,
          failedIds: Array.from(new Set(finalFailed)),
        });
      }
    },
    [saveRun]
  );

  // Puzzle Storm timer
  useEffect(() => {
    if (mode !== 'storm' || runState !== 'playing') return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [mode, runState]);

  useEffect(() => {
    if (mode === 'storm' && runState === 'playing' && timeLeft === 0) {
      finishPuzzleRun('storm', score, solved, attempts, bestStreak, failedIds);
    }
  }, [mode, runState, timeLeft, score, solved, attempts, bestStreak, failedIds, finishPuzzleRun]);

  // Coordinates timer
  useEffect(() => {
    if (mode !== 'coordinates' || coordState !== 'playing') return;
    const t = setInterval(() => {
      setCoordTime((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [mode, coordState]);

  useEffect(() => {
    if (mode === 'coordinates' && coordState === 'playing' && coordTime === 0) {
      setCoordState('finished');
      if (coordAttempts > 0) {
        saveRun({
          mode: 'coordinates',
          score: coordScore,
          solved: coordScore,
          attempts: coordAttempts,
          bestStreak: coordScore,
          durationSec: 60,
          failedIds: [],
        });
      }
    }
  }, [mode, coordState, coordTime, coordScore, coordAttempts, saveRun]);

  const activePuzzle = queue[qIdx];

  const advanceNextPuzzle = useCallback(
    (
      nextScore: number,
      nextSolved: number,
      nextAttempts: number,
      nextBestStreak: number,
      nextFailed: string[]
    ) => {
      const nextIdx = qIdx + 1;
      if (nextIdx >= queue.length) {
        if (mode === 'storm' || mode === 'rush') {
          // Reciclar banco mezclado si completó todos en Storm/Rush
          const more = buildQueue(mode);
          setQueue(more);
          setQIdx(0);
          loadPuzzleIntoBoard(more[0]);
        } else {
          finishPuzzleRun('theme', nextScore, nextSolved, nextAttempts, nextBestStreak, nextFailed);
        }
      } else {
        setQIdx(nextIdx);
        loadPuzzleIntoBoard(queue[nextIdx]);
      }
    },
    [qIdx, queue, mode, loadPuzzleIntoBoard, finishPuzzleRun]
  );

  const handlePlayerMove = (uci: string) => {
    if (runState !== 'playing' || !activePuzzle) return;

    const expected = activePuzzle.moves[moveStep];
    if (!expected) return;

    const c = new Chess(currentFen);
    // Comprobar si la jugada coincide o si es jaque mate alternativo válido
    let isRight = uci === expected || uci.slice(0, 4) === expected.slice(0, 4);
    if (!isRight && moveStep === activePuzzle.moves.length - 1) {
      try {
        const test = new Chess(currentFen);
        test.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
        if (test.isCheckmate()) isRight = true;
      } catch {}
    }

    if (isRight) {
      const res = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
      if (!res) return;
      setCurrentFen(c.fen());
      setLastMove({ from: res.from, to: res.to });
      setHintSq(null);

      const nextStep = moveStep + 1;
      if (nextStep < activePuzzle.moves.length) {
        // Respuesta automática del rival
        playTone('move', muted);
        setMoveStep(nextStep);
        setTimeout(() => {
          const opp = activePuzzle.moves[nextStep];
          const c2 = new Chess(c.fen());
          const r2 = c2.move({ from: opp.slice(0, 2), to: opp.slice(2, 4), promotion: opp[4] || 'q' });
          if (r2) {
            setCurrentFen(c2.fen());
            setLastMove({ from: r2.from, to: r2.to });
            setMoveStep(nextStep + 1);
            playTone('move', muted);
          }
        }, 280);
      } else {
        // ¡Puzzle completado!
        setFeedback('correct');
        const newAttempts = attempts + 1;
        const newSolved = solved + 1;
        const newStreak = failedThisPuzzleRef.current ? 0 : streak + 1;
        const newBest = Math.max(bestStreak, newStreak);
        const comboBonus = mode === 'storm' ? Math.min(3, Math.floor(newStreak / 5)) : 0;
        const newScore = score + 1 + comboBonus;

        setAttempts(newAttempts);
        setSolved(newSolved);
        setStreak(newStreak);
        setBestStreak(newBest);
        setScore(newScore);
        setSolvedIds((prev) => [...prev, activePuzzle.id]);

        if (mode === 'storm' && [5, 12, 20, 30].includes(newStreak)) {
          const addSec = newStreak >= 20 ? 7 : 5;
          setTimeLeft((t) => t + addSec);
          setBonusToast(`🔥 Racha ${newStreak}: +${addSec}s`);
          playTone('bonus', muted);
          setTimeout(() => setBonusToast(null), 1800);
        } else {
          playTone('success', muted);
        }

        if (mode === 'theme') {
          setShowExplanation(true);
        } else {
          setTimeout(() => {
            advanceNextPuzzle(newScore, newSolved, newAttempts, newBest, failedIds);
          }, 420);
        }
      }
    } else {
      // Jugada incorrecta
      playTone('error', muted);
      setFeedback('wrong');
      failedThisPuzzleRef.current = true;
      setStreak(0);
      const newAttempts = attempts + 1;
      const newFailed = failedIds.includes(activePuzzle.id) ? failedIds : [...failedIds, activePuzzle.id];
      setAttempts(newAttempts);
      setFailedIds(newFailed);

      if (mode === 'storm') {
        setTimeLeft((t) => Math.max(0, t - 5));
        setBonusToast('❌ Fallo: -5s y racha reiniciada');
        setTimeout(() => setBonusToast(null), 1500);
        setTimeout(() => {
          advanceNextPuzzle(score, solved, newAttempts, bestStreak, newFailed);
        }, 550);
      } else if (mode === 'rush') {
        const nextLives = lives - 1;
        setLives(nextLives);
        if (nextLives <= 0) {
          setTimeout(() => {
            finishPuzzleRun('rush', score, solved, newAttempts, bestStreak, newFailed);
          }, 600);
        } else {
          setTimeout(() => {
            advanceNextPuzzle(score, solved, newAttempts, bestStreak, newFailed);
          }, 650);
        }
      } else {
        setTimeout(() => setFeedback(null), 600);
      }
    }
  };

  // Coordinates drill handlers
  const pickRandomCoord = () => {
    const f = FILES[Math.floor(Math.random() * 8)];
    const r = RANKS[Math.floor(Math.random() * 8)];
    return `${f}${r}`;
  };

  const startCoordinates = () => {
    setMode('coordinates');
    setCoordScore(0);
    setCoordAttempts(0);
    setCoordTime(60);
    setCoordHighlight([]);
    setCoordTarget(pickRandomCoord());
    setCoordState('playing');
  };

  const handleCoordClick = (sq: string) => {
    if (coordState !== 'playing') return;
    setCoordAttempts((a) => a + 1);
    if (sq === coordTarget) {
      playTone('success', muted);
      setCoordScore((s) => s + 1);
      setCoordHighlight([sq]);
      setTimeout(() => {
        setCoordHighlight([]);
        setCoordTarget(pickRandomCoord());
      }, 180);
    } else {
      playTone('error', muted);
    }
  };

  // Review failed puzzles board calculation
  const reviewPuzzle = reviewIds ? CHESS_PUZZLES.find((p) => p.id === reviewIds[reviewIdx]) || null : null;
  const reviewState = useMemo(() => {
    if (!reviewPuzzle) return { fen: 'start', lastMove: null as { from: string; to: string } | null };
    const c = new Chess(reviewPuzzle.fen);
    let lm: { from: string; to: string } | null =
      reviewPuzzle.setupFrom && reviewPuzzle.setupTo
        ? { from: reviewPuzzle.setupFrom, to: reviewPuzzle.setupTo }
        : null;
    for (let i = 0; i < Math.min(reviewStep, reviewPuzzle.moves.length); i++) {
      const mv = reviewPuzzle.moves[i];
      const r = c.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] || 'q' });
      if (r) lm = { from: r.from, to: r.to };
    }
    return { fen: c.fen(), lastMove: lm };
  }, [reviewPuzzle, reviewStep]);

  const personalBests = useMemo(() => {
    const best = (m: RunRecord['mode']) =>
      history.filter((h) => h.mode === m).reduce((max, h) => Math.max(max, h.score), 0);
    const totalSolved = history.reduce((acc, h) => acc + h.solved, 0);
    const totalAttempts = history.reduce((acc, h) => acc + h.attempts, 0);
    return {
      storm: best('storm'),
      rush: best('rush'),
      coordinates: best('coordinates'),
      totalSolved,
      accuracy: totalAttempts > 0 ? Math.round((totalSolved / totalAttempts) * 100) : 0,
    };
  }, [history]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#0F1D30] text-[#FAF8F2] py-8 md:py-12 selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#233F65] pb-5">
          <div>
            <span className="text-[11px] uppercase tracking-widest font-bold text-[#C5A46D] flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Gimnasio Táctico • Academia Alekhins
            </span>
            <h1 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white mt-1">
              Modo Entrenamiento de Ajedrez
            </h1>
            <p className="text-xs sm:text-sm text-[#C4CBD4] mt-1">
              Base oficial de {CHESS_PUZZLES.length} ejercicios reales de Lichess (627–2322 Elo) • Puzzle Storm, Supervivencia, Temas, Coordenadas e Historial.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted(!muted)}
              className="px-3 py-2 rounded-xl bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#C4CBD4] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-[#C5A46D]" />}
              <span>{muted ? 'Silencio' : 'Sonido'}</span>
            </button>
            <Link
              href="/mi-cuenta"
              className="px-3.5 py-2 rounded-xl bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-white"
            >
              ← Mi Cuenta
            </Link>
          </div>
        </div>

        {/* Selector de Dinámicas */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
          {(
            [
              { id: 'storm', label: 'Puzzle Storm', sub: '3 min • Combo', icon: Zap },
              { id: 'rush', label: 'Supervivencia', sub: '3 vidas • Precisión', icon: Flame },
              { id: 'theme', label: 'Por Temas', sub: 'Práctica guiada', icon: Target },
              { id: 'coordinates', label: 'Coordenadas', sub: '60s • Visión', icon: Compass },
              { id: 'history', label: 'Historial & Fallos', sub: `Récord Storm: ${personalBests.storm}`, icon: History },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  if (item.id !== 'coordinates') setRunState('idle');
                  else setCoordState('idle');
                }}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#C5A46D] text-[#0F1D30] border-[#C5A46D] shadow-lg'
                    : 'bg-[#172B46] text-white border-[#233F65] hover:border-[#C5A46D]'
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-xs sm:text-sm">
                  <Icon className={`w-4 h-4 ${active ? 'text-[#0F1D30]' : 'text-[#C5A46D]'}`} />
                  <span>{item.label}</span>
                </div>
                <span className={`text-[11px] block mt-0.5 ${active ? 'text-[#0F1D30]/80 font-semibold' : 'text-[#9CA3AF]'}`}>
                  {item.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* =======================================================
            MODOS DE PUZZLES (STORM / RUSH / THEME)
        ======================================================= */}
        {(mode === 'storm' || mode === 'rush' || mode === 'theme') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Tablero */}
            <div className="lg:col-span-7 space-y-3">
              {runState === 'idle' ? (
                <div className="rounded-3xl bg-[#172B46] border-2 border-[#C5A46D]/60 p-6 sm:p-10 text-center space-y-6 shadow-2xl">
                  <div className="w-16 h-16 rounded-2xl bg-[#0F1D30] border border-[#C5A46D] flex items-center justify-center mx-auto text-[#C5A46D]">
                    {mode === 'storm' ? <Zap className="w-8 h-8" /> : mode === 'rush' ? <Flame className="w-8 h-8" /> : <Target className="w-8 h-8" />}
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white">
                      {mode === 'storm'
                        ? 'Puzzle Storm (3 Minutos)'
                        : mode === 'rush'
                        ? 'Supervivencia (3 Vidas)'
                        : 'Entrenamiento por Temas y Nivel'}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed">
                      {mode === 'storm'
                        ? 'Resuelve la mayor cantidad de problemas tácticos en 3 minutos. Las rachas suman puntos extra y segundos de bonificación (+5s / +7s). ¡Cada fallo resta 5 segundos!'
                        : mode === 'rush'
                        ? 'Sin reloj: tómate el tiempo necesario para calcular cada jugada con precisión. Tienes 3 vidas antes de terminar la sesión.'
                        : 'Elige el motivo táctico y la dificultad que quieres reforzar hoy, con pistas y explicación completa.'}
                    </p>
                  </div>

                  {mode === 'theme' && (
                    <div className="max-w-lg mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 text-left text-xs">
                      <div>
                        <label className="block font-bold text-[#C5A46D] mb-1">Tema táctico</label>
                        <select
                          value={themeFilter}
                          onChange={(e) => setThemeFilter(e.target.value as any)}
                          className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white"
                        >
                          {THEMES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold text-[#C5A46D] mb-1">Nivel</label>
                        <select
                          value={levelFilter}
                          onChange={(e) => setLevelFilter(e.target.value as any)}
                          className="w-full px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white"
                        >
                          <option value="all">Todos los niveles</option>
                          <option value="init">Iniciación (&lt; 1150)</option>
                          <option value="amateur">Amateur (1150 – 1650)</option>
                          <option value="pro">Pro (&gt; 1650)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => startPuzzleRun(mode)}
                    className="btn-dorado text-sm uppercase font-extrabold py-4 px-8 inline-flex items-center gap-2 shadow-xl cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Comenzar ahora</span>
                  </button>
                </div>
              ) : runState === 'finished' ? (
                <div className="rounded-3xl bg-[#172B46] border-2 border-[#C5A46D] p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#0F1D30] border border-[#C5A46D] text-[#C5A46D] text-xs font-bold uppercase">
                      <Trophy className="w-3.5 h-3.5 inline mr-1" /> Sesión completada
                    </span>
                    <button
                      type="button"
                      onClick={() => startPuzzleRun(mode)}
                      className="btn-dorado text-xs uppercase font-extrabold py-2 px-4 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Jugar de nuevo
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] font-bold block">Puntuación</span>
                      <strong className="font-serif-editorial text-3xl text-[#C5A46D]">{score}</strong>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] font-bold block">Resueltos</span>
                      <strong className="font-serif-editorial text-3xl text-emerald-400">{solved}</strong>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] font-bold block">Precisión</span>
                      <strong className="font-serif-editorial text-3xl text-white">
                        {attempts > 0 ? Math.round((solved / attempts) * 100) : 0}%
                      </strong>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] font-bold block">Mejor Racha</span>
                      <strong className="font-serif-editorial text-3xl text-amber-400">{bestStreak}</strong>
                    </div>
                  </div>

                  {failedIds.length > 0 ? (
                    <div className="p-5 rounded-2xl bg-[#0F1D30] border border-red-800/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="text-sm text-red-300 flex items-center gap-2">
                          <XCircle className="w-4 h-4" /> Tuviste {failedIds.length} fallo(s) en esta sesión
                        </strong>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewIds(failedIds);
                            setReviewIdx(0);
                            setReviewStep(0);
                          }}
                          className="px-4 py-2 rounded-lg bg-[#C5A46D] text-[#0F1D30] text-xs font-extrabold cursor-pointer"
                        >
                          Revisar fallos en el tablero
                        </button>
                      </div>
                      <p className="text-xs text-[#9CA3AF]">
                        Repasar tus errores es la forma más rápida de subir de Elo.
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-700/50 text-xs text-emerald-200 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" /> ¡Sesión perfecta sin errores!
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Indicador de turno y toast */}
                  <div className="flex items-center justify-between px-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-bold text-white">
                      <span
                        className={`w-3 h-3 rounded-full border border-[#C5A46D] ${
                          orientation === 'w' ? 'bg-white' : 'bg-[#0F1D30]'
                        }`}
                      />
                      {orientation === 'w' ? 'Juegan Blancas — Encuentra la mejor jugada' : 'Juegan Negras — Encuentra la mejor jugada'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                      className="text-[#9CA3AF] hover:text-[#C5A46D] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <FlipVertical className="w-3.5 h-3.5" /> Girar
                    </button>
                  </div>

                  {bonusToast && (
                    <div className="p-2.5 rounded-xl bg-[#0F1D30] border border-[#C5A46D] text-center text-xs font-extrabold text-[#C5A46D]">
                      {bonusToast}
                    </div>
                  )}

                  <InteractiveChessBoard
                    fen={currentFen}
                    orientation={orientation}
                    interactive={!showExplanation}
                    onMove={handlePlayerMove}
                    lastMove={lastMove}
                    hintSquare={hintSq}
                    feedback={feedback}
                  />
                </>
              )}
            </div>

            {/* Panel lateral derecho */}
            <div className="lg:col-span-5 space-y-4">
              {runState === 'playing' && activePuzzle && (
                <div className="rounded-3xl bg-[#172B46] border border-[#233F65] p-6 space-y-5 shadow-xl">
                  {/* Reloj / Vidas / Score */}
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-3 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
                      {mode === 'storm' ? (
                        <>
                          <span className="text-[10px] uppercase text-[#9CA3AF] block">Tiempo</span>
                          <strong
                            className={`font-mono text-2xl font-extrabold ${
                              timeLeft <= 20 ? 'text-red-400 animate-pulse' : 'text-[#C5A46D]'
                            }`}
                          >
                            {formatTimer(timeLeft)}
                          </strong>
                        </>
                      ) : mode === 'rush' ? (
                        <>
                          <span className="text-[10px] uppercase text-[#9CA3AF] block">Vidas</span>
                          <div className="flex justify-center gap-1 mt-1">
                            {[0, 1, 2].map((i) => (
                              <Heart
                                key={i}
                                className={`w-5 h-5 ${i < lives ? 'text-red-500 fill-red-500' : 'text-[#233F65]'}`}
                              />
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="text-[10px] uppercase text-[#9CA3AF] block">Problema</span>
                          <strong className="font-mono text-xl text-white">
                            {qIdx + 1}/{queue.length}
                          </strong>
                        </>
                      )}
                    </div>

                    <div className="p-3 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] block">Puntos</span>
                      <strong className="font-serif-editorial text-2xl text-emerald-400">{score}</strong>
                    </div>

                    <div className="p-3 rounded-2xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] block">Racha</span>
                      <strong className="font-serif-editorial text-2xl text-amber-400">🔥 {streak}</strong>
                    </div>
                  </div>

                  {/* Info del puzzle */}
                  <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#9CA3AF]">Dificultad Lichess</span>
                      <span className="font-mono font-bold text-[#C5A46D]">{activePuzzle.rating} Elo</span>
                    </div>
                    {activePuzzle.setupSan && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#9CA3AF]">Última jugada del rival</span>
                        <span className="font-mono font-bold text-white">{activePuzzle.setupSan}</span>
                      </div>
                    )}
                    {activePuzzle.lichessId && (
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-[#233F65]">
                        <span className="text-[#9CA3AF]">Fuente</span>
                        <span className="text-[#C5A46D] font-mono">Lichess #{activePuzzle.lichessId}</span>
                      </div>
                    )}
                    {mode === 'theme' && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activePuzzle.themes.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-full bg-[#172B46] border border-[#233F65] text-[10px] text-[#C5A46D] font-bold"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Controles en modo Tema */}
                  {mode === 'theme' && (
                    <div className="space-y-3">
                      {showExplanation ? (
                        <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-700/60 space-y-3 text-xs">
                          <strong className="text-emerald-300 block">{activePuzzle.title}</strong>
                          <p className="text-[#FAF8F2] leading-relaxed">{activePuzzle.explanation}</p>
                          <button
                            type="button"
                            onClick={() => advanceNextPuzzle(score, solved, attempts, bestStreak, failedIds)}
                            className="btn-dorado w-full py-2.5 text-xs uppercase font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <span>Siguiente problema</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setHintSq(activePuzzle.moves[moveStep]?.slice(0, 2) || null)}
                            className="px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#C5A46D] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Lightbulb className="w-4 h-4" /> Pista
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowExplanation(true);
                              setFailedIds((prev) => (prev.includes(activePuzzle.id) ? prev : [...prev, activePuzzle.id]));
                            }}
                            className="px-3 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-xs font-bold text-[#C4CBD4] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" /> Ver solución
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => finishPuzzleRun(mode, score, solved, attempts, bestStreak, failedIds)}
                    className="w-full py-2.5 rounded-xl border border-red-800/60 bg-red-950/30 hover:bg-red-900/50 text-xs font-bold text-red-300 cursor-pointer"
                  >
                    Finalizar y guardar sesión
                  </button>
                </div>
              )}

              {/* Tarjeta de récords rápidos */}
              <div className="rounded-3xl bg-[#172B46] border border-[#233F65] p-6 space-y-4">
                <h3 className="font-serif-editorial text-lg font-bold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#C5A46D]" /> Tus Marcas Personales
                </h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                    <span className="text-[#9CA3AF] block text-[10px] uppercase">Récord Storm</span>
                    <strong className="text-xl text-[#C5A46D]">{personalBests.storm} pts</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                    <span className="text-[#9CA3AF] block text-[10px] uppercase">Récord Rush</span>
                    <strong className="text-xl text-white">{personalBests.rush} pts</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                    <span className="text-[#9CA3AF] block text-[10px] uppercase">Precisión Global</span>
                    <strong className="text-xl text-emerald-400">{personalBests.accuracy}%</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                    <span className="text-[#9CA3AF] block text-[10px] uppercase">Total Resueltos</span>
                    <strong className="text-xl text-white">{personalBests.totalSolved}</strong>
                  </div>
                </div>
                {!authenticated && (
                  <p className="text-[11px] text-[#9CA3AF]">
                    Inicia sesión para guardar tu historial en la nube y aparecer en el ranking de la Academia.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* =======================================================
            MODO COORDENADAS (60s)
        ======================================================= */}
        {mode === 'coordinates' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <InteractiveChessBoard
                fen="8/8/8/8/8/8/8/8 w - - 0 1"
                orientation={coordOrientation}
                hidePieces
                showCoords={false}
                highlightSquares={coordHighlight}
                onSquareClick={handleCoordClick}
              />
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-[#172B46] border-2 border-[#C5A46D]/60 p-6 sm:p-8 space-y-6 text-center shadow-2xl">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C5A46D]">
                  Entrenador de Visión del Tablero
                </span>
                <h2 className="font-serif-editorial text-2xl font-bold text-white">Coordenadas en 60s</h2>
                <p className="text-xs text-[#C4CBD4]">
                  Haz clic lo más rápido posible en la casilla indicada (sin ver las letras ni números).
                </p>
              </div>

              {coordState === 'playing' ? (
                <>
                  <div className="p-6 rounded-2xl bg-[#0F1D30] border-2 border-[#C5A46D] space-y-1">
                    <span className="text-[11px] uppercase text-[#9CA3AF] block">Encuentra la casilla</span>
                    <strong className="font-mono text-5xl font-black text-[#C5A46D] tracking-wider">
                      {coordTarget}
                    </strong>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] block">Tiempo</span>
                      <strong className="font-mono text-2xl text-white">{coordTime}s</strong>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65]">
                      <span className="text-[10px] uppercase text-[#9CA3AF] block">Aciertos</span>
                      <strong className="font-mono text-2xl text-emerald-400">{coordScore}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  {coordState === 'finished' && (
                    <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#C5A46D]">
                      <p className="text-sm font-bold text-white">¡Tiempo terminado!</p>
                      <p className="text-2xl font-extrabold text-[#C5A46D] mt-1">{coordScore} casillas</p>
                      <p className="text-xs text-[#9CA3AF]">
                        Precisión: {coordAttempts > 0 ? Math.round((coordScore / coordAttempts) * 100) : 0}%
                      </p>
                    </div>
                  )}
                  <div className="flex justify-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setCoordOrientation('w')}
                      className={`px-3 py-1.5 rounded-lg border font-bold cursor-pointer ${
                        coordOrientation === 'w' ? 'bg-[#C5A46D] text-[#0F1D30] border-[#C5A46D]' : 'bg-[#0F1D30] text-white border-[#233F65]'
                      }`}
                    >
                      Vista Blancas
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoordOrientation('b')}
                      className={`px-3 py-1.5 rounded-lg border font-bold cursor-pointer ${
                        coordOrientation === 'b' ? 'bg-[#C5A46D] text-[#0F1D30] border-[#C5A46D]' : 'bg-[#0F1D30] text-white border-[#233F65]'
                      }`}
                    >
                      Vista Negras
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={startCoordinates}
                    className="btn-dorado w-full py-3.5 text-xs uppercase font-extrabold cursor-pointer"
                  >
                    {coordState === 'finished' ? 'Intentar otra vez' : 'Iniciar 60 segundos'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =======================================================
            MODO HISTORIAL, FALLOS Y RANKING
        ======================================================= */}
        {mode === 'history' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 rounded-3xl bg-[#172B46] border border-[#233F65] p-6 space-y-4">
              <h2 className="font-serif-editorial text-xl font-bold text-white flex items-center gap-2">
                <History className="w-5 h-5 text-[#C5A46D]" /> Historial de Sesiones y Fallos
              </h2>
              {history.length === 0 ? (
                <p className="text-xs text-[#9CA3AF] py-8 text-center">
                  Aún no tienes sesiones registradas. ¡Juega un Puzzle Storm para guardar tu primera marca!
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-[10px] uppercase text-[#9CA3AF] border-b border-[#233F65]">
                        <th className="py-2.5 px-2">Fecha</th>
                        <th className="py-2.5 px-2">Modo</th>
                        <th className="py-2.5 px-2">Puntos</th>
                        <th className="py-2.5 px-2">Precisión</th>
                        <th className="py-2.5 px-2">Racha</th>
                        <th className="py-2.5 px-2 text-right">Fallos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((h) => {
                        const acc = h.attempts > 0 ? Math.round((h.solved / h.attempts) * 100) : 0;
                        return (
                          <tr key={h.id} className="border-b border-[#233F65]/60">
                            <td className="py-2.5 px-2 text-[#C4CBD4] whitespace-nowrap">
                              {new Date(h.timestamp).toLocaleString('es-MX')}
                            </td>
                            <td className="py-2.5 px-2 font-bold text-white uppercase">{h.mode}</td>
                            <td className="py-2.5 px-2 font-extrabold text-[#C5A46D]">{h.score}</td>
                            <td className="py-2.5 px-2 text-emerald-400">{acc}%</td>
                            <td className="py-2.5 px-2 text-amber-300">🔥 {h.bestStreak}</td>
                            <td className="py-2.5 px-2 text-right">
                              {h.failedIds.length > 0 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReviewIds(h.failedIds);
                                    setReviewIdx(0);
                                    setReviewStep(0);
                                  }}
                                  className="px-2.5 py-1 rounded bg-red-950/60 border border-red-700/60 text-red-200 hover:bg-red-900 font-bold cursor-pointer"
                                >
                                  Revisar ({h.failedIds.length})
                                </button>
                              ) : (
                                <span className="text-emerald-400">0 fallos</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 rounded-3xl bg-[#172B46] border border-[#233F65] p-6 space-y-4">
              <h2 className="font-serif-editorial text-xl font-bold text-white flex items-center gap-2">
                <Crown className="w-5 h-5 text-[#C5A46D]" /> Top Puzzle Storm
              </h2>
              {leaderboard.length === 0 ? (
                <p className="text-xs text-[#9CA3AF]">Sé el primero en marcar récord en la Academia.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {leaderboard.map((row, idx) => (
                    <div
                      key={`${row.name}-${idx}`}
                      className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-[#172B46] border border-[#C5A46D] text-[#C5A46D] font-bold flex items-center justify-center text-[11px]">
                          {idx + 1}
                        </span>
                        <div>
                          <strong className="text-white block">{row.name}</strong>
                          <span className="text-[10px] text-[#9CA3AF]">Racha máx: {row.bestStreak}</span>
                        </div>
                      </div>
                      <strong className="text-base font-extrabold text-[#C5A46D]">{row.score}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =======================================================
          MODAL REVISIÓN DE FALLOS CON TABLERO PASO A PASO
      ======================================================= */}
      {reviewIds && reviewPuzzle && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#172B46] border-2 border-[#C5A46D] rounded-3xl max-w-3xl w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#C5A46D] block">
                  Revisión de fallo {reviewIdx + 1} de {reviewIds.length} • {reviewPuzzle.rating} Elo
                </span>
                <h3 className="font-serif-editorial text-lg font-bold text-white">{reviewPuzzle.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewIds(null)}
                className="px-3 py-1.5 rounded-lg bg-[#0F1D30] text-xs font-bold text-[#C4CBD4] hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <InteractiveChessBoard
                fen={reviewState.fen}
                orientation={new Chess(reviewPuzzle.fen).turn() === 'b' ? 'b' : 'w'}
                interactive={false}
                lastMove={reviewState.lastMove}
              />

              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
                  <strong className="text-[#C5A46D] uppercase text-[11px] block">Solución y explicación</strong>
                  <p className="text-[#FAF8F2] leading-relaxed">{reviewPuzzle.explanation}</p>
                  <p className="font-mono text-[#C5A46D] pt-1">
                    Jugadas: {(reviewPuzzle.movesEs && reviewPuzzle.movesEs.length > 0 ? reviewPuzzle.movesEs : reviewPuzzle.moves).join(' → ')}
                  </p>
                  {reviewPuzzle.gameUrl && (
                    <a
                      href={reviewPuzzle.gameUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[11px] text-[#C5A46D] hover:underline pt-1"
                    >
                      Ver partida original en Lichess ↗
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={reviewStep <= 0}
                    onClick={() => setReviewStep((s) => Math.max(0, s - 1))}
                    className="flex-1 py-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] text-white font-bold disabled:opacity-40 cursor-pointer"
                  >
                    ← Jugada anterior
                  </button>
                  <button
                    type="button"
                    disabled={reviewStep >= reviewPuzzle.moves.length}
                    onClick={() => setReviewStep((s) => Math.min(reviewPuzzle.moves.length, s + 1))}
                    className="flex-1 py-2.5 rounded-xl bg-[#C5A46D] text-[#0F1D30] font-extrabold disabled:opacity-40 cursor-pointer"
                  >
                    Ver jugada →
                  </button>
                </div>

                {reviewIds.length > 1 && (
                  <div className="flex justify-between pt-2 border-t border-[#233F65]">
                    <button
                      type="button"
                      disabled={reviewIdx <= 0}
                      onClick={() => {
                        setReviewIdx((i) => i - 1);
                        setReviewStep(0);
                      }}
                      className="inline-flex items-center gap-1 text-[#C5A46D] font-bold disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" /> Fallo anterior
                    </button>
                    <button
                      type="button"
                      disabled={reviewIdx >= reviewIds.length - 1}
                      onClick={() => {
                        setReviewIdx((i) => i + 1);
                        setReviewStep(0);
                      }}
                      className="inline-flex items-center gap-1 text-[#C5A46D] font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Siguiente fallo <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
