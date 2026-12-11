'use client';

import React from 'react';
import { Laptop, ExternalLink } from 'lucide-react';

export function ChessgoraFloatingButton() {
  return (
    <a
      href="https://chessgora.com"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Ir a Chessgora.com"
      className="fixed bottom-24 right-4 sm:right-6 z-50 flex items-center gap-2 bg-[#0F1D30]/95 hover:bg-[#172B46] text-[#FAF8F2] border-2 border-[#C5A46D] hover:border-[#D4B785] font-bold px-4 py-2.5 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(197,164,109,0.2)] backdrop-blur-md transition-all duration-300 hover:scale-105 group"
    >
      <span className="w-6 h-6 rounded-full bg-[#C5A46D] text-[#0F1D30] flex items-center justify-center shrink-0">
        <Laptop className="w-3.5 h-3.5" />
      </span>
      <span className="text-xs tracking-wide whitespace-nowrap">
        Ir a <strong className="text-[#C5A46D]">Chessgora</strong>
      </span>
      <ExternalLink className="w-3.5 h-3.5 text-[#C5A46D] opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
    </a>
  );
}
