'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { X, Eraser, RotateCcw, FlipVertical, Trash2, Check, MousePointer2 } from 'lucide-react';

const START_POS = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';
const EMPTY_POS = '8/8/8/8/8/8/8/8';
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const PIECE_FILE: Record<string, string> = {
  K: 'wK',
  Q: 'wQ',
  R: 'wR',
  B: 'wB',
  N: 'wN',
  P: 'wP',
  k: 'bK',
  q: 'bQ',
  r: 'bR',
  b: 'bB',
  n: 'bN',
  p: 'bP',
};

const WHITE_PALETTE = ['K', 'Q', 'R', 'B', 'N', 'P'];
const BLACK_PALETTE = ['k', 'q', 'r', 'b', 'n', 'p'];

function fenToGrid(fen: string): (string | null)[][] {
  const pos = (fen || START_POS).trim().split(' ')[0];
  const rows = pos.split('/');
  if (rows.length !== 8) return fenToGrid(START_POS);
  return rows.map((row) => {
    const out: (string | null)[] = [];
    for (const ch of row) {
      if (/\d/.test(ch)) {
        for (let i = 0; i < parseInt(ch, 10); i++) out.push(null);
      } else if (PIECE_FILE[ch]) {
        out.push(ch);
      }
    }
    while (out.length < 8) out.push(null);
    return out.slice(0, 8);
  });
}

function gridToPosition(grid: (string | null)[][]): string {
  return grid
    .map((row) => {
      let s = '';
      let empty = 0;
      for (const cell of row) {
        if (!cell) empty++;
        else {
          if (empty > 0) {
            s += empty;
            empty = 0;
          }
          s += cell;
        }
      }
      if (empty > 0) s += empty;
      return s;
    })
    .join('/');
}

interface BoardEditorModalProps {
  open: boolean;
  initialFen: string;
  onClose: () => void;
  onApply: (fen: string) => void;
}

