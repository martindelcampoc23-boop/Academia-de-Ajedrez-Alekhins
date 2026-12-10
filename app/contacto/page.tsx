'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { submitLeadAction } from '@/lib/actions';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Crown,
  BookOpen,
} from 'lucide-react';

export default function ContactoPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'general',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await submitLeadAction({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        entityType: 'INDIVIDUAL',
        notes: `[Asunto: ${formData.subject}] ${formData.message}`,
      });

      if (res.success) {
        setSuccessMsg('¡Mensaje recibido! Nuestro equipo académico se pondrá en contacto contigo a la brevedad.');
        setFormData({ name: '', email: '', phone: '', subject: 'general', message: '' });
      } else {
        setErrorMsg(res.error || 'Ocurrió un error al enviar tu mensaje. Intenta de nuevo.');
      }
    } catch {
      setErrorMsg('Ocurrió un error al enviar tu mensaje. También puedes escribirnos por WhatsApp.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1D30] text-[#FAF8F2] py-12 md:py-16 selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <div className="max-w-7xl mx-auto px-4 space-y-14">
        {/* Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <span className="text-xs uppercase font-bold tracking-widest text-[#C5A46D] block">
            Atención &amp; Admisiones
          </span>
          <h1 className="font-serif-editorial text-3xl md:text-5xl font-bold text-white">
            Ponte en Contacto con Nosotros
          </h1>
          <p className="text-sm text-[#C4CBD4] leading-relaxed">
            ¿Tienes dudas sobre nuestros programas académicos, pedidos en la tienda o deseas asesoría personalizada con nuestro equipo? Estamos para orientarte.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Info Cards Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#172B46] rounded-2xl p-6 space-y-6 border border-[#C5A46D]/40 shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#233F65] pb-4">
                <img
                  src="/alekhins-logo-vector.svg"
                  alt="Academia Alekhins"
                  className="h-10 w-auto brightness-110"
                />
                <span className="text-[10px] uppercase tracking-wider text-[#C5A46D] bg-[#0F1D30] border border-[#C5A46D]/40 px-2.5 py-1 rounded-full font-semibold">
                  Sede Central CDMX
                </span>
              </div>

              <div className="space-y-4 text-xs text-[#C4CBD4]">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C5A46D] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Correo Electrónico Oficial</span>
                    <a href="mailto:contacto@ajedrezprofesional.com" className="text-[#C5A46D] hover:underline font-medium">
                      contacto@ajedrezprofesional.com
                    </a>
                    <p className="text-[11px] text-[#9CA3AF]">Atención oficial • Respuesta en menos de 24 horas</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-emerald-400 shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">WhatsApp &amp; Atención Directa</span>
                    <a
                      href="https://wa.me/529991020078"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 font-semibold hover:underline"
                    >
                      +52 999 102 0078
                    </a>
                    <p className="text-[11px] text-[#9CA3AF]">Lunes a Sábado de 9:00 a 19:00 hrs (CDMX)</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-sky-400 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Horarios de Clases en Vivo</span>
                    <p className="text-[#C4CBD4]">Sesiones vespertinas y fines de semana integradas con Chessgora.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#0F1D30] border border-[#233F65] text-[#C5A46D] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-white block">Ubicación &amp; Envíos</span>
                    <p className="text-[#C4CBD4]">Ciudad de México • Envíos con DrEnvío a toda la República Mexicana</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links Card */}
            <div className="bg-[#172B46] rounded-2xl p-6 space-y-3 border border-[#233F65]">
              <h4 className="text-xs uppercase font-bold tracking-wider text-[#C5A46D]">Accesos Directos</h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <Link
                  href="/programas"
                  className="p-3 bg-[#0F1D30] rounded-xl border border-[#233F65] hover:border-[#C5A46D] transition group block"
                >
                  <BookOpen className="w-4 h-4 text-[#C5A46D] mb-1 group-hover:scale-110 transition" />
                  <span className="font-semibold text-white block">Programas</span>
                  <span className="text-[10px] text-[#9CA3AF]">Niveles, horarios y costos</span>
                </Link>
                <Link
                  href="/clubes-y-escuelas"
                  className="p-3 bg-[#0F1D30] rounded-xl border border-[#233F65] hover:border-[#C5A46D] transition group block"
                >
                  <Crown className="w-4 h-4 text-[#C5A46D] mb-1 group-hover:scale-110 transition" />
                  <span className="font-semibold text-white block">Escuelas y Clubes</span>
                  <span className="text-[10px] text-[#9CA3AF]">Paquetes institucionales</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7">
            <div className="bg-[#172B46] rounded-3xl p-6 sm:p-8 space-y-6 border border-[#233F65] shadow-2xl">
              <div>
                <span className="text-xs uppercase font-bold tracking-widest text-[#C5A46D] block">
                  Formulario de Contacto
                </span>
                <h2 className="font-serif-editorial text-2xl font-bold text-white mt-1">Envíanos un Mensaje</h2>
                <p className="text-xs text-[#C4CBD4] mt-1">
                  Completa tus datos y un asesor de Academia Alekhins se comunicará contigo.
                </p>
              </div>

              {successMsg && (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-4 rounded-xl bg-red-950/60 border border-red-700/60 text-red-200 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#C4CBD4]">Nombre Completo *</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ej. Carlos Mendoza"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white text-sm placeholder-[#9CA3AF] focus:outline-none focus:border-[#C5A46D] transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#C4CBD4]">Correo Electrónico *</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="tu@correo.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white text-sm placeholder-[#9CA3AF] focus:outline-none focus:border-[#C5A46D] transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#C4CBD4]">Teléfono / WhatsApp</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="55 1234 5678"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white text-sm placeholder-[#9CA3AF] focus:outline-none focus:border-[#C5A46D] transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#C4CBD4]">Motivo de Contacto</label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white text-sm focus:outline-none focus:border-[#C5A46D] transition"
                    >
                      <option value="general">Información General</option>
                      <option value="clases">Inscripción a Clases / Programas</option>
                      <option value="tienda">Dudas sobre Productos o Pedidos</option>
                      <option value="maestro">Asesoría con el Maestro Roberto</option>
                      <option value="soporte">Soporte Técnico de Plataforma</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#C4CBD4]">Mensaje *</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Escribe aquí tu consulta con el mayor detalle posible..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#0F1D30] border border-[#233F65] text-white text-sm placeholder-[#9CA3AF] focus:outline-none focus:border-[#C5A46D] transition resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-dorado w-full py-3.5 px-6 text-xs sm:text-sm uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 shadow-lg disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{loading ? 'Enviando mensaje...' : 'Enviar Mensaje'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
