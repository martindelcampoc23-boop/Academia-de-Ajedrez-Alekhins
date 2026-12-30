'use client';

import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { Chess, type Square } from 'chess.js';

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

interface InteractiveChessBoardProps {
  fen: string;
  orientation?: 'w' | 'b';
  interactive?: boolean;
  onMove?: (uci: string) => void;
  onSquareClick?: (sq: string) => void;
  highlightSquares?: string[];
  hintSquare?: string | null;
  lastMove?: { from: string; to: string } | null;
  feedback?: 'correct' | 'wrong' | null;
  hidePieces?: boolean;
  showCoords?: boolean;
}

interface DragState {
  from: Square;
  pieceFile: string;
  pieceName: string;
  /** Coordenadas del puntero relativas al contenedor del tablero (px) */
  x: number;
  y: number;
  /** Coordenadas iniciales para distinguir clic vs arrastre */
  startX: number;
  startY: number;
  moved: boolean;
  hoverSquare: Square | null;
  squareSize: number;
}

interface ArrowShape {
  from: Square;
  to: Square;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

export function InteractiveChessBoard({
  fen,
  orientation = 'w',
  interactive = true,
  onMove,
  onSquareClick,
  highlightSquares = [],
  hintSquare = null,
  lastMove = null,
  feedback = null,
  hidePieces = false,
  showCoords = true,
}: InteractiveChessBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const rightDragStartRef = useRef<Square | null>(null);

  const [selected, setSelected] = useState<Square | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [hoverSq, setHoverSq] = useState<Square | null>(null);
  const [circles, setCircles] = useState<Set<string>>(new Set());
  const [arrows, setArrows] = useState<ArrowShape[]>([]);

  // Limpiar selección/marcas cuando cambia la posición
  useEffect(() => {
    setSelected(null);
    setDrag(null);
    setHoverSq(null);
    setCircles(new Set());
    setArrows([]);
  }, [fen]);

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
    if (!activeOrigin || !interactive || hidePieces) return new Set<string>();
    const moves = chess.moves({ square: activeOrigin, verbose: true });
    return new Set(moves.map((m) => m.to));
  }, [chess, activeOrigin, interactive, hidePieces]);

  const board = chess.board();
  const inCheckTurn = chess.inCheck() ? chess.turn() : null;

  /** Convierte un evento de puntero (clientX/clientY) en casilla del tablero y coords locales */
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
      const square = `${files[col]}${ranks[row]}` as Square;
      return { square, relX, relY, squareSize };
    },
    [files, ranks]
  );

  /** Convierte una casilla en centro porcentual (0..800 para SVG viewBox 0 0 8 8) */
  const squareCenter = useCallback(
    (sq: Square) => {
      const col = files.indexOf(sq[0]);
      const row = ranks.indexOf(sq[1]);
      return { x: col + 0.5, y: row + 0.5 };
    },
    [files, ranks]
  );

  const tryExecuteMove = useCallback(
    (from: Square, to: Square) => {
      if (!interactive || !onMove || from === to) return false;
      const moves = chess.moves({ square: from, verbose: true });
      const match = moves.find((m) => m.to === to);
      if (!match) return false;
      const promo = match.promotion ? 'q' : '';
      onMove(`${from}${to}${promo}`);
      setSelected(null);
      setCircles(new Set());
      setArrows([]);
      return true;
    },
    [chess, interactive, onMove]
  );

  const clearAnnotations = () => {
    if (circles.size > 0) setCircles(new Set());
    if (arrows.length > 0) setArrows([]);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Clic derecho: iniciar círculo / flecha (estilo Lichess)
    if (e.button === 2) {
      const loc = locateSquare(e.clientX, e.clientY);
      rightDragStartRef.current = loc?.square || null;
      return;
    }

    // Solo botón primario o toque
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const loc = locateSquare(e.clientX, e.clientY);
    if (!loc || !loc.square) return;
    const sq = loc.square;

    clearAnnotations();

    // Modo coordenadas (sin piezas)
    if (onSquareClick) {
      e.preventDefault();
      onSquareClick(sq);
      return;
    }

    if (!interactive || hidePieces) return;

    e.preventDefault();

    const piece = chess.get(sq);
    const isOwnPiece = Boolean(piece && piece.color === chess.turn());

    // Si ya había una pieza seleccionada y el usuario da clic en un destino legal (no pieza propia)
    if (selected && selected !== sq && !isOwnPiece) {
      if (tryExecuteMove(selected, sq)) {
        return;
      }
      setSelected(null);
      return;
    }

    // Si el usuario toca una pieza del bando que juega: iniciar arrastre inmediato estilo Lichess
    if (isOwnPiece && piece) {
      const pieceKey = `${piece.color}${piece.type}`;
      const info = PIECE_FILE[pieceKey];
      if (!info) return;

      // Capturar el puntero en el contenedor para no perder eventos aunque el cursor salga del tablero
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
      // Clic en casilla vacía o pieza rival sin selección válida
      setSelected(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const loc = locateSquare(e.clientX, e.clientY);
    if (!loc) return;
    setHoverSq(loc.square);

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
    // Clic derecho: alternar círculo o flecha (estilo Lichess)
    if (e.button === 2 && rightDragStartRef.current) {
      const loc = locateSquare(e.clientX, e.clientY);
      const start = rightDragStartRef.current;
      rightDragStartRef.current = null;
      if (loc?.square) {
        if (loc.square === start) {
          setCircles((prev) => {
            const next = new Set(prev);
            if (next.has(start)) next.delete(start);
            else next.add(start);
            return next;
          });
        } else {
          setArrows((prev) => {
            const exists = prev.some((a) => a.from === start && a.to === loc.square);
            if (exists) return prev.filter((a) => !(a.from === start && a.to === loc.square));
            return [...prev, { from: start, to: loc.square! }];
          });
        }
      }
      return;
    }

    if (!drag) return;

    try {
      if (boardRef.current?.hasPointerCapture(e.pointerId)) {
        boardRef.current.releasePointerCapture(e.pointerId);
      }
    } catch {}

    const loc = locateSquare(e.clientX, e.clientY);
    const target = loc?.square;
    const { from, moved } = drag;
    setDrag(null);

    if (moved && target && target !== from) {
      // Intento de soltar tras arrastre
      if (!tryExecuteMove(from, target)) {
        // Si soltó en una casilla inválida, la pieza regresa y queda seleccionada (como en Lichess)
        setSelected(from);
      }
    }
    // Si fue solo un clic corto (no moved), se mantiene `selected` para que el siguiente clic mueva
  };

  const handlePointerCancel = () => {
    setDrag(null);
  };

  const handlePointerLeave = () => {
    if (!drag) setHoverSq(null);
  };

  const borderClass =
    feedback === 'correct'
      ? 'border-emerald-400 ring-4 ring-emerald-500/30'
      : feedback === 'wrong'
      ? 'border-red-500 ring-4 ring-red-500/30'
      : 'border-[#C5A46D]/70';

  return (
    <div
      className={`relative w-full max-w-[480px] mx-auto rounded-2xl border-2 bg-[#0F1D30] p-1.5 shadow-2xl transition-all select-none ${borderClass}`}
      style={{ WebkitTapHighlightColor: 'transparent', userSelect: 'none' }}
    >
      <div
        ref={boardRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerLeave}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-xl select-none touch-none outline-none ${
          drag?.moved ? 'cursor-grabbing' : interactive && !hidePieces ? 'cursor-pointer' : 'cursor-default'
        }`}
        style={{
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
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
            const isHint = hintSquare === sq;
            const isHighlighted = highlightSquares.includes(sq);
            const isKingCheck = inCheckTurn && cell?.type === 'k' && cell?.color === inCheckTurn;
            const isBeingDragged = drag?.from === sq && drag.moved;
            const isOwnMovable = Boolean(interactive && !hidePieces && cell && cell.color === chess.turn());
            const isCircled = circles.has(sq);

            // Color base del tablero intacto (#29466E / #EADECA)
            let bgClass = isDark ? 'bg-[#29466E]' : 'bg-[#EADECA]';
            if (isLast) bgClass = isDark ? 'bg-[#4D7557]' : 'bg-[#D9DC88]';
            if (isSelected) bgClass = isDark ? 'bg-[#7A6A3E]' : 'bg-[#DEC584]';
            if (isHint) bgClass = 'bg-amber-400';
            if (isHighlighted) bgClass = 'bg-emerald-500/80';

            return (
              <div
                key={sq}
                className={`relative flex items-center justify-center outline-none select-none ${bgClass} ${
                  rIdx === 0 && fIdx === 0 ? 'rounded-tl-xl' : ''
                } ${rIdx === 0 && fIdx === 7 ? 'rounded-tr-xl' : ''} ${
                  rIdx === 7 && fIdx === 0 ? 'rounded-bl-xl' : ''
                } ${rIdx === 7 && fIdx === 7 ? 'rounded-br-xl' : ''} ${
                  isOwnMovable && !drag?.moved ? 'hover:brightness-105' : ''
                }`}
              >
                {/* Brillo radial de jaque estilo Lichess */}
                {isKingCheck && (
                  <div
                    className="absolute inset-0 pointer-events-none z-0"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(255,0,0,0.95) 0%, rgba(231,0,0,0.85) 28%, rgba(169,0,0,0.35) 65%, rgba(158,0,0,0) 92%)',
                    }}
                  />
                )}

                {/* Halo al pasar pieza sobre casilla legal (estilo Lichess) */}
                {isHoveredTarget && (
                  <div className="absolute inset-0 bg-[#14551E]/35 pointer-events-none z-10" />
                )}

                {/* Círculo verde por clic derecho (estilo Lichess) */}
                {isCircled && (
                  <div className="absolute inset-[4%] rounded-full border-[3px] border-[#15781B]/85 pointer-events-none z-30" />
                )}

                {/* Coordenadas en las esquinas */}
                {showCoords && fIdx === 0 && (
                  <span
                    className={`absolute top-0.5 left-1 text-[9px] font-mono font-bold leading-none pointer-events-none z-10 ${
                      isDark ? 'text-[#EADECA]/85' : 'text-[#172B46]/85'
                    }`}
                  >
                    {r}
                  </span>
                )}
                {showCoords && rIdx === 7 && (
                  <span
                    className={`absolute bottom-0.5 right-1 text-[9px] font-mono font-bold leading-none pointer-events-none z-10 ${
                      isDark ? 'text-[#EADECA]/85' : 'text-[#172B46]/85'
                    }`}
                  >
                    {f}
                  </span>
                )}

                {/* Indicador de jugada legal estilo Lichess */}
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
                      background:
                        'radial-gradient(transparent 78%, rgba(20, 85, 30, 0.48) 80%)',
                    }}
                  />
                )}

                {/* Pieza estilo Lichess (cburnett) — fantasma sutil si se está arrastrando */}
                {!hidePieces && pieceInfo && (
                  <img
                    src={`/pieces/cburnett/${pieceInfo.file}.svg`}
                    alt={pieceInfo.name}
                    draggable={false}
                    className={`w-[88%] h-[88%] object-contain select-none pointer-events-none relative z-10 ${
                      isBeingDragged ? 'opacity-30' : 'opacity-100'
                    }`}
                    style={{
                      filter: isBeingDragged ? 'none' : 'drop-shadow(0 1px 1.5px rgba(0,0,0,0.32))',
                      userSelect: 'none',
                      WebkitUserDrag: 'none',
                    } as React.CSSProperties}
                  />
                )}
              </div>
            );
          })
        )}

        {/* Flechas SVG por clic derecho (estilo Lichess) */}
        {arrows.length > 0 && (
          <svg
            viewBox="0 0 8 8"
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
          >
            <defs>
              <marker
                id="alekhins-arrow-head"
                orient="auto"
                overflow="visible"
                markerWidth="4"
                markerHeight="4"
                refX="2.05"
                refY="2"
              >
                <path d="M0,0 V4 L3,2 Z" fill="#15781B" fillOpacity="0.82" />
              </marker>
            </defs>
            {arrows.map((a) => {
              const p1 = squareCenter(a.from);
              const p2 = squareCenter(a.to);
              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const len = Math.hypot(dx, dy) || 1;
              const endX = p2.x - (dx / len) * 0.25;
              const endY = p2.y - (dy / len) * 0.25;
              return (
                <line
                  key={`${a.from}-${a.to}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={endX}
                  y2={endY}
                  stroke="#15781B"
                  strokeWidth="0.16"
                  strokeOpacity="0.8"
                  strokeLinecap="round"
                  markerEnd="url(#alekhins-arrow-head)"
                />
              );
            })}
          </svg>
        )}

        {/* Pieza flotante arrastrada (sin caja rectangular, 100% estilo Lichess) */}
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
      </div>
    </div>
  );
}