export function BoardEditorModal({ open, initialFen, onClose, onApply }: BoardEditorModalProps) {
  const [grid, setGrid] = useState<(string | null)[][]>(() => fenToGrid(initialFen));
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [castling, setCastling] = useState({ K: true, Q: true, k: true, q: true });
  const [orientation, setOrientation] = useState<'w' | 'b'>('w');
  const [tool, setTool] = useState<string>('Q'); // pieza FEN, 'erase' o 'move'
  const [pickedSquare, setPickedSquare] = useState<{ r: number; c: number } | null>(null);
  const [fenDraft, setFenDraft] = useState('');

  useEffect(() => {
    if (!open) return;
    const parts = (initialFen || `${START_POS} w KQkq - 0 1`).trim().split(' ');
    setGrid(fenToGrid(parts[0] || START_POS));
    setTurn(parts[1] === 'b' ? 'b' : 'w');
    const cr = parts[2] || '-';
    setCastling({
      K: cr.includes('K'),
      Q: cr.includes('Q'),
      k: cr.includes('k'),
      q: cr.includes('q'),
    });
    setPickedSquare(null);
  }, [open, initialFen]);

  const liveFen = useMemo(() => {
    const pos = gridToPosition(grid);
    const cr =
      `${castling.K ? 'K' : ''}${castling.Q ? 'Q' : ''}${castling.k ? 'k' : ''}${castling.q ? 'q' : ''}` || '-';
    return `${pos} ${turn} ${cr} - 0 1`;
  }, [grid, turn, castling]);

  useEffect(() => {
    setFenDraft(liveFen);
  }, [liveFen]);

  if (!open) return null;

  const files = orientation === 'w' ? FILES : [...FILES].reverse();
  const ranks = orientation === 'w' ? RANKS : [...RANKS].reverse();

  const handleSquareClick = (origR: number, origC: number) => {
    if (tool === 'erase') {
      setGrid((prev) => prev.map((row, r) => (r === origR ? row.map((v, c) => (c === origC ? null : v)) : row)));
      return;
    }

    if (tool === 'move') {
      if (!pickedSquare) {
        if (grid[origR][origC]) setPickedSquare({ r: origR, c: origC });
        return;
      }
      if (pickedSquare.r === origR && pickedSquare.c === origC) {
        setPickedSquare(null);
        return;
      }
      const moving = grid[pickedSquare.r][pickedSquare.c];
      setGrid((prev) =>
        prev.map((row, r) =>
          row.map((v, c) => {
            if (r === origR && c === origC) return moving;
            if (r === pickedSquare.r && c === pickedSquare.c) return null;
            return v;
          })
        )
      );
      setPickedSquare(null);
      return;
    }

    // Colocar pieza seleccionada (o borrar si ya está la misma pieza)
    setGrid((prev) =>
      prev.map((row, r) =>
        r === origR ? row.map((v, c) => (c === origC ? (v === tool ? null : tool) : v)) : row
      )
    );
  };

  const applyFenInput = () => {
    const parts = fenDraft.trim().split(' ');
    if (parts[0]?.split('/').length !== 8) return;
    setGrid(fenToGrid(parts[0]));
    setTurn(parts[1] === 'b' ? 'b' : 'w');
    const cr = parts[2] || '-';
    setCastling({
      K: cr.includes('K'),
      Q: cr.includes('Q'),
      k: cr.includes('k'),
      q: cr.includes('q'),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#172B46] border-2 border-[#C5A46D] rounded-3xl max-w-4xl w-full p-5 sm:p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#233F65] pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-widest font-bold text-[#C5A46D] block">
              Editor estilo Lichess • Sincronizado para toda la clase
            </span>
            <h2 className="font-serif-editorial text-xl font-bold text-white">Editar Posición del Tablero</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-[#0F1D30] text-[#C4CBD4] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Tablero editor con coordenadas por fuera */}
          <div className="md:col-span-7 space-y-3">
            {/* Paleta Negras */}
            <div className="flex flex-wrap gap-1.5 justify-center">
              {BLACK_PALETTE.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setTool(p);
                    setPickedSquare(null);
                  }}
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    tool === p
                      ? 'bg-[#C5A46D] border-white scale-105 shadow'
                      : 'bg-[#0F1D30] border-[#233F65] hover:border-[#C5A46D]'
                  }`}
                >
                  <img src={`/pieces/cburnett/${PIECE_FILE[p]}.svg`} alt={p} className="w-8 h-8 pointer-events-none" />
                </button>
              ))}
            </div>

            <div className="max-w-[390px] mx-auto rounded-2xl border-2 border-[#C5A46D]/70 bg-[#0F1D30] pt-2 pr-2 pb-1 pl-1">
              <div className="flex items-stretch">
                <div className="w-5 flex flex-col justify-around items-center text-[10px] font-mono font-bold text-[#C5A46D] select-none">
                  {ranks.map((r) => (
                    <span key={r}>{r}</span>
                  ))}
                </div>
                <div className="flex-1 grid grid-cols-8 grid-rows-8 aspect-square rounded-lg overflow-hidden border border-[#233F65] select-none">
                  {ranks.map((r) =>
                    files.map((f) => {
                      const origR = 8 - parseInt(r, 10);
                      const origC = FILES.indexOf(f);
                      const isDark = (origR + origC) % 2 === 1;
                      const piece = grid[origR]?.[origC];
                      const isPicked = pickedSquare?.r === origR && pickedSquare?.c === origC;
                      return (
                        <button
                          key={`${f}${r}`}
                          type="button"
                          onClick={() => handleSquareClick(origR, origC)}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            setGrid((prev) =>
                              prev.map((row, rr) => (rr === origR ? row.map((v, cc) => (cc === origC ? null : v)) : row))
                            );
                          }}
                          className={`relative flex items-center justify-center cursor-pointer ${
                            isPicked
                              ? 'bg-[#C5A46D]'
                              : isDark
                              ? 'bg-[#29466E] hover:brightness-110'
                              : 'bg-[#EADECA] hover:brightness-95'
                          }`}
                        >
                          {piece && (
                            <img
                              src={`/pieces/cburnett/${PIECE_FILE[piece]}.svg`}
                              alt={piece}
                              draggable={false}
                              className="w-[88%] h-[88%] object-contain pointer-events-none"
                            />
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
              <div className="flex pl-5 pt-1 text-[10px] font-mono font-bold text-[#C5A46D] select-none">
                {files.map((f) => (
                  <span key={f} className="flex-1 text-center">
                    {f}
                  </span>
                ))}
              </div>
            </div>

            {/* Paleta Blancas */}
            <div className="flex flex-wrap gap-1.5 justify-center">
              {WHITE_PALETTE.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setTool(p);
                    setPickedSquare(null);
                  }}
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer transition ${
                    tool === p
                      ? 'bg-[#C5A46D] border-white scale-105 shadow'
                      : 'bg-[#0F1D30] border-[#233F65] hover:border-[#C5A46D]'
                  }`}
                >
                  <img src={`/pieces/cburnett/${PIECE_FILE[p]}.svg`} alt={p} className="w-8 h-8 pointer-events-none" />
                </button>
              ))}
            </div>
          </div>

          {/* Controles derechos */}
          <div className="md:col-span-5 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTool('move');
                  setPickedSquare(null);
                }}
                className={`py-2.5 rounded-xl font-bold inline-flex items-center justify-center gap-1.5 border cursor-pointer ${
                  tool === 'move'
                    ? 'bg-[#C5A46D] text-[#0F1D30] border-[#C5A46D]'
                    : 'bg-[#0F1D30] text-white border-[#233F65]'
                }`}
              >
                <MousePointer2 className="w-3.5 h-3.5" /> Mover pieza
              </button>
              <button
                type="button"
                onClick={() => {
                  setTool('erase');
                  setPickedSquare(null);
                }}
                className={`py-2.5 rounded-xl font-bold inline-flex items-center justify-center gap-1.5 border cursor-pointer ${
                  tool === 'erase'
                    ? 'bg-red-600 text-white border-red-400'
                    : 'bg-[#0F1D30] text-red-300 border-[#233F65]'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" /> Borrar pieza
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setGrid(fenToGrid(START_POS))}
                className="py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Inicial
              </button>
              <button
                type="button"
                onClick={() => setGrid(fenToGrid(EMPTY_POS))}
                className="py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-red-500 text-red-300 font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Vaciar
              </button>
              <button
                type="button"
                onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                className="py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] hover:border-[#C5A46D] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <FlipVertical className="w-3.5 h-3.5" /> Girar
              </button>
            </div>

            {/* Turno */}
            <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] space-y-2">
              <span className="font-bold text-[#C5A46D] block uppercase text-[10px]">¿Quién juega?</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTurn('w')}
                  className={`py-2 rounded-lg font-bold cursor-pointer ${
                    turn === 'w' ? 'bg-white text-[#0F1D30]' : 'bg-[#172B46] text-[#9CA3AF]'
                  }`}
                >
                  ⚪ Blancas
                </button>
                <button
                  type="button"
                  onClick={() => setTurn('b')}
                  className={`py-2 rounded-lg font-bold cursor-pointer ${
                    turn === 'b' ? 'bg-[#0B1626] border border-[#C5A46D] text-white' : 'bg-[#172B46] text-[#9CA3AF]'
                  }`}
                >
                  ⚫ Negras
                </button>
              </div>
            </div>

            {/* Enroques */}
            <div className="p-3 rounded-xl bg-[#0F1D30] border border-[#233F65] space-y-2">
              <span className="font-bold text-[#C5A46D] block uppercase text-[10px]">Enroques disponibles</span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {(
                  [
                    ['K', 'Blancas O-O'],
                    ['Q', 'Blancas O-O-O'],
                    ['k', 'Negras O-O'],
                    ['q', 'Negras O-O-O'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="inline-flex items-center gap-1.5 cursor-pointer text-[#FAF8F2]">
                    <input
                      type="checkbox"
                      checked={castling[k]}
                      onChange={(e) => setCastling((prev) => ({ ...prev, [k]: e.target.checked }))}
                      className="accent-[#C5A46D]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* FEN bidireccional */}
            <div className="space-y-1.5">
              <span className="font-bold text-[#C5A46D] block uppercase text-[10px]">Cadena FEN</span>
              <div className="flex gap-1.5">
                <input
                  value={fenDraft}
                  onChange={(e) => setFenDraft(e.target.value)}
                  className="flex-1 px-2.5 py-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[10px] font-mono text-white outline-none focus:border-[#C5A46D]"
                />
                <button
                  type="button"
                  onClick={applyFenInput}
                  className="px-2.5 py-2 rounded-lg bg-[#0F1D30] border border-[#C5A46D]/60 text-[#C5A46D] font-bold cursor-pointer"
                >
                  Leer
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onApply(liveFen);
                onClose();
              }}
              className="btn-dorado w-full py-3.5 text-xs uppercase font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" /> Poner posición en la clase
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
