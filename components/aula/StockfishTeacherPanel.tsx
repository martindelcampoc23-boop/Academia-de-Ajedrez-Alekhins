'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Cpu, Power, Loader2 } from 'lucide-react';
import type { BoardArrow } from './AulaChessBoard';

const PIECE_ES_MAP: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };
const toSpanishSan = (san: string) => san.replace(/[KQRBN]/g, (c) => PIECE_ES_MAP[c] || c);

interface EngineLine {
  multipv: number;
  depth: number;
  scoreType: 'cp' | 'mate';
  scoreVal: number; // desde la perspectiva del bando al turno
  whiteScoreText: string;
  whiteEvalPct: number;
  pvUci: string[];
  pvEs: string;
}

interface StockfishTeacherPanelProps {
  fen: string;
  onEvalChange: (barPct: number | null, label: string | null, arrow: BoardArrow | null) => void;
  onPlayMove?: (from: string, to: string, promotion?: string) => void;
}

function uciPvToSpanish(fen: string, pvUci: string[]): string {
  try {
    const c = new Chess(fen);
    const out: string[] = [];
    for (let i = 0; i < Math.min(8, pvUci.length); i++) {
      const mv = pvUci[i];
      if (!mv || mv.length < 4) break;
      const r = c.move({ from: mv.slice(0, 2), to: mv.slice(2, 4), promotion: mv[4] || undefined });
      if (!r) break;
      out.push(toSpanishSan(r.san));
    }
    return out.join(' ');
  } catch {
    return pvUci.slice(0, 6).join(' ');
  }
}

