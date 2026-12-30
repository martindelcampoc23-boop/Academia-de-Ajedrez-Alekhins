import React from 'react';
import Link from 'next/link';
import {
  Award,
  Medal,
  Trophy,
  GraduationCap,
  Play,
  ArrowRight,
  Target,
  Users,
  Laptop,
  ShieldCheck,
  Clock,
} from 'lucide-react';

export function SuccessProofSection() {
  const milestones = [
    {
      badge: 'Olimpiada FIDE',
      title: 'Oro Olímpico Individual (Novi Sad 1990)',
      detail:
        '4 participaciones olímpicas representando a México (Salónica 1988, Novi Sad 1990, Manila 1992 y Elista 1998) y Peak Elo FIDE de 2485.',
      icon: Medal,
    },
    {
      badge: 'Formación Mundial',
      title: 'Podio Mundial Escolar Sub-12 (Panamá 2022)',
      detail:
        'Entrenador de Matías Martínez Flores, 3er Lugar en el Campeonato Mundial Escolar Sub-12, además de múltiples campeones nacionales juveniles.',
      icon: Trophy,
    },
    {
      badge: 'Selecciones Campeonas',
      title: 'Chihuahua, Tabasco y UNAM',
      detail:
        'Dirección técnica de selecciones estatales y universitarias campeonas nacionales, formando maestros titulados y atletas de alto rendimiento.',
      icon: GraduationCap,
    },
    {
      badge: 'Élite Internacional',
      title: 'Co-Campeón Senior US Masters (2021 y 2022)',
      detail:
        'Co-Campeón Senior en ambos eventos en Charlotte, EE. UU., sumado al bicampeonato internacional "Carlos Torre Repetto" y 3 Campeonatos Nacionales Abiertos.',
      icon: Award,
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Evalúa tu Nivel en 10 Minutos',
      desc: 'Resuelve un test con posiciones reales de tablero (o la evaluación completa con más preguntas) para diagnosticar tu punto de partida.',
      cta: 'Ir al Test Gratuito',
      href: '/evaluacion',
      icon: Target,
    },
    {
      num: '02',
      title: 'Elige Clases 1 a 1 o Grupos Amateur / Pro',
      desc: 'Entrenamiento personalizado 1 a 1 o nuestros grupos Amateur (-1800 Elo, 6:00 a 7:00 p. m.) y Pro (+1800 Elo, 7:30 a 8:30 p. m.) de martes a jueves en planes de 2 o 4 días.',
      cta: 'Ver Programas',
      href: '/programas',
      icon: Users,
    },
    {
      num: '03',
      title: 'Entrena en Vivo + Chessgora.com',
      desc: 'Tableros interactivos simultáneos, tareas semanales, análisis de partidas y seguimiento continuo en nuestra aula virtual.',
      cta: 'Ver Beneficios Chessgora',
      href: '#aula-virtual',
      icon: Laptop,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-[#FAF8F2] text-[#172B46] border-b border-[#D8CFBC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* BLOQUE A: CÓMO EMPEZAR EN 3 PASOS */}
        <div className="space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#A68750] block">
              Proceso de Admisión Claro
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-[#172B46]">
              ¿Cómo Comenzar tu Entrenamiento en 3 Pasos?
            </h2>
            <p className="text-sm text-[#5B6B82] leading-relaxed">
              Sin improvisaciones ni temarios genéricos. Cada alumno inicia con un diagnóstico claro para colocarse en el nivel exacto donde progresará más rápido.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-white rounded-2xl p-6 sm:p-7 border border-[#D8CFBC] shadow-sm hover:border-[#A68750] hover:shadow-lg transition flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-11 h-11 rounded-xl bg-[#172B46] text-[#C5A46D] flex items-center justify-center shadow">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-serif-editorial text-3xl font-extrabold text-[#D8CFBC]">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-serif-editorial text-lg font-bold text-[#172B46]">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5B6B82] leading-relaxed">{step.desc}</p>
                  </div>

                  <Link
                    href={step.href}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#172B46] hover:text-[#A68750] transition pt-2 border-t border-[#F5F2E9]"
                  >
                    <span>{step.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#A68750]" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        {/* BLOQUE B: RESULTADOS VERIFICADOS & MASTERCLASS ABIERTA */}
        <div className="space-y-10 pt-4 border-t border-[#D8CFBC]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#A68750] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Trayectoria Verificable FIDE &amp; FENAMAC
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-[#172B46]">
                Resultados Comprobados en Tableros Nacionales y Mundiales
              </h2>
            </div>
            <Link
              href="/roberto-martin-del-campo/curriculum"
              className="btn-navy-solid text-xs uppercase tracking-wider shrink-0"
            >
              Ver Palmarés Oficial →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {milestones.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="bg-white rounded-2xl p-6 border border-[#D8CFBC] shadow-sm space-y-3 hover:border-[#A68750] transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F5F2E9] text-[#A68750] border border-[#D8CFBC]">
                      {m.badge}
                    </span>
                    <Icon className="w-5 h-5 text-[#A68750]" />
                  </div>
                  <h3 className="font-serif-editorial text-base font-bold text-[#172B46] leading-snug">
                    {m.title}
                  </h3>
                  <p className="text-xs text-[#5B6B82] leading-relaxed">{m.detail}</p>
                </div>
              );
            })}
          </div>

          {/* Preview: Partidas del MI analizadas por GothamChess y GM Aagaard & GM Shankland */}
          <div className="rounded-3xl bg-[#172B46] text-[#FAF8F2] p-6 sm:p-10 border-2 border-[#C5A46D] shadow-2xl space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C5A46D] block">
                  Reconocimiento Internacional • Élite Mundial
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
                  Partidas del Maestro Analizadas por Grandes Maestros y GothamChess
                </h3>
                <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed font-light">
                  Descubre por qué figuras mundiales como Levy Rozman (GothamChess), el GM Jacob Aagaard y el GM Sam Shankland estudian y comentan las partidas del MI Roberto Martín del Campo Cárdenas.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  href="/videos"
                  className="btn-dorado text-xs uppercase font-extrabold py-3 px-6 inline-flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Ir a la Videoteca</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-[#0F1D30] border border-[#233F65] overflow-hidden">
                <div className="aspect-video bg-black">
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster="/maestro-roberto-tablero.jpg"
                    className="w-full h-full object-contain"
                  >
                    <source src="/videos/gothamchess-roberto.mp4" type="video/mp4" />
                    Tu navegador no soporta la reproducción de video HTML5.
                  </video>
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A46D] block">
                    Levy Rozman (GothamChess)
                  </span>
                  <h4 className="font-serif-editorial text-base font-bold text-white">
                    Una de las Mejores Partidas del MI Roberto Martín del Campo
                  </h4>
                </div>
              </div>

              <div className="rounded-2xl bg-[#0F1D30] border border-[#233F65] overflow-hidden">
                <div className="aspect-video bg-black">
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster="/videos/aagaard-shankland-poster.jpg"
                    className="w-full h-full object-contain"
                  >
                    <source src="/videos/aagaard-shankland-roberto.mp4" type="video/mp4" />
                    Tu navegador no soporta la reproducción de video HTML5.
                  </video>
                </div>
                <div className="p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A46D] block">
                    GM Jacob Aagaard &amp; GM Sam Shankland
                  </span>
                  <h4 className="font-serif-editorial text-base font-bold text-white">
                    Análisis de Posición del MI Roberto Martín del Campo
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

