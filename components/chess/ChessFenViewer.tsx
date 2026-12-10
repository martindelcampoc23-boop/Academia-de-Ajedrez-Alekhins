'use client';

import React from 'react';

interface ChessFenViewerProps {
  fen: string;
  size?: 'sm' | 'md' | 'lg';
  caption?: string;
}

const PIECE_SYMBOLS: Record<string, { char: string; color: string; name: string }> = {
  K: { char: '♔', color: '#FFFFFF', name: 'Rey Blanco' },
  Q: { char: '♕', color: '#FFFFFF', name: 'Dama Blanca' },
  R: { char: '♖', color: '#FFFFFF', name: 'Torre Blanca' },
  B: { char: '♗', color: '#FFFFFF', name: 'Alfil Blanco' },
  N: { char: '♘', color: '#FFFFFF', name: 'Caballo Blanco' },
  P: { char: '♙', color: '#FFFFFF', name: 'Peón Blanco' },
  k: { char: '♚', color: '#0F1D30', name: 'Rey Negro' },
  q: { char: '♛', color: '#0F1D30', name: 'Dama Negra' },
  r: { char: '♜', color: '#0F1D30', name: 'Torre Negra' },
  b: { char: '♝', color: '#0F1D30', name: 'Alfil Negro' },
  n: { char: '♞', color: '#0F1D30', name: 'Caballo Negro' },
  p: { char: '♟', color: '#0F1D30', name: 'Peón Negro' },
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

  const cellSize = size === 'sm' ? 'w-6 h-6 text-sm' : size === 'lg' ? 'w-12 h-12 text-2xl' : 'w-9 h-9 text-xl';
  const boardWidth = size === 'sm' ? 'max-w-[220px]' : size === 'lg' ? 'max-w-[420px]' : 'max-w-[320px]';

  return (
    <div className={`space-y-2 ${boardWidth}`}>
      <div className="flex items-center justify-between text-[11px] font-mono text-[#C5A46D] px-1">
        <span className="font-bold flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${fenParts[1] === 'w' ? 'bg-white' : 'bg-[#0F1D30] border border-[#C5A46D]'}`} />
          {turn}
        </span>
        <span className="text-[10px] text-[#C4CBD4] uppercase tracking-wider">Posición FEN</span>
      </div>

      <div className="relative rounded-xl overflow-hidden border-2 border-[#C5A46D]/70 shadow-xl bg-[#0F1D30] p-1.5 ring-1 ring-[#C5A46D]/30">
        <div className="grid grid-cols-8 grid-rows-8 w-full aspect-square border border-[#233F65] rounded-lg overflow-hidden">
          {board.map((row, rIdx) =>
            row.map((piece, cIdx) => {
              const isDark = (rIdx + cIdx) % 2 === 1;
              const pieceInfo = piece ? PIECE_SYMBOLS[piece] : null;

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`flex items-center justify-center font-bold select-none relative transition-colors ${
                    isDark ? 'bg-[#233F65] text-[#FAF8F2]' : 'bg-[#EADECA] text-[#172B46]'
                  }`}
                >
                  {cIdx === 0 && (
                    <span
                      className={`absolute top-0.5 left-0.5 text-[8px] font-mono leading-none opacity-65 font-bold ${
                        isDark ? 'text-[#C5A46D]' : 'text-[#172B46]'
                      }`}
                    >
                      {8 - rIdx}
                    </span>
                  )}
                  {rIdx === 7 && (
                    <span
                      className={`absolute bottom-0.5 right-0.5 text-[8px] font-mono leading-none opacity-65 font-bold ${
                        isDark ? 'text-[#C5A46D]' : 'text-[#172B46]'
                      }`}
                    >
                      {String.fromCharCode(97 + cIdx)}
                    </span>
                  )}

                  {pieceInfo && (
                    <span
                      title={pieceInfo.name}
                      style={{
                        color: pieceInfo.color,
                        textShadow:
                          pieceInfo.color === '#FFFFFF'
                            ? '0 1px 3px rgba(0,0,0,0.9), 0 0 1px #000'
                            : '0 0 2px rgba(255,255,255,0.75)',
                      }}
                      className={`${cellSize} flex items-center justify-center cursor-default transform hover:scale-110 transition-transform leading-none font-serif select-none`}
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

      {caption && <p className="text-[11px] text-[#C4CBD4] italic text-center px-2">{caption}</p>}
    </div>
  );
}
