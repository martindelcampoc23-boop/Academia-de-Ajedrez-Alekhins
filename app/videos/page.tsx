'use client';

import React, { useState } from 'react';
import {
  Play,
  Clock,
  ExternalLink,
  Crown,
  Target,
  Download,
} from 'lucide-react';
import Link from 'next/link';

interface VideoItem {
  id: string;
  title: string;
  slug: string;
  thumbnail: string;
  instructorName: string;
  categoryId: string;
  category?: { name: string; slug: string };
  level: string;
  durationMinutes: number;
  description: string;
  tags: string;
  videoUrl: string;
  isPremium: boolean;
}

const VIDEOS_CATALOG: VideoItem[] = [
  {
    id: 'v-presentacion-academia',
    title: 'Video Institucional: Conoce Academia Alekhins & Metodología FIDE',
    slug: 'video-institucional-academia-alekhins',
    thumbnail: '/videos/academia-alekhins-presentacion-poster.jpg',
    instructorName: 'MI Roberto Martín del Campo',
    categoryId: 'clases-magistrales',
    category: { name: 'Institucional & Clases', slug: 'clases-magistrales' },
    level: 'Todos los Niveles',
    durationMinutes: 1,
    description:
      'Presentación oficial con narración en español: trayectoria olímpica del MI Roberto Martín del Campo, programas formativos desde 6 años, clases 1 a 1, Chessgora.com y tienda reglamentaria FIDE.',
    tags: 'institucional, presentacion, academia alekhins, chessgora',
    videoUrl: '/videos/academia-alekhins-presentacion.mp4',
    isPremium: false,
  },
  {
    id: 'v-gothamchess-roberto',
    title: 'Una de las Mejores Partidas del MI Roberto Martín del Campo — Analizada por GothamChess (Levy Rozman)',
    slug: 'partida-roberto-martin-del-campo-analizada-por-gothamchess',
    thumbnail: '/maestro-roberto-tablero.jpg',
    instructorName: 'Levy Rozman (GothamChess) • Partida del MI Roberto Martín del Campo',
    categoryId: 'clases-magistrales',
    category: { name: 'Clases Magistrales & En Vivo', slug: 'clases-magistrales' },
    level: 'Todos los Niveles',
    durationMinutes: 2,
    description:
      'El creador y streamer de ajedrez más grande del mundo, Levy Rozman (GothamChess), analiza una de las partidas más brillantes del Maestro Internacional Roberto Martín del Campo Cárdenas.',
    tags: 'gothamchess, levi rozman, roberto martin del campo, partida magistral, analisis',
    videoUrl: '/videos/gothamchess-roberto.mp4',
    isPremium: false,
  },
  {
    id: 'v-aagaard-shankland-roberto',
    title: 'GM Jacob Aagaard y GM Sam Shankland Analizan una Posición del MI Roberto Martín del Campo',
    slug: 'aagaard-shankland-analizan-posicion-roberto-martin-del-campo',
    thumbnail: '/videos/aagaard-shankland-poster.jpg',
    instructorName: 'GM Jacob Aagaard & GM Sam Shankland • MI Roberto Martín del Campo',
    categoryId: 'clases-magistrales',
    category: { name: 'Clases Magistrales & En Vivo', slug: 'clases-magistrales' },
    level: 'Todos los Niveles',
    durationMinutes: 2,
    description:
      'Los Grandes Maestros Jacob Aagaard (autor de la serie Gran Maestro) y Sam Shankland (Campeón de EE. UU. y Olímpico) analizan una brillante posición del Maestro Internacional Roberto Martín del Campo Cárdenas.',
    tags: 'jacob aagaard, sam shankland, roberto martin del campo, gran maestro, analisis',
    videoUrl: '/videos/aagaard-shankland-roberto.mp4',
    isPremium: false,
  },
  {
    id: 'v-calculo-variantes',
    title: 'Cómo Calcular Variantes Largas sin Cometer Errores Tácticos',
    slug: 'como-calcular-variantes-largas',
    thumbnail: '/apertura italiana.jpg',
    instructorName: 'MI Roberto Martín del Campo',
    categoryId: 'tactica',
    category: { name: 'Táctica y Cálculo', slug: 'tactica' },
    level: 'Intermedio / Avanzado',
    durationMinutes: 48,
    description:
      'El MI Roberto Martín del Campo desglosa el método de las jugadas candidatas, cómo organizar el árbol de cálculo mental y cómo prevenir despistes en partidas de torneo oficial.',
    tags: 'táctica, cálculo, combinaciones, maestría',
    videoUrl: 'https://www.youtube.com/watch?v=EvJB7hol9JA',
    isPremium: false,
  },
  {
    id: 'v-siciliana-najdorf',
    title: 'Dominando la Defensa Siciliana Variante Najdorf',
    slug: 'dominando-la-defensa-siciliana-najdorf',
    thumbnail: '/disculpen_las_aperturas_2.jpg',
    instructorName: 'MI Roberto Martín del Campo',
    categoryId: 'aperturas',
    category: { name: 'Aperturas y Repertorio', slug: 'aperturas' },
    level: 'Avanzado',
    durationMinutes: 62,
    description:
      'Estructuras de peones clave, ideas temáticas de ruptura d5 y f5, contraataque por la columna c abierta y profilaxis de las piezas negras frente al Ataque Inglés y 6.Ag5.',
    tags: 'aperturas, siciliana, najdorf, e4',
    videoUrl: 'https://www.youtube.com/watch?v=EvJB7hol9JA',
    isPremium: false,
  },
  {
    id: 'v-finales-torres',
    title: 'Técnica de Finales Prácticos: Torres y Peones en Competición',
    slug: 'tecnica-finales-practicos-torres',
    thumbnail: '/713QtLhmJiL._AC_SX679_.jpg',
    instructorName: 'MI Roberto Martín del Campo',
    categoryId: 'finales',
    category: { name: 'Finales y Técnica', slug: 'finales' },
    level: 'Intermedio',
    durationMinutes: 55,
    description:
      'Aprende a ganar finales con pequeña ventaja y a salvar partidas inferiores con la técnica de Lucena y Philidor explicadas de forma práctica por un medallista olímpico.',
    tags: 'finales, torres, tarrasch, philidor',
    videoUrl: 'https://www.youtube.com/watch?v=EvJB7hol9JA',
    isPremium: false,
  },
];

