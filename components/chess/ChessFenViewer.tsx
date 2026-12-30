'use client';

import React from 'react';

interface ChessFenViewerProps {
  fen: string;
  size?: 'sm' | 'md' | 'lg';
  caption?: string;
}

const PIECE_INFO: Record<string, { file: string; name: string }> = {
  K: { file: 'wK', name: 'Rey Blanco' },
  Q: { file: 'wQ', name: 'Dama Blanca' },
  R: { file: 'wR', name: 'Torre Blanca' },
  B: { file: 'wB', name: 'Alfil Blanco' },
  N: { file: 'wN', name: 'Caballo Blanco' },
  P: { file: 'wP', name: 'Peón Blanco' },
  k: { file: 'bK', name: 'Rey Negro' },
  q: { file: 'bQ', name: 'Dama Negra' },
  r: { file: 'bR', name: 'Torre Negra' },
  b: { file: 'bB', name: 'Alfil Negro' },
  n: { file: 'bN', name: 'Caballo Negro' },
  p: { file: 'bP', name: 'Peón Negro' },
};

export function ChessFenViewer({ fen, size = 'md', caption }: ChessFenViewerProps) {
  if (!fen || !fen.trim()) return null;

  const fenParts = fen.trim().split(' ');
  const position = fenParts[0];
  const turn = fenParts[1] === 'w' ? 'Blancas juegan' : 'Negras juegan';

  const rows = position.split('/');
  if (rows.length !== 8) return null;

  const board: (string | null)[][] = [];
  for (let r = 0; r < 8; r++) {
    const rowChars = rows[r];
    const currentRow: (string | null)[] = [];
    for (const ch of rowChars) {
      if (/\d/.test(ch)) {
        const empties = parseInt(ch, 10);
        for (let e = 0; e < empties; e++) currentRow.push(null);
      } else {
        currentRow.push(ch);
      }
    }
    board.push(currentRow);
  }

  const boardWidth = size === 'sm' ? 'max-w-[220px]' : size === 'lg' ? 'max-w-[440px]' : 'max-w-[340px]';

  return (
    <div className={`space-y-2 w-full ${boardWidth}`}>
      <div className="flex items-center justify-between text-[11px] font-mono text-[#C5A46D] px-1">
        <span className="font-bold flex items-center gap-1.5">
          <span className={`w-2.5 h-2.5 rounded-full ${fenParts[1] === 'w' ? 'bg-white' : 'bg-[#0F1D30] border border-[#C5A46D]'}`} />
          {turn}
        </span>
        <span className="text-[10px] text-[#C4CBD4] uppercase tracking-wider">Posición FEN</span>
      </div>

      <div className="relative rounded-xl overflow-hidden border-2 border-[#C5A46D]/70 shadow-xl bg-[#0F1D30] p-1.5 ring-1 ring-[#C5A46D]/30">
        <div className="grid grid-cols-8 grid-rows-8 w-full aspect-square border border-[#233F65] rounded-lg overflow-hidden">
          {board.map((row, rIdx) =>
            row.map((piece, cIdx) => {
              const isDark = (rIdx + cIdx) % 2 === 1;
              const info = piece ? PIECE_INFO[piece] : null;

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`flex items-center justify-center select-none relative transition-colors ${
                    isDark ? 'bg-[#233F65]' : 'bg-[#EADECA]'
                  }`}
                >
                  {cIdx === 0 && (
                    <span
                      className={`absolute top-0.5 left-0.5 text-[8px] font-mono leading-none opacity-70 font-bold pointer-events-none z-10 ${
                        isDark ? 'text-[#EADECA]' : 'text-[#172B46]'
                      }`}
                    >
                      {8 - rIdx}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span
                      className={`absolute bottom-0.5 right-0.5 text-[8px] font-mono leading-none opacity-70 font-bold pointer-events-none z-10 ${
                        isDark ? 'text-[#EADECA]' : 'text-[#172B46]'
                      }`}
                    >
                      {String.fromCharCode(97 + cIdx)}
                    </span>
                  )}

                  {info && (
                    <img
                      src={`/pieces/cburnett/${info.file}.svg`}
                      alt={info.name}
                      title={info.name}
                      draggable={false}
                      className="w-[88%] h-[88%] object-contain select-none pointer-events-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]"
                      style={{ userSelect: 'none', WebkitUserSelect: 'none', WebkitUserDrag: 'none' } as React.CSSProperties}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {caption && <p className="text-[11px] text-[#C4CBD4] italic text-center px-2">{caption}</p>}
    </div>
  );
}
