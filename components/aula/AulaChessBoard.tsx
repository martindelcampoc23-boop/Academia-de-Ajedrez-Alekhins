'use client';

import React, { useMemo, useState, useRef, useCallback } from 'react';
import { Chess, type Square } from 'chess.js';

export type AnnotationColor = 'green' | 'red' | 'blue' | 'amber';

export interface BoardArrow {
  from: string;
  to: string;
  color: AnnotationColor;
}

export interface BoardCircle {
  square: string;
  color: AnnotationColor;
}

const COLOR_HEX: Record<AnnotationColor, string> = {
  green: '#15781B',
  red: '#C83737',
  blue: '#2563EB',
  amber: '#D99B26',
};

const PIECE_FILE: Record<string, { file: string; name: string }> = {
  wp: { file: 'wP', name: 'Peón Blanco' },
  wn: { file: 'wN', name: 'Caballo Blanco' },
  wb: { file: 'wB', name: 'Alfil Blanco' },
  wr: { file: 'wR', name: 'Torre Blanca' },
  wq: { file: 'wQ', name: 'Dama Blanca' },
  wk: { file: 'wK', name: 'Rey Blanco' },
  bp: { file: 'bP', name: 'Peón Negro' },
  bn: { file: 'bN', name: 'Caballo Negro' },
  bb: { file: 'bB', name: 'Alfil Negro' },
  br: { file: 'bR', name: 'Torre Negra' },
  bq: { file: 'bQ', name: 'Dama Negra' },
  bk: { file: 'bK', name: 'Rey Negro' },
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

interface AulaChessBoardProps {
  fen: string;
  orientation: 'w' | 'b';
  canMove: boolean;
  drawMode: boolean;
  drawColor: AnnotationColor;
  lastMove: { from: string; to: string } | null;
  arrows: BoardArrow[];
  /** Flechas locales exclusivas del maestro (ej. sugerencia Stockfish 17). No se envían a alumnos. */
  localArrows?: BoardArrow[];
  circles: BoardCircle[];
  onMove: (from: Square, to: Square, promotion?: string) => void;
  onArrowsChange: (next: BoardArrow[]) => void;
  onCirclesChange: (next: BoardCircle[]) => void;
  /** Barra de evaluación opcional para el maestro (-100 a +100% blancas) */
  evalBarPct?: number | null;
  evalLabel?: string | null;
}

interface DragPieceState {
  from: Square;
  pieceFile: string;
  pieceName: string;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
  hoverSquare: Square | null;
  squareSize: number;
}

interface DrawDraftState {
  start: Square;
  current: Square;
  color: AnnotationColor;
}

function colorFromModifiers(e: React.PointerEvent, fallback: AnnotationColor): AnnotationColor {
  if (e.shiftKey && e.altKey) return 'amber';
  if (e.shiftKey) return 'red';
  if (e.altKey) return 'blue';
  if (e.ctrlKey || e.metaKey) return 'amber';
  return fallback;
}

export function AulaChessBoard({
  fen,
  orientation,
  canMove,
  drawMode,
  drawColor,
  lastMove,
  arrows,
  localArrows = [],
  circles,
  onMove,
  onArrowsChange,
  onCirclesChange,
  evalBarPct = null,
  evalLabel = null,
}: AulaChessBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [selected, setSelected] = useState<Square | null>(null);
  const [drag, setDrag] = useState<DragPieceState | null>(null);
  const [drawDraft, setDrawDraft] = useState<DrawDraftState | null>(null);
  const [hoverSq, setHoverSq] = useState<Square | null>(null);
  const [pendingPromo, setPendingPromo] = useState<{ from: Square; to: Square; color: 'w' | 'b' } | null>(null);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const files = useMemo(() => (orientation === 'w' ? FILES : [...FILES].reverse()), [orientation]);
  const ranks = useMemo(() => (orientation === 'w' ? RANKS : [...RANKS].reverse()), [orientation]);

  const activeOrigin = drag?.from || selected;

  const legalTargets = useMemo(() => {
    if (!activeOrigin || !canMove || drawMode) return new Set<string>();
    try {
      const moves = chess.moves({ square: activeOrigin, verbose: true });
      return new Set(moves.map((m) => m.to));
    } catch {
      return new Set<string>();
    }
  }, [chess, activeOrigin, canMove, drawMode]);

  const board = chess.board();
  const inCheckTurn = chess.inCheck() ? chess.turn() : null;

  const locateSquare = useCallback(
    (clientX: number, clientY: number) => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;
      const squareSize = rect.width / 8;
      if (relX < 0 || relY < 0 || relX >= rect.width || relY >= rect.height) {
        return { square: null as Square | null, relX, relY, squareSize };
      }
      const col = Math.min(7, Math.max(0, Math.floor(relX / squareSize)));
      const row = Math.min(7, Math.max(0, Math.floor(relY / squareSize)));
      return { square: `${files[col]}${ranks[row]}` as Square, relX, relY, squareSize };
    },
    [files, ranks]
  );

  const squareCenter = useCallback(
    (sq: string) => ({
      x: files.indexOf(sq[0]) + 0.5,
      y: ranks.indexOf(sq[1]) + 0.5,
    }),
    [files, ranks]
  );

  const toggleCircle = (square: Square, color: AnnotationColor) => {
    const exists = circles.some((c) => c.square === square && c.color === color);
    if (exists) {
      onCirclesChange(circles.filter((c) => !(c.square === square && c.color === color)));
    } else {
      onCirclesChange([...circles.filter((c) => c.square !== square), { square, color }]);
    }
  };

  const toggleArrow = (from: Square, to: Square, color: AnnotationColor) => {
    const exists = arrows.some((a) => a.from === from && a.to === to && a.color === color);
    if (exists) {
      onArrowsChange(arrows.filter((a) => !(a.from === from && a.to === to && a.color === color)));
    } else {
      onArrowsChange([...arrows.filter((a) => !(a.from === from && a.to === to)), { from, to, color }]);
    }
  };

  const tryExecuteMove = (from: Square, to: Square) => {
    if (!canMove || from === to) return false;
    try {
      const moves = chess.moves({ square: from, verbose: true });
      const promoMoves = moves.filter((m) => m.to === to && m.promotion);
      if (promoMoves.length > 0) {
        const piece = chess.get(from);
        setPendingPromo({ from, to, color: piece?.color === 'b' ? 'b' : 'w' });
        setSelected(null);
        return true;
      }
      const match = moves.find((m) => m.to === to);
      if (!match) return false;
      onMove(from, to);
      setSelected(null);
      return true;
    } catch {
      return false;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const loc = locateSquare(e.clientX, e.clientY);
    if (!loc?.square) return;
    const sq = loc.square;

    const isDrawingGesture = e.button === 2 || (drawMode && e.button === 0);
    if (isDrawingGesture) {
      e.preventDefault();
      try {
        boardRef.current?.setPointerCapture(e.pointerId);
      } catch {}
      setDrawDraft({
        start: sq,
        current: sq,
        color: colorFromModifiers(e, drawColor),
      });
      return;
    }

    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!canMove) return;

    e.preventDefault();
    const piece = chess.get(sq);
    const isOwn = Boolean(piece && piece.color === chess.turn());

    if (selected && selected !== sq && !isOwn) {
      if (tryExecuteMove(selected, sq)) return;
      setSelected(null);
      return;
    }

    if (isOwn && piece) {
      const info = PIECE_FILE[`${piece.color}${piece.type}`];
      if (!info) return;
      try {
        boardRef.current?.setPointerCapture(e.pointerId);
      } catch {}
      setSelected(sq);
      setDrag({
        from: sq,
        pieceFile: info.file,
        pieceName: info.name,
        x: loc.relX,
        y: loc.relY,
        startX: loc.relX,
        startY: loc.relY,
        moved: false,
        hoverSquare: sq,
        squareSize: loc.squareSize,
      });
    } else {
      setSelected(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const loc = locateSquare(e.clientX, e.clientY);
    if (!loc) return;
    setHoverSq(loc.square);

    if (drawDraft && loc.square) {
      setDrawDraft((prev) => (prev ? { ...prev, current: loc.square! } : null));
      return;
    }

    if (!drag) return;
    e.preventDefault();
    const dist = Math.hypot(loc.relX - drag.startX, loc.relY - drag.startY);
    setDrag((prev) =>
      prev
        ? {
            ...prev,
            x: loc.relX,
            y: loc.relY,
            moved: prev.moved || dist > 4,
            hoverSquare: loc.square,
            squareSize: loc.squareSize,
          }
        : null
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    try {
      if (boardRef.current?.hasPointerCapture(e.pointerId)) {
        boardRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {}

    if (drawDraft) {
      const loc = locateSquare(e.clientX, e.clientY);
      const endSq = loc?.square || drawDraft.current;
      if (endSq === drawDraft.start) {
        toggleCircle(drawDraft.start, drawDraft.color);
      } else {
        toggleArrow(drawDraft.start, endSq, drawDraft.color);
      }
      setDrawDraft(null);
      return;
    }

    if (!drag) return;
    const loc = locateSquare(e.clientX, e.clientY);
    const target = loc?.square;
    const { from, moved } = drag;
    setDrag(null);

    if (moved && target && target !== from) {
      if (!tryExecuteMove(from, target)) {
        setSelected(from);
      }
    }
  };

  const allArrows = useMemo(() => {
    const merged: BoardArrow[] = [...localArrows, ...arrows];
    if (drawDraft && drawDraft.current !== drawDraft.start) {
      merged.push({ from: drawDraft.start, to: drawDraft.current, color: drawDraft.color });
    }
    return merged;
  }, [arrows, localArrows, drawDraft]);

  return (
    <div
      className="w-full max-w-[450px] mx-auto select-none"
      style={{ WebkitTapHighlightColor: 'transparent', userSelect: 'none' }}
    >
      <div className="flex items-stretch gap-2">
        {/* Barra de evaluación vertical (solo visible para el maestro con Stockfish activo) */}
        {evalBarPct !== null && (
          <div
            className="relative w-5 rounded-lg overflow-hidden border border-[#C5A46D]/60 bg-[#0B1626] flex flex-col justify-end shrink-0"
            title={`Evaluación Stockfish 17: ${evalLabel || ''}`}
          >
            <div
              className="w-full bg-[#FAF8F2] transition-all duration-300"
              style={{
                height: `${orientation === 'w' ? evalBarPct : 100 - evalBarPct}%`,
              }}
            />
            {evalLabel && (
              <span
                className={`absolute inset-x-0 text-center text-[8px] font-mono font-black leading-none py-1 ${
                  (orientation === 'w' ? evalBarPct : 100 - evalBarPct) >= 50
                    ? 'bottom-0 text-[#0F1D30]'
                    : 'top-0 text-[#FAF8F2]'
                }`}
              >
                {evalLabel}
              </span>
            )}
          </div>
        )}

        {/* Contenedor del tablero con coordenadas por FUERA */}
        <div className="flex-1 min-w-0 rounded-2xl border-2 border-[#C5A46D]/80 bg-[#0F1D30] pt-2 pr-2 pb-1 pl-1 shadow-2xl">
          <div className="flex items-stretch">
            {/* Coordenadas de fila (8..1) POR FUERA a la izquierda */}
            <div className="w-4 sm:w-5 flex flex-col justify-around items-center pr-0.5 text-[10px] font-mono font-bold text-[#C5A46D] select-none shrink-0">
              {ranks.map((r) => (
                <span key={r} className="leading-none">
                  {r}
                </span>
              ))}
            </div>

            {/* Cuadrícula 8x8 */}
            <div
              ref={boardRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                setDrag(null);
                setDrawDraft(null);
              }}
              onPointerLeave={() => {
                if (!drag) setHoverSq(null);
              }}
              onContextMenu={(e) => e.preventDefault()}
              className={`relative flex-1 grid grid-cols-8 grid-rows-8 aspect-square rounded-lg select-none touch-none outline-none border border-[#233F65] ${
                drawMode
                  ? 'cursor-crosshair'
                  : drag?.moved
                  ? 'cursor-grabbing'
                  : canMove
                  ? 'cursor-pointer'
                  : 'cursor-default'
              }`}
              style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}
            >
              {ranks.map((r, rIdx) =>
                files.map((f, fIdx) => {
                  const sq = `${f}${r}` as Square;
                  const origRankIdx = 8 - parseInt(r, 10);
                  const origFileIdx = FILES.indexOf(f);
                  const isDark = (origRankIdx + origFileIdx) % 2 === 1;
                  const cell = board[origRankIdx]?.[origFileIdx];
                  const pieceKey = cell ? `${cell.color}${cell.type}` : null;
                  const pieceInfo = pieceKey ? PIECE_FILE[pieceKey] : null;

                  const isSelected = activeOrigin === sq && !drag?.moved ? true : drag?.from === sq;
                  const isLegal = legalTargets.has(sq);
                  const isHoveredTarget = (drag?.hoverSquare === sq || hoverSq === sq) && isLegal;
                  const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
                  const isKingCheck = inCheckTurn && cell?.type === 'k' && cell?.color === inCheckTurn;
                  const isBeingDragged = drag?.from === sq && drag.moved;
                  const circleMark = circles.find((c) => c.square === sq);

                  let bgClass = isDark ? 'bg-[#29466E]' : 'bg-[#EADECA]';
                  if (isLast) bgClass = isDark ? 'bg-[#4D7557]' : 'bg-[#D9DC88]';
                  if (isSelected && !drawMode) bgClass = isDark ? 'bg-[#7A6A3E]' : 'bg-[#DEC584]';

                  return (
                    <div
                      key={sq}
                      className={`relative flex items-center justify-center select-none ${bgClass} ${
                        rIdx === 0 && fIdx === 0 ? 'rounded-tl-lg' : ''
                      } ${rIdx === 0 && fIdx === 7 ? 'rounded-tr-lg' : ''} ${
                        rIdx === 7 && fIdx === 0 ? 'rounded-bl-lg' : ''
                      } ${rIdx === 7 && fIdx === 7 ? 'rounded-br-lg' : ''}`}
                    >
                      {isKingCheck && (
                        <div
                          className="absolute inset-0 pointer-events-none z-0"
                          style={{
                            background:
                              'radial-gradient(ellipse at center, rgba(255,0,0,0.95) 0%, rgba(231,0,0,0.85) 28%, rgba(169,0,0,0.35) 65%, rgba(158,0,0,0) 92%)',
                          }}
                        />
                      )}

                      {isHoveredTarget && (
                        <div className="absolute inset-0 bg-[#14551E]/35 pointer-events-none z-10" />
                      )}

                      {circleMark && (
                        <div
                          className="absolute inset-[4%] rounded-full border-[3.5px] pointer-events-none z-30"
                          style={{ borderColor: COLOR_HEX[circleMark.color], opacity: 0.88 }}
                        />
                      )}

                      {isLegal && !cell && !isHoveredTarget && (
                        <span
                          className="w-[28%] h-[28%] rounded-full pointer-events-none z-20"
                          style={{ background: 'rgba(20, 85, 30, 0.42)' }}
                        />
                      )}
                      {isLegal && cell && !isHoveredTarget && (
                        <span
                          className="absolute inset-0 pointer-events-none z-20"
                          style={{
                            background: 'radial-gradient(transparent 78%, rgba(20, 85, 30, 0.48) 80%)',
                          }}
                        />
                      )}

                      {pieceInfo && (
                        <img
                          src={`/pieces/cburnett/${pieceInfo.file}.svg`}
                          alt={pieceInfo.name}
                          draggable={false}
                          className={`w-[88%] h-[88%] object-contain select-none pointer-events-none relative z-10 ${
                            isBeingDragged ? 'opacity-30' : 'opacity-100'
                          }`}
                          style={
                            {
                              filter: isBeingDragged ? 'none' : 'drop-shadow(0 1px 1.5px rgba(0,0,0,0.32))',
                              userSelect: 'none',
                              WebkitUserDrag: 'none',
                            } as React.CSSProperties
                          }
                        />
                      )}
                    </div>
                  );
                })
              )}

              {/* Flechas sincronizadas + flecha local de Stockfish 17 */}
              {allArrows.length > 0 && (
                <svg viewBox="0 0 8 8" className="absolute inset-0 w-full h-full pointer-events-none z-30">
                  <defs>
                    {(['green', 'red', 'blue', 'amber'] as AnnotationColor[]).map((c) => (
                      <marker
                        key={c}
                        id={`aula-arrow-${c}`}
                        orient="auto"
                        overflow="visible"
                        markerWidth="4"
                        markerHeight="4"
                        refX="2.05"
                        refY="2"
                      >
                        <path d="M0,0 V4 L3,2 Z" fill={COLOR_HEX[c]} fillOpacity="0.86" />
                      </marker>
                    ))}
                  </defs>
                  {allArrows.map((a, idx) => {
                    const p1 = squareCenter(a.from);
                    const p2 = squareCenter(a.to);
                    const dx = p2.x - p1.x;
                    const dy = p2.y - p1.y;
                    const len = Math.hypot(dx, dy) || 1;
                    const endX = p2.x - (dx / len) * 0.25;
                    const endY = p2.y - (dy / len) * 0.25;
                    return (
                      <line
                        key={`${a.from}-${a.to}-${a.color}-${idx}`}
                        x1={p1.x}
                        y1={p1.y}
                        x2={endX}
                        y2={endY}
                        stroke={COLOR_HEX[a.color]}
                        strokeWidth="0.16"
                        strokeOpacity="0.82"
                        strokeLinecap="round"
                        markerEnd={`url(#aula-arrow-${a.color})`}
                      />
                    );
                  })}
                </svg>
              )}

              {/* Pieza flotante arrastrada */}
              {drag && drag.moved && (
                <img
                  src={`/pieces/cburnett/${drag.pieceFile}.svg`}
                  alt={drag.pieceName}
                  draggable={false}
                  className="absolute top-0 left-0 pointer-events-none z-50 will-change-transform"
                  style={{
                    width: `${drag.squareSize * 1.12}px`,
                    height: `${drag.squareSize * 1.12}px`,
                    transform: `translate3d(${drag.x - drag.squareSize * 0.56}px, ${drag.y - drag.squareSize * 0.56}px, 0)`,
                    filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.48))',
                    userSelect: 'none',
                  }}
                />
              )}

              {/* Selector visual de coronación (D / T / A / C) */}
              {pendingPromo && (
                <div
                  className="absolute inset-0 z-50 bg-black/60 rounded-lg flex items-center justify-center p-2"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setPendingPromo(null)}
                >
                  <div
                    className="bg-[#0F1D30] border-2 border-[#C5A46D] rounded-2xl p-3 shadow-2xl space-y-2 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A46D] block">
                      Coronar peón
                    </span>
                    <div className="flex gap-2">
                      {(['q', 'r', 'b', 'n'] as const).map((promoPiece) => {
                        const file = `${pendingPromo.color}${promoPiece.toUpperCase()}`;
                        const label =
                          promoPiece === 'q' ? 'Dama' : promoPiece === 'r' ? 'Torre' : promoPiece === 'b' ? 'Alfil' : 'Caballo';
                        return (
                          <button
                            key={promoPiece}
                            type="button"
                            title={label}
                            onClick={() => {
                              onMove(pendingPromo.from, pendingPromo.to, promoPiece);
                              setPendingPromo(null);
                            }}
                            className="w-12 h-12 rounded-xl bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] hover:bg-[#C5A46D]/20 flex items-center justify-center cursor-pointer transition"
                          >
                            <img src={`/pieces/cburnett/${file}.svg`} alt={label} className="w-9 h-9" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Coordenadas de columna (a..h) POR FUERA abajo */}
          <div className="flex pl-4 sm:pl-5 pt-1 text-[10px] font-mono font-bold text-[#C5A46D] select-none">
            {files.map((f) => (
              <span key={f} className="flex-1 text-center leading-none">
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