export default function VideosPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const getYouTubeEmbedUrl = (url: string) => {
    try {
      let videoId = 'EvJB7hol9JA';
      if (url.includes('v=')) {
        videoId = url.split('v=')[1].split('&')[0];
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1].split('?')[0];
      } else if (url.includes('embed/')) {
        videoId = url.split('embed/')[1].split('?')[0];
      }

      let startParam = '';
      if (url.includes('t=')) {
        const timePart = url.split('t=')[1].replace('s', '');
        if (timePart) startParam = `&start=${parseInt(timePart, 10)}`;
      }

      return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1${startParam}`;
    } catch {
      return 'https://www.youtube-nocookie.com/embed/EvJB7hol9JA?rel=0';
    }
  };

  const filteredVideos =
    selectedCategory === 'all'
      ? VIDEOS_CATALOG
      : VIDEOS_CATALOG.filter((v) => v.category?.slug === selectedCategory);

  const featuredVideo = VIDEOS_CATALOG[0];
  const currentPlaying = activeVideo || featuredVideo;

  return (
    <div className="min-h-screen bg-[#0F1D30] text-[#FAF8F2] py-12 md:py-16 selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        {/* Header */}
        <div className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#172B46] border border-[#C5A46D]/50 text-[#C5A46D] text-xs font-bold uppercase tracking-widest shadow-md">
            <Crown className="w-3.5 h-3.5 text-[#C5A46D]" />
            <span>Cátedra en Video &amp; Clases Abiertas</span>
          </div>
          <h1 className="font-serif-editorial text-3xl md:text-5xl font-bold text-white tracking-tight">
            Videoteca del Maestro Roberto Martín del Campo
          </h1>
          <p className="text-sm text-[#C4CBD4] leading-relaxed font-light">
            Accede a lecciones magistrales, análisis de partidas de élite y sesiones públicas completas para evaluar nuestra metodología antes de inscribirte.
          </p>
        </div>

        {/* REPRODUCTOR DESTACADO */}
        <section className="bg-[#172B46] border-2 border-[#C5A46D]/70 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(197,164,109,0.18)] relative">
          <div className="p-4 sm:p-6 bg-gradient-to-r from-[#1C3454] to-[#172B46] border-b border-[#233F65] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-widest text-[#C5A46D] flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                Sesión Destacada • Reproductor Web Integrado
              </span>
              <h2 className="font-serif-editorial text-xl sm:text-2xl font-bold text-white">
                {currentPlaying.title}
              </h2>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="px-3 py-1 rounded-full bg-[#0F1D30] border border-[#233F65] text-xs font-mono text-[#C5A46D] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C5A46D]" />
                {currentPlaying.durationMinutes >= 60
                  ? `${Math.floor(currentPlaying.durationMinutes / 60)}h (${currentPlaying.durationMinutes} min)`
                  : `${currentPlaying.durationMinutes} min`}
              </span>
              {activeVideo && activeVideo.slug !== featuredVideo.slug && (
                <button
                  type="button"
                  onClick={() => setActiveVideo(featuredVideo)}
                  className="text-xs text-[#C5A46D] hover:underline font-semibold cursor-pointer"
                >
                  ← Volver al video destacado
                </button>
              )}
            </div>
          </div>

          {/* Video Player: Local MP4 o YouTube Embed */}
          <div className="aspect-video w-full bg-black relative">
            {currentPlaying.videoUrl.endsWith('.mp4') ? (
              <video
                key={currentPlaying.videoUrl}
                controls
                playsInline
                preload="metadata"
                poster={currentPlaying.thumbnail}
                className="w-full h-full object-contain"
              >
                <source src={currentPlaying.videoUrl} type="video/mp4" />
                Tu navegador no soporta la reproducción de video HTML5.
              </video>
            ) : (
              <iframe
                src={getYouTubeEmbedUrl(currentPlaying.videoUrl)}
                title={currentPlaying.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="w-full h-full border-0"
              />
            )}
          </div>

          {/* Metadata de la clase */}
          <div className="p-6 bg-[#0F1D30] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#233F65] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#172B46] border border-[#C5A46D] flex items-center justify-center text-[#C5A46D] font-serif font-bold">
                  MI
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{currentPlaying.instructorName}</p>
                  <p className="text-xs text-[#9CA3AF]">Maestro Internacional FIDE • Medallista de Oro Olímpico</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/evaluacion"
                  className="btn-dorado text-xs uppercase font-extrabold py-2.5 px-4 inline-flex items-center gap-1.5"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>Evaluar Mi Nivel Gratis</span>
                </Link>
                <Link
                  href="/programas"
                  className="btn-navy-outline text-xs uppercase font-bold py-2.5 px-4 inline-flex items-center gap-1.5"
                >
                  <Crown className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Ver Programas</span>
                </Link>
                {currentPlaying.videoUrl.endsWith('.mp4') ? (
                  <a
                    href={currentPlaying.videoUrl}
                    download="Academia-Alekhins-Presentacion.mp4"
                    className="btn-navy-outline text-xs uppercase font-bold py-2.5 px-4 inline-flex items-center gap-1.5"
                    title="Descargar video MP4"
                  >
                    <Download className="w-3.5 h-3.5 text-[#C5A46D]" />
                    <span>Descargar MP4</span>
                  </a>
                ) : (
                  <a
                    href={currentPlaying.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-lg bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] text-[#C5A46D] text-xs transition"
                    title="Abrir en YouTube"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed">{currentPlaying.description}</p>
          </div>
        </section>

        {/* Selector de Categorías */}
        <div className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#233F65] pb-4">
            <div>
              <h3 className="font-serif-editorial text-2xl font-bold text-white">
                Más Clases &amp; Lecciones Disponibles
              </h3>
              <p className="text-xs text-[#9CA3AF]">
                Haz clic en cualquier clase para reproducirla instantáneamente en el visor principal.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'Todos los Videos' },
                { id: 'clases-magistrales', label: 'Clases Magistrales' },
                { id: 'tactica', label: 'Táctica & Cálculo' },
                { id: 'aperturas', label: 'Aperturas' },
                { id: 'finales', label: 'Finales' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#C5A46D] text-[#0F1D30] shadow-md'
                      : 'bg-[#172B46] border border-[#233F65] text-[#C4CBD4] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Video Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => {
              const isPlaying = currentPlaying.slug === video.slug;
              return (
                <div
                  key={video.id}
                  onClick={() => {
                    setActiveVideo(video);
                    window.scrollTo({ top: 180, behavior: 'smooth' });
                  }}
                  className={`group bg-[#172B46] border rounded-2xl overflow-hidden p-4 space-y-4 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:scale-[1.01] ${
                    isPlaying
                      ? 'border-[#C5A46D] shadow-lg shadow-[#C5A46D]/20 ring-1 ring-[#C5A46D]'
                      : 'border-[#233F65] hover:border-[#C5A46D]/60'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="aspect-video bg-[#0F1D30] rounded-xl overflow-hidden relative border border-[#233F65]">
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-[#0F1D30]/40 group-hover:bg-[#0F1D30]/20 flex items-center justify-center transition">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${
                            isPlaying ? 'bg-emerald-500 text-[#0F1D30]' : 'bg-[#C5A46D] text-[#0F1D30]'
                          }`}
                        >
                          <Play className="w-5 h-5 ml-0.5 fill-current" />
                        </div>
                      </div>

                      <span className="absolute bottom-2 right-2 bg-[#0F1D30]/90 text-white text-[10px] font-mono px-2 py-0.5 rounded flex items-center gap-1 border border-[#233F65]">
                        <Clock className="w-3 h-3 text-[#C5A46D]" />
                        {video.durationMinutes} min
                      </span>

                      {isPlaying && (
                        <span className="absolute top-2 left-2 bg-[#0F1D30]/95 text-emerald-400 border border-emerald-500/60 text-[10px] font-bold px-2 py-0.5 rounded">
                          ● Reproduciendo
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] text-[#C5A46D] uppercase font-bold tracking-wider">
                        {video.category?.name || 'Ajedrez'} • {video.level}
                      </span>
                      <h4 className="font-serif-editorial text-base font-bold text-white group-hover:text-[#C5A46D] transition line-clamp-2 mt-1">
                        {video.title}
                      </h4>
                    </div>

                    <p className="text-xs text-[#C4CBD4] line-clamp-2 leading-relaxed">{video.description}</p>
                  </div>

                  <div className="pt-3 border-t border-[#233F65] flex items-center justify-between text-xs">
                    <span className="text-[#C5A46D] font-semibold flex items-center gap-1">
                      <Play className="w-3.5 h-3.5" />
                      <span>{isPlaying ? 'Viendo ahora' : 'Reproducir Lección'}</span>
                    </span>
                    <span className="text-[#9CA3AF] text-[11px]">{video.instructorName}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
