'use client';

import { useState, useEffect } from 'react';
import { X, Target, ChevronRight } from 'lucide-react';
import Link from 'next/link';

export function FloatingBanner() {
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const wasDismissed = sessionStorage.getItem('alekhins-banner-dismissed');
    if (wasDismissed) return;
    const t = setTimeout(() => setVisible(true), 3500);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    setVisible(false);
    setDismissed(true);
    sessionStorage.setItem('alekhins-banner-dismissed', '1');
  };

  if (dismissed || !visible) return null;

  return (
    <div className="hidden md:block fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl transition-all duration-500 ease-out">
      <div className="relative flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 rounded-2xl border border-[#C5A46D]/70 bg-gradient-to-r from-[#0F1D30]/95 via-[#172B46]/95 to-[#0F1D30]/95 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.7),0_0_30px_rgba(197,164,109,0.2)]">
        {/* Glow border animation */}
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#C5A46D]/10 to-transparent animate-pulse" />
        </div>

        {/* Icon */}
        <div className="shrink-0 w-10 h-10 rounded-full bg-[#C5A46D] flex items-center justify-center shadow-lg">
          <Target className="w-5 h-5 text-[#0F1D30]" />
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-[10px] sm:text-[11px] font-bold text-[#C5A46D] uppercase tracking-widest">
            Diagnóstico Pedagógico Gratuito
          </p>
          <p className="text-xs text-white leading-tight mt-0.5 truncate">
            Descubre tu nivel real y el programa ideal en 10 minutos.
          </p>
        </div>

        {/* CTA */}
        <Link
          href="/evaluacion"
          onClick={dismiss}
          className="shrink-0 inline-flex items-center gap-1 bg-[#C5A46D] hover:bg-[#D4B785] text-[#0F1D30] text-[11px] font-black uppercase tracking-wide px-3.5 py-2 rounded-lg transition-colors shadow-md"
        >
          Evaluar Nivel
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>

        {/* Close */}
        <button
          onClick={dismiss}
          className="shrink-0 p-1.5 rounded-full text-[#C5A46D]/70 hover:text-[#C5A46D] hover:bg-[#C5A46D]/10 transition-colors cursor-pointer"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
