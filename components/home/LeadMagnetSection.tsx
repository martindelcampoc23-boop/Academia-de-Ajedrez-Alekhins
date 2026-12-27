'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Send, ArrowRight } from 'lucide-react';
import { submitLeadAction } from '@/lib/actions';

export function LeadMagnetSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await submitLeadAction({
        name: name.trim() || 'Ajedrecista Interesado',
        email: email.trim(),
        phone: 'Por definir',
        entityType: 'LEAD_MAGNET',
        notes: 'Solicitó la Guía Gratuita: 7 Errores que Frenan tu Elo (Landing Page).',
      });

      if (res.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(res.error || 'No pudimos registrar tu solicitud. Intenta nuevamente.');
      }
    } catch {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 md:py-20 bg-[#FAF8F2] text-[#172B46] border-y border-[#D8CFBC]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white border-2 border-[#C5A46D] p-6 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F2E9] border border-[#D8CFBC] text-[#A68750] text-[11px] font-extrabold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" /> Recurso Formativo Gratuito
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#172B46] leading-tight">
              Guía del Maestro: 7 Errores que Frenan tu Elo (y Cómo Corregirlos)
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6B82] leading-relaxed">
              Déjanos tu nombre y correo para desbloquear al instante el manual práctico del MI Roberto Martín del Campo con la distribución semanal recomendada para subir de nivel con método.
            </p>
            <ul className="space-y-1.5 text-xs text-[#172B46] font-medium">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#A68750] shrink-0" />
                Cómo equilibrar táctica, análisis de partidas y finales sin abrumarte.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#A68750] shrink-0" />
                Qué evitar en partidas rápidas para no adquirir malos hábitos de cálculo.
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5">
            {submitted ? (
              <div className="p-6 rounded-2xl bg-[#172B46] text-[#FAF8F2] space-y-4 text-center border border-[#C5A46D]">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <div className="space-y-1">
                  <h3 className="font-serif-editorial text-lg font-bold text-white">
                    ¡Guía Desbloqueada!
                  </h3>
                  <p className="text-xs text-[#C4CBD4]">
                    Ya puedes leer la guía completa y continuar con tu diagnóstico de nivel.
                  </p>
                </div>
                <div className="space-y-2">
                  <Link
                    href="/articulos/siete-errores-frenan-tu-elo-como-corregirlos"
                    className="btn-dorado w-full text-xs uppercase font-extrabold py-3 flex items-center justify-center gap-1.5"
                  >
                    <span>Leer Guía de 7 Errores</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/evaluacion"
                    className="btn-navy-outline w-full text-xs uppercase font-bold py-2.5 block"
                  >
                    Hacer Test de Nivel (10 min)
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="p-5 sm:p-6 rounded-2xl bg-[#F5F2E9] border border-[#D8CFBC] space-y-3"
              >
                <div>
                  <label htmlFor="lead-name" className="text-[11px] font-bold uppercase text-[#172B46] block mb-1">
                    Tu Nombre
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Carlos / Padre de familia"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#D8CFBC] text-xs text-[#172B46] placeholder-[#9CA3AF] focus:border-[#A68750] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="lead-email" className="text-[11px] font-bold uppercase text-[#172B46] block mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    id="lead-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#D8CFBC] text-xs text-[#172B46] placeholder-[#9CA3AF] focus:border-[#A68750] outline-none"
                  />
                </div>
                {errorMsg && <p className="text-[11px] text-red-600 font-semibold">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-navy-solid w-full text-xs uppercase font-extrabold py-3 justify-center cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5 text-[#C5A46D]" />
                  <span>{loading ? 'Enviando...' : 'Desbloquear Guía Gratis'}</span>
                </button>
                <p className="text-[10px] text-[#5B6B82] text-center">
                  Sin spam. Acceso inmediato al contenido técnico del Maestro.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

