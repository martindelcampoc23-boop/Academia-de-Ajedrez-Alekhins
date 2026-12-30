'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Chess, type Square } from 'chess.js';

const PIECE_UNICODE: Record<string, { char: string; isWhite: boolean }> = {
  wp: { char: '♙', isWhite: true },
  wn: { char: '♘', isWhite: true },
  wb: { char: '♗', isWhite: true },
  wr: { char: '♖', isWhite: true },
  wq: { char: '♕', isWhite: true },
  wk: { char: '♔', isWhite: true },
  bp: { char: '♟', isWhite: false },
  bn: { char: '♞', isWhite: false },
  bb: { char: '♝', isWhite: false },
  br: { char: '♜', isWhite: false },
  bq: { char: '♛', isWhite: false },
  bk: { char: '♚', isWhite: false },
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
  const [selected, setSelected] = useState<Square | null>(null);
  const [dragFrom, setDragFrom] = useState<Square | null>(null);

  useEffect(() => {
    setSelected(null);
    setDragFrom(null);
  }, [fen]);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const legalTargets = useMemo(() => {
    if (!selected || !interactive || hidePieces) return new Set<string>();
    const moves = chess.moves({ square: selected, verbose: true });
    return new Set(moves.map((m) => m.to));
  }, [chess, selected, interactive, hidePieces]);

  const board = chess.board();
  const files = orientation === 'w' ? FILES : [...FILES].reverse();
  const ranks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const inCheckTurn = chess.inCheck() ? chess.turn() : null;

  const tryExecuteMove = (from: Square, to: Square) => {
    if (!interactive || !onMove) return false;
    const moves = chess.moves({ square: from, verbose: true });
    const match = moves.find((m) => m.to === to);
    if (!match) return false;
    const promo = match.promotion ? 'q' : '';
    onMove(`${from}${to}${promo}`);
    setSelected(null);
    return true;
  };

  const handleSquareClick = (sq: Square) => {
    if (onSquareClick) {
      onSquareClick(sq);
      return;
    }
    if (!interactive || hidePieces) return;

    if (selected) {
      if (selected === sq) {
        setSelected(null);
        return;
      }
      if (tryExecuteMove(selected, sq)) return;
    }

    const piece = chess.get(sq);
    if (piece && piece.color === chess.turn()) {
      setSelected(sq);
    } else {
      setSelected(null);
    }
  };

  const borderClass =
    feedback === 'correct'
      ? 'border-emerald-400 ring-4 ring-emerald-500/30'
      : feedback === 'wrong'
      ? 'border-red-500 ring-4 ring-red-500/30'
      : 'border-[#C5A46D]/70';

  return (
    <div
      className={`w-full max-w-[460px] mx-auto rounded-2xl overflow-hidden border-2 bg-[#0F1D30] p-1.5 shadow-2xl transition-all ${borderClass}`}
    >
      <div className="grid grid-cols-8 grid-rows-8 w-full aspect-square rounded-xl overflow-hidden select-none">
        {ranks.map((r, rIdx) =>
          files.map((f, fIdx) => {
            const sq = `${f}${r}` as Square;
            const origRankIdx = 8 - parseInt(r, 10);
            const origFileIdx = FILES.indexOf(f);
            const isDark = (origRankIdx + origFileIdx) % 2 === 1;
            const cell = board[origRankIdx]?.[origFileIdx];
            const pieceKey = cell ? `${cell.color}${cell.type}` : null;
            const pieceInfo = pieceKey ? PIECE_UNICODE[pieceKey] : null;

            const isSelected = selected === sq;
            const isLegal = legalTargets.has(sq);
            const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
            const isHint = hintSquare === sq;
            const isHighlighted = highlightSquares.includes(sq);
            const isKingCheck = inCheckTurn && cell?.type === 'k' && cell?.color === inCheckTurn;

            let bg = isDark ? 'bg-[#29466E]' : 'bg-[#EADECA]';
            if (isLast) bg = isDark ? 'bg-[#466B4F]' : 'bg-[#D6DA88]';
            if (isSelected) bg = 'bg-[#C5A46D]';
            if (isHint) bg = 'bg-amber-400';
            if (isHighlighted) bg = 'bg-emerald-500/80';
            if (isKingCheck) bg = 'bg-red-600/85';

            return (
              <div
                key={sq}
                onClick={() => handleSquareClick(sq)}
                draggable={Boolean(interactive && !hidePieces && cell && cell.color === chess.turn())}
                onDragStart={() => {
                  if (!interactive || hidePieces) return;
                  if (cell && cell.color === chess.turn()) {
                    setDragFrom(sq);
                    setSelected(sq);
                  }
                }}
                onDragOver={(e) => {
                  if (dragFrom) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragFrom) {
                    tryExecuteMove(dragFrom, sq);
                    setDragFrom(null);
                  }
                }}
                className={`relative flex items-center justify-center cursor-pointer transition-colors ${bg}`}
              >
                {showCoords && fIdx === 0 && (
                  <span
                    className={`absolute top-0.5 left-1 text-[9px] font-mono font-bold leading-none ${
                      isDark ? 'text-[#EADECA]/75' : 'text-[#172B46]/75'
                    }`}
                  >
                    {r}
                  </span>
                )}
                {showCoords && rIdx === 7 && (
                  <span
                    className={`absolute bottom-0.5 right-1 text-[9px] font-mono font-bold leading-none ${
                      isDark ? 'text-[#EADECA]/75' : 'text-[#172B46]/75'
                    }`}
                  >
                    {f}
                  </span>
                )}

                {/* Indicador de jugada legal */}
                {isLegal && !cell && (
                  <span className="w-3 h-3 rounded-full bg-[#0F1D30]/40 pointer-events-none" />
                )}
                {isLegal && cell && (
                  <span className="absolute inset-1 rounded-full border-[3px] border-[#0F1D30]/45 pointer-events-none" />
                )}

                {/* Pieza */}
                {!hidePieces && pieceInfo && (
                  <span
                    style={{
                      color: pieceInfo.isWhite ? '#FFFFFF' : '#0B1524',
                      textShadow: pieceInfo.isWhite
                        ? '0 1px 3px rgba(0,0,0,0.95), 0 0 1px #000'
                        : '0 0 2px rgba(255,255,255,0.6)',
                    }}
                    className="text-[28px] sm:text-[38px] leading-none font-serif select-none pointer-events-none"
                  >
                    {pieceInfo.char}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
