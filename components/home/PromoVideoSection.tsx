import React from 'react';
import Link from 'next/link';
import { Film, Target, ArrowRight, PlayCircle, Download } from 'lucide-react';

export function PromoVideoSection() {
  return (
    <section className="py-16 md:py-20 bg-[#172B46] border-b border-[#233F65]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0F1D30] border border-[#C5A46D]/50 text-[#C5A46D] text-[11px] font-bold uppercase tracking-widest">
            <Film className="w-3.5 h-3.5" />
            <span>Video Institucional Oficial</span>
          </span>
          <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white">
            Conoce Academia Alekhins en 1 Minuto
          </h2>
          <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed">
            Nuestra metodología dirigida por el MI Roberto Martín del Campo, modalidades de entrenamiento, aula Chessgora y tienda oficial FIDE.
          </p>
        </div>

        <div className="rounded-3xl overflow-hidden border-2 border-[#C5A46D]/80 bg-[#0F1D30] shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_30px_rgba(197,164,109,0.18)]">
          <div className="aspect-video w-full bg-black">
            <video
              controls
              playsInline
              preload="metadata"
              poster="/videos/academia-alekhins-presentacion-poster.jpg"
              className="w-full h-full object-contain"
            >
              <source src="/videos/academia-alekhins-presentacion.mp4" type="video/mp4" />
              Tu navegador no soporta la reproducción de video HTML5.
            </video>
          </div>

          <div className="p-4 sm:p-6 bg-[#0F1D30] border-t border-[#233F65] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-[#C4CBD4] text-center sm:text-left">
              <PlayCircle className="w-4 h-4 text-[#C5A46D] shrink-0 hidden sm:block" />
              <span>Incluye audio narrado en español y subtítulos en pantalla.</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/evaluacion"
                className="btn-dorado text-xs uppercase font-extrabold py-2.5 px-5 inline-flex items-center gap-1.5"
              >
                <Target className="w-3.5 h-3.5" />
                <span>Evaluar Mi Nivel Gratis</span>
              </Link>
              <a
                href="/videos/academia-alekhins-presentacion.mp4"
                download="Academia-Alekhins-Presentacion.mp4"
                className="btn-navy-outline text-xs uppercase font-bold py-2.5 px-4 inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                <span>Descargar MP4</span>
              </a>
              <Link
                href="/videos"
                className="btn-navy-outline text-xs uppercase font-bold py-2.5 px-4 inline-flex items-center gap-1.5"
              >
                <span>Ver Más Videos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