export function StockfishTeacherPanel({ fen, onEvalChange, onPlayMove }: StockfishTeacherPanelProps) {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [depth, setDepth] = useState(14);
  const [multiPv, setMultiPv] = useState(2);
  const [showArrow, setShowArrow] = useState(true);
  const [lines, setLines] = useState<EngineLine[]>([]);
  const [error, setError] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const fenRef = useRef(fen);
  const showArrowRef = useRef(showArrow);
  fenRef.current = fen;
  showArrowRef.current = showArrow;

  // Crear / destruir Worker de Stockfish 17.1 solo cuando el maestro lo enciende
  useEffect(() => {
    if (!enabled) {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
      setReady(false);
      setLines([]);
      onEvalChange(null, null, null);
      return;
    }

    setError(null);
    let worker: Worker;
    try {
      worker = new Worker('/stockfish/stockfish-17.1-lite-single-03e3232.js');
    } catch {
      setError('No se pudo iniciar Stockfish 17 en este navegador.');
      setEnabled(false);
      return;
    }

    workerRef.current = worker;

    const handleMessage = (ev: MessageEvent) => {
      const line = String(ev.data || '');
      if (line === 'uciok') {
        worker.postMessage(`setoption name MultiPV value ${multiPv}`);
        worker.postMessage('isready');
        return;
      }
      if (line === 'readyok') {
        setReady(true);
        return;
      }

      if (line.startsWith('info ') && line.includes(' pv ') && (line.includes(' score cp ') || line.includes(' score mate '))) {
        const curFen = fenRef.current;
        const turnIsWhite = (curFen.split(' ')[1] || 'w') === 'w';
        const depthMatch = line.match(/\bdepth (\d+)/);
        const mpvMatch = line.match(/\bmultipv (\d+)/);
        const cpMatch = line.match(/\bscore cp (-?\d+)/);
        const mateMatch = line.match(/\bscore mate (-?\d+)/);
        const pvMatch = line.match(/\bpv (.+)$/);

        if (!pvMatch) return;
        const pvUci = pvMatch[1].trim().split(/\s+/);
        const mpv = mpvMatch ? Number(mpvMatch[1]) : 1;
        const dVal = depthMatch ? Number(depthMatch[1]) : 0;

        let scoreType: 'cp' | 'mate' = 'cp';
        let scoreVal = 0;
        let whiteScoreText = '0.0';
        let whiteEvalPct = 50;

        if (mateMatch) {
          scoreType = 'mate';
          scoreVal = Number(mateMatch[1]);
          const wMate = turnIsWhite ? scoreVal : -scoreVal;
          whiteScoreText = wMate > 0 ? `#${wMate}` : `-#${Math.abs(wMate)}`;
          whiteEvalPct = wMate > 0 ? 100 : 0;
        } else if (cpMatch) {
          scoreVal = Number(cpMatch[1]);
          const wCp = turnIsWhite ? scoreVal : -scoreVal;
          const pawns = wCp / 100;
          whiteScoreText = `${pawns >= 0 ? '+' : ''}${pawns.toFixed(1)}`;
          // Mapeo suave sigmoide para barra de evaluación (0..100%)
          whiteEvalPct = Math.round(50 + 50 * Math.tanh(pawns / 3.5));
        }

        const entry: EngineLine = {
          multipv: mpv,
          depth: dVal,
          scoreType,
          scoreVal,
          whiteScoreText,
          whiteEvalPct,
          pvUci,
          pvEs: uciPvToSpanish(curFen, pvUci),
        };

        setLines((prev) => {
          const filtered = prev.filter((l) => l.multipv !== mpv);
          return [...filtered, entry].sort((a, b) => a.multipv - b.multipv);
        });

        if (mpv === 1 && pvUci[0]?.length >= 4) {
          const arrow: BoardArrow | null = showArrowRef.current
            ? { from: pvUci[0].slice(0, 2), to: pvUci[0].slice(2, 4), color: 'blue' }
            : null;
          onEvalChange(whiteEvalPct, whiteScoreText, arrow);
        }
      }
    };

    worker.addEventListener('message', handleMessage);
    worker.postMessage('uci');

    return () => {
      worker.removeEventListener('message', handleMessage);
      worker.terminate();
      workerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  // Actualizar evaluación en posiciones terminales (mate/tablas) o enviar nueva búsqueda a Stockfish
  useEffect(() => {
    if (!enabled) return;
    try {
      const check = new Chess(fen);
      if (check.isCheckmate()) {
        const whiteWon = check.turn() === 'b';
        const label = whiteWon ? '1-0' : '0-1';
        const pct = whiteWon ? 100 : 0;
        setLines([
          {
            multipv: 1,
            depth: 0,
            scoreType: 'mate',
            scoreVal: 0,
            whiteScoreText: whiteWon ? 'MATE' : '-MATE',
            whiteEvalPct: pct,
            pvUci: [],
            pvEs: whiteWon ? 'Jaque mate — Ganan Blancas' : 'Jaque mate — Ganan Negras',
          },
        ]);
        onEvalChange(pct, label, null);
        workerRef.current?.postMessage('stop');
        return;
      }
      if (check.isStalemate() || check.isDraw()) {
        setLines([
          {
            multipv: 1,
            depth: 0,
            scoreType: 'cp',
            scoreVal: 0,
            whiteScoreText: '½-½',
            whiteEvalPct: 50,
            pvUci: [],
            pvEs: check.isStalemate() ? 'Tablas por ahogado' : 'Tablas teóricas / repetición',
          },
        ]);
        onEvalChange(50, '½-½', null);
        workerRef.current?.postMessage('stop');
        return;
      }
    } catch {}

    const w = workerRef.current;
    if (!w || !ready) return;
    w.postMessage('stop');
    w.postMessage(`setoption name MultiPV value ${multiPv}`);
    setLines([]);
    w.postMessage(`position fen ${fen}`);
    w.postMessage(`go depth ${depth}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, multiPv, ready, fen, depth]);

  // Actualizar visibilidad de flecha si cambia el checkbox
  useEffect(() => {
    if (!enabled) return;
    const best = lines.find((l) => l.multipv === 1);
    if (!best) return;
    const arrow =
      showArrow && best.pvUci[0]?.length >= 4
        ? ({ from: best.pvUci[0].slice(0, 2), to: best.pvUci[0].slice(2, 4), color: 'blue' } as BoardArrow)
        : null;
    onEvalChange(best.whiteEvalPct, best.whiteScoreText, arrow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showArrow]);

  return (
    <div className="rounded-2xl bg-[#172B46] border border-[#C5A46D]/50 p-4 space-y-3 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className={`w-4 h-4 ${enabled ? 'text-emerald-400' : 'text-[#C5A46D]'}`} />
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#C5A46D] leading-none">
              Stockfish 17.1 NNUE
            </h3>
            <span className="text-[10px] text-[#9CA3AF]">Solo visible para el maestro</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEnabled((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition ${
            enabled
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
              : 'bg-[#0F1D30] border border-[#C5A46D]/60 text-[#C5A46D] hover:bg-[#C5A46D] hover:text-[#0F1D30]'
          }`}
        >
          <Power className="w-3.5 h-3.5" /> {enabled ? 'ON' : 'Activar'}
        </button>
      </div>

      {error && <p className="text-[11px] text-red-300">{error}</p>}

      {enabled && (
        <div className="space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2">
              <label className="text-[#9CA3AF]">
                Líneas:
                <select
                  value={multiPv}
                  onChange={(e) => setMultiPv(Number(e.target.value))}
                  className="ml-1 px-1.5 py-0.5 rounded bg-[#0F1D30] border border-[#233F65] text-white"
                >
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                </select>
              </label>
              <label className="text-[#9CA3AF]">
                Prof.:
                <select
                  value={depth}
                  onChange={(e) => setDepth(Number(e.target.value))}
                  className="ml-1 px-1.5 py-0.5 rounded bg-[#0F1D30] border border-[#233F65] text-white"
                >
                  <option value={12}>12</option>
                  <option value={14}>14</option>
                  <option value={16}>16</option>
                  <option value={18}>18</option>
                </select>
              </label>
            </div>

            <label className="inline-flex items-center gap-1.5 text-[#FAF8F2] cursor-pointer">
              <input
                type="checkbox"
                checked={showArrow}
                onChange={(e) => setShowArrow(e.target.checked)}
                className="accent-[#2563EB]"
              />
              <span>Flecha azul local</span>
            </label>
          </div>

          {!ready ? (
            <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] text-[11px] text-[#C4CBD4] flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#C5A46D]" /> Cargando Stockfish 17.1...
            </div>
          ) : lines.length === 0 ? (
            <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] text-[11px] text-[#C4CBD4]">
              Calculando mejores líneas...
            </div>
          ) : (
            <div className="space-y-1.5">
              {lines.map((l) => (
                <div
                  key={l.multipv}
                  className="p-2.5 rounded-xl bg-[#0F1D30] border border-[#233F65] flex items-start gap-2.5"
                >
                  <span
                    className={`px-1.5 py-0.5 rounded font-mono text-[11px] font-black shrink-0 ${
                      l.whiteScoreText.startsWith('#') || l.whiteScoreText.startsWith('+')
                        ? 'bg-[#FAF8F2] text-[#0F1D30]'
                        : 'bg-[#172B46] text-[#FAF8F2] border border-[#233F65]'
                    }`}
                  >
                    {l.whiteScoreText}
                  </span>
                  <div className="min-w-0 flex-1">
                    {l.pvUci[0]?.length >= 4 && onPlayMove ? (
                      <button
                        type="button"
                        onClick={() => {
                          const mv = l.pvUci[0];
                          onPlayMove(mv.slice(0, 2), mv.slice(2, 4), mv[4] || undefined);
                        }}
                        title="Clic para reproducir la primera jugada en el tablero"
                        className="font-mono text-[11px] text-white hover:text-[#C5A46D] break-words leading-snug text-left cursor-pointer"
                      >
                        {l.pvEs}
                      </button>
                    ) : (
                      <p className="font-mono text-[11px] text-white break-words leading-snug">{l.pvEs}</p>
                    )}
                    <span className="text-[10px] text-[#9CA3AF]">
                      {l.depth > 0 ? `Profundidad ${l.depth}` : 'Posición final'}
                      {l.pvUci[0]?.length >= 4 && onPlayMove ? ' · clic para jugar' : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
