'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Crown,
  Award,
  Users,
  Clock,
  Calendar,
  CheckCircle,
  ArrowRight,
  MessageCircle,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '525525350012';

type PlanChoice = '2d' | '4d';

export function ModalidadesSection() {
  const [amateurPlan, setAmateurPlan] = useState<PlanChoice>('2d');
  const [proPlan, setProPlan] = useState<PlanChoice>('2d');

  const getWhatsappUrl = (programa: string, precio: string) => {
    const text = `Hola Maestro Roberto Martín del Campo, deseo inscribirme al ${programa} en Academia Alekhins (${precio}).`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="modalidades" className="py-16 md:py-24 bg-[#172B46] border-b border-[#233F65] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Cabecera */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C5A46D] block">
            Modalidades de Formación
          </span>
          <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white">
            Clases Personalizadas &amp; 2 Grupos Oficiales
          </h2>
          <p className="text-sm text-[#C4CBD4] leading-relaxed">
            Elige entre atención individual 1 a 1 o nuestros 2 grupos de entrenamiento (martes a jueves), cada uno con plan de 2 días (a elegir entre mar–jue) o 4 días (3 clases mar–jue + 1 sesión semanal de práctica y análisis) con acceso a Chessgora.com.
          </p>
          <div className="inline-flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#C5A46D] font-semibold pt-1">
            <span className="inline-flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Cupos limitados por grupo</span>
            <span>•</span>
            <span>Sin plazos forzosos</span>
            <span>•</span>
            <span>Acceso inmediato a Chessgora.com</span>
          </div>
        </div>

        {/* Grid de 3 Modalidades */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* =========================================================
              1. ENTRENAMIENTO PERSONALIZADO 1 A 1
          ========================================================= */}
          <div className="bg-[#0F1D30] rounded-3xl p-6 sm:p-8 border-2 border-[#C5A46D] flex flex-col justify-between space-y-6 shadow-2xl relative hover:border-[#DFCBA0] transition-all duration-300">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
                  <Crown className="w-4 h-4" /> Clases 1 a 1
                </span>
                <span className="bg-[#C5A46D] text-[#0F1D30] text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow">
                  Recomendado
                </span>
              </div>

              <div>
                <h3 className="font-serif-editorial text-2xl font-bold text-white">
                  ENTRENAMIENTO PERSONALIZADO
                </h3>
                <p className="text-xs text-[#C5A46D] font-semibold mt-0.5">
                  Tu entrenamiento. Tu ritmo. Tus objetivos.
                </p>
              </div>

              <p className="text-xs text-[#C4CBD4] leading-relaxed">
                Programa individual impartido directamente por el <strong>Maestro Internacional Roberto Martín del Campo Cárdenas</strong>. Preparación adaptada a tu estilo, nivel y metas competitivas.
              </p>

              <div className="border-t border-[#233F65] pt-4 space-y-2">
                <div className="p-3 rounded-xl bg-[#172B46] border border-[#C5A46D]/60 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-[#C5A46D]">
                      Paquete de 10 sesiones
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0F1D30] text-[#FAF8F2] border border-[#233F65]">
                      60 min c/u
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#C5A46D]">$5,000 MXN</span>
                    <span className="text-xs text-[#9CA3AF]">($500 MXN / sesión)</span>
                  </div>
                </div>

                <div className="px-3 py-2 rounded-xl bg-[#0F1D30] border border-[#233F65] flex items-center justify-between text-xs">
                  <span className="text-[#C4CBD4]">Sesión individual:</span>
                  <strong className="text-white font-bold">$600 MXN / hora</strong>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#FAF8F2]">
                <strong className="text-[#C5A46D] block font-semibold uppercase text-[11px] tracking-wide">
                  Incluye:
                </strong>
                <ul className="space-y-1.5 text-[#C4CBD4]">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Sesiones individuales de 60 minutos en vivo.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Plan de entrenamiento personalizado a largo plazo.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Análisis y corrección profunda de partidas.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Acceso a la plataforma Chessgora.com.
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={getWhatsappUrl('Entrenamiento Personalizado 1 a 1', '$5,000 MXN')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dorado w-full text-center text-xs uppercase font-extrabold py-3.5 flex items-center justify-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>SOLICITAR CLASES 1 A 1</span>
              </a>
              <Link
                href="/clases-personalizadas"
                className="text-center text-xs text-[#C5A46D] hover:underline block font-semibold pt-1"
              >
                Ver detalles completos y formulario de PGN →
              </Link>
            </div>
          </div>

          {/* =========================================================
              2. GRUPO AMATEUR (< 1800 ELO)
          ========================================================= */}
          <div className="bg-[#0F1D30] rounded-3xl p-6 sm:p-8 border border-[#233F65] flex flex-col justify-between space-y-6 shadow-xl hover:border-[#C5A46D] transition-all duration-300">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> Menos de 1800 Elo
                </span>
                <span className="bg-[#172B46] text-[#C5A46D] border border-[#C5A46D]/60 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                  Rating &lt; 1800
                </span>
              </div>

              <div>
                <h3 className="font-serif-editorial text-2xl font-bold text-white">GRUPO AMATEUR</h3>
                <p className="text-xs text-[#C5A46D] font-semibold mt-0.5">
                  Recomendado para jugadores con rating aprox. menor a 1800.
                </p>
              </div>

              <p className="text-xs text-[#C4CBD4] leading-relaxed">
                Entrenamiento grupal diseñado para consolidar fundamentos, visión táctica, repertorio práctico y planes de medio juego sin errores típicos.
              </p>

              {/* Horario y 2 Planes */}
              <div className="p-3.5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3 text-xs">
                <div className="flex items-center justify-between text-[#C4CBD4]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" /> Martes a jueves
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#C5A46D]" /> 6:00 a 7:00 p. m.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAmateurPlan('2d')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      amateurPlan === '2d'
                        ? 'bg-[#0F1D30] border-[#C5A46D] ring-1 ring-[#C5A46D]'
                        : 'bg-[#0F1D30]/60 border-[#233F65] hover:border-[#C5A46D]/50'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold text-[#C4CBD4] block">2 días / semana</span>
                    <strong className="text-lg font-extrabold text-[#C5A46D]">$399 MXN</strong>
                    <span className="text-[10px] text-[#9CA3AF] block">al mes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAmateurPlan('4d')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      amateurPlan === '4d'
                        ? 'bg-[#0F1D30] border-[#C5A46D] ring-1 ring-[#C5A46D]'
                        : 'bg-[#0F1D30]/60 border-[#233F65] hover:border-[#C5A46D]/50'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold text-[#C4CBD4] block">4 días / semana</span>
                    <strong className="text-lg font-extrabold text-[#C5A46D]">$799 MXN</strong>
                    <span className="text-[10px] text-[#9CA3AF] block">al mes</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#FAF8F2]">
                <strong className="text-[#C5A46D] block font-semibold uppercase text-[11px] tracking-wide">
                  Incluye:
                </strong>
                <ul className="space-y-1.5 text-[#C4CBD4]">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                    {amateurPlan === '2d'
                      ? '2 clases en vivo a elegir (mar–jue), 6:00 a 7:00 p. m.'
                      : '3 clases en vivo (mar–jue) + 1 sesión de práctica y análisis.'}
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Táctica, aperturas y estrategia sólida.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Sin plazos forzosos.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Acceso a la plataforma Chessgora.com.
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={getWhatsappUrl(
                  `Grupo Amateur (Plan ${amateurPlan === '2d' ? '2 días/semana' : '4 días/semana'})`,
                  amateurPlan === '2d' ? '$399 MXN/mes' : '$799 MXN/mes'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dorado w-full text-center text-xs uppercase font-extrabold py-3.5 flex items-center justify-center gap-2 shadow"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  INSCRIBIRME ({amateurPlan === '2d' ? '2 DÍAS • $399/MES' : '4 DÍAS • $799/MES'})
                </span>
              </a>
              <form action="/api/checkout/subscription" method="POST">
                <input type="hidden" name="planId" value={`grupo-amateur-${amateurPlan}`} />
                <button
                  type="submit"
                  className="btn-navy-outline w-full text-center text-[11px] uppercase font-bold py-2.5 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Pagar con tarjeta en línea</span>
                </button>
              </form>
              <Link
                href="/programas#grupo-amateur"
                className="text-center text-xs text-[#C4CBD4] hover:text-[#C5A46D] block font-semibold pt-1"
              >
                Ver temario completo del Grupo Amateur →
              </Link>
            </div>
          </div>

          {/* =========================================================
              3. GRUPO PRO (> 1800 ELO)
          ========================================================= */}
          <div className="bg-[#0F1D30] rounded-3xl p-6 sm:p-8 border border-[#233F65] flex flex-col justify-between space-y-6 shadow-xl hover:border-[#C5A46D] transition-all duration-300">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C5A46D] flex items-center gap-1.5">
                  <Award className="w-4 h-4" /> Más de 1800 Elo
                </span>
                <span className="bg-[#172B46] text-[#C5A46D] border border-[#C5A46D]/60 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
                  Rating &gt; 1800
                </span>
              </div>

              <div>
                <h3 className="font-serif-editorial text-2xl font-bold text-white">GRUPO PRO</h3>
                <p className="text-xs text-[#C5A46D] font-semibold mt-0.5">
                  Recomendado para jugadores con rating aprox. mayor a 1800.
                </p>
              </div>

              <p className="text-xs text-[#C4CBD4] leading-relaxed">
                Entrenamiento grupal de alto rendimiento orientado a cálculo profundo, profilaxis, laboratorio de aperturas y técnica de finales magistrales.
              </p>

              {/* Horario y 2 Planes */}
              <div className="p-3.5 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3 text-xs">
                <div className="flex items-center justify-between text-[#C4CBD4]">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" /> Martes a jueves
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#C5A46D]" /> 7:30 a 8:30 p. m.
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setProPlan('2d')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      proPlan === '2d'
                        ? 'bg-[#0F1D30] border-[#C5A46D] ring-1 ring-[#C5A46D]'
                        : 'bg-[#0F1D30]/60 border-[#233F65] hover:border-[#C5A46D]/50'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold text-[#C4CBD4] block">2 días / semana</span>
                    <strong className="text-lg font-extrabold text-[#C5A46D]">$399 MXN</strong>
                    <span className="text-[10px] text-[#9CA3AF] block">al mes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProPlan('4d')}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      proPlan === '4d'
                        ? 'bg-[#0F1D30] border-[#C5A46D] ring-1 ring-[#C5A46D]'
                        : 'bg-[#0F1D30]/60 border-[#233F65] hover:border-[#C5A46D]/50'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold text-[#C4CBD4] block">4 días / semana</span>
                    <strong className="text-lg font-extrabold text-[#C5A46D]">$799 MXN</strong>
                    <span className="text-[10px] text-[#9CA3AF] block">al mes</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#FAF8F2]">
                <strong className="text-[#C5A46D] block font-semibold uppercase text-[11px] tracking-wide">
                  Incluye:
                </strong>
                <ul className="space-y-1.5 text-[#C4CBD4]">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                    {proPlan === '2d'
                      ? '2 clases en vivo a elegir (mar–jue), 7:30 a 8:30 p. m.'
                      : '3 clases en vivo (mar–jue) + 1 sesión de práctica y análisis.'}
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Cálculo avanzado y preparación de torneo.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Sin plazos forzosos.
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" /> Acceso a la plataforma Chessgora.com.
                  </li>
                </ul>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={getWhatsappUrl(
                  `Grupo Pro (Plan ${proPlan === '2d' ? '2 días/semana' : '4 días/semana'})`,
                  proPlan === '2d' ? '$399 MXN/mes' : '$799 MXN/mes'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-dorado w-full text-center text-xs uppercase font-extrabold py-3.5 flex items-center justify-center gap-2 shadow"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  INSCRIBIRME ({proPlan === '2d' ? '2 DÍAS • $399/MES' : '4 DÍAS • $799/MES'})
                </span>
              </a>
              <form action="/api/checkout/subscription" method="POST">
                <input type="hidden" name="planId" value={`grupo-pro-${proPlan}`} />
                <button
                  type="submit"
                  className="btn-navy-outline w-full text-center text-[11px] uppercase font-bold py-2.5 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>Pagar con tarjeta en línea</span>
                </button>
              </form>
              <Link
                href="/programas#grupo-pro"
                className="text-center text-xs text-[#C4CBD4] hover:text-[#C5A46D] block font-semibold pt-1"
              >
                Ver temario completo del Grupo Pro →
              </Link>
            </div>
          </div>
        </div>

        {/* Banner de Ayuda & Test Diagnóstico */}
        <div className="max-w-4xl mx-auto p-5 sm:p-6 rounded-3xl bg-[#0F1D30] border-2 border-[#233F65] flex flex-col sm:flex-row items-center justify-between gap-5 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#C5A46D] block">
              ¿Dudas sobre cuál modalidad elegir?
            </span>
            <h4 className="font-serif-editorial text-lg sm:text-xl font-bold text-white">
              Realiza nuestro Test Diagnóstico de Nivel en 10 minutos
            </h4>
            <p className="text-xs text-[#C4CBD4] font-light">
              Resuelve el test con posiciones reales y recibe la recomendación pedagógica exacta. Si lo deseas, continúa con la evaluación completa del Maestro.
            </p>
          </div>

          <Link
            href="/evaluacion"
            className="btn-dorado text-xs uppercase font-extrabold tracking-wider py-3.5 px-6 shrink-0 flex items-center gap-2 shadow"
          >
            <span>Iniciar Test Diagnóstico</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
