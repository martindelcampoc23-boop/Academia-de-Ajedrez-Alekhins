import React from 'react';
import Link from 'next/link';
import { HelpCircle, BookOpen, ShoppingBag, CreditCard, MessageCircle, ArrowRight } from 'lucide-react';

export const metadata = {
  title: 'Preguntas Frecuentes (FAQ) | Academia Alekhins',
  description:
    'Respuestas a las preguntas más frecuentes sobre clases de ajedrez, evaluación de nivel, programas académicos, tienda en línea, envíos DrEnvío y métodos de pago.',
};

const FAQ_CATEGORIES = [
  {
    category: 'Clases y Programas de Ajedrez',
    icon: BookOpen,
    questions: [
      {
        q: '¿A partir de qué edad pueden inscribirse los alumnos?',
        a: 'Aceptamos alumnos desde los 6 años de edad en nuestro Programa de Iniciación & Fundamentos, así como jóvenes y adultos en todos los niveles y en Entrenamiento Personalizado 1 a 1.',
      },
      {
        q: '¿Qué necesito para tomar las clases en línea?',
        a: 'Solo necesitas una computadora, tablet o smartphone con conexión estable a internet, micrófono y cámara. Las sesiones se imparten en vivo con tableros interactivos integrados en Chessgora.com.',
      },
      {
        q: '¿Cómo sé en qué nivel debo inscribirme o inscribir a mi hijo?',
        a: 'Puedes realizar nuestro Test Diagnóstico de Nivel gratuito (unos 10 minutos, con opción de evaluación completa) desde /evaluacion y recibir al instante la recomendación académica del Maestro Internacional Roberto Martín del Campo.',
      },
      {
        q: '¿Las clases quedan grabadas si no puedo asistir?',
        a: 'Sí. Todas las sesiones grupales y análisis quedan respaldadas para que el alumno pueda repasar conceptos, variantes y ejercicios desde el entorno de estudio.',
      },
    ],
  },
  {
    category: 'Tienda, Envíos y Material de Ajedrez',
    icon: ShoppingBag,
    questions: [
      {
        q: '¿Qué paqueterías utilizan y cuánto tardan los envíos?',
        a: 'Trabajamos con DrEnvío multicotizador integrando Estafeta, FedEx, DHL Express y Paquetexpress a todo México. Los pedidos se despachan en 24 a 48 horas hábiles y tienes Envío Estándar Gratis en compras desde $1,500 MXN.',
      },
      {
        q: '¿Los sets de ajedrez cumplen con el reglamento oficial de la FIDE?',
        a: 'Totalmente. Nuestras piezas Staunton #6 tienen medidas reglamentarias (Rey de 9.5 cm / 3.75 pulgadas) con peso y balance profesional para torneos oficiales FIDE y FENAMAC.',
      },
      {
        q: '¿Qué pasa si mi paquete llega dañado o falta una pieza?',
        a: 'Contamos con Garantía Total de 30 días. Si alguna pieza llega dañada o incompleta, te enviamos el repuesto sin costo adicional.',
      },
    ],
  },
  {
    category: 'Pagos, Facturación y Cancelaciones',
    icon: CreditCard,
    questions: [
      {
        q: '¿Cuáles son los métodos de pago aceptados?',
        a: 'Aceptamos tarjetas de crédito y débito (Visa, Mastercard, AMEX) procesadas de forma segura con Stripe en MXN y USD, así como coordinación directa por transferencia SPEI.',
      },
      {
        q: '¿Puedo cancelar mi mensualidad en cualquier momento?',
        a: 'Sí, nuestras membresías grupales no tienen plazos forzosos. Puedes cancelar o pausar tu mensualidad desde tu panel de alumno o escribiendo a soporte sin penalizaciones.',
      },
      {
        q: '¿Emiten factura fiscal (CFDI) en México?',
        a: 'Sí, emitimos factura fiscal CFDI para colegiaturas, pedidos de tienda y convenios escolares. Puedes solicitarla enviando tus datos fiscales a contacto@ajedrezprofesional.com.',
      },
    ],
  },
];

export default function FAQPage() {
  return (
    <div className="bg-[#0F1D30] text-[#FAF8F2] min-h-screen py-14 md:py-20 selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <div className="max-w-4xl mx-auto px-4 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#172B46] border border-[#C5A46D]/40 text-[#C5A46D] text-xs font-bold uppercase tracking-widest shadow">
            <HelpCircle className="w-3.5 h-3.5" />
            Centro de Ayuda
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl font-bold text-white">
            Preguntas Frecuentes
          </h1>
          <p className="text-sm text-[#C4CBD4] leading-relaxed">
            Encuentra respuestas claras sobre nuestros programas de entrenamiento, evaluación de nivel, tienda oficial y envíos a todo México.
          </p>
        </div>

        {/* Categories & Questions */}
        <div className="space-y-10">
          {FAQ_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div key={idx} className="space-y-4">
                <div className="flex items-center gap-2.5 text-lg font-serif-editorial font-bold text-[#C5A46D] border-b border-[#233F65] pb-2">
                  <Icon className="w-5 h-5 text-[#C5A46D]" />
                  <h2>{cat.category}</h2>
                </div>

                <div className="space-y-3">
                  {cat.questions.map((faq, fIdx) => (
                    <div
                      key={fIdx}
                      className="bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D]/60 transition rounded-2xl p-5 space-y-2 shadow-md"
                    >
                      <h3 className="font-serif-editorial text-base font-bold text-white flex items-start gap-2">
                        <span className="text-[#C5A46D] font-sans text-sm mt-0.5">P.</span>
                        {faq.q}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#C4CBD4] pl-6 leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Banner */}
        <div className="p-8 rounded-3xl bg-gradient-to-r from-[#172B46] via-[#1C3454] to-[#172B46] border border-[#C5A46D]/50 text-center space-y-4 shadow-2xl">
          <h3 className="font-serif-editorial text-2xl font-bold text-white">¿Aún tienes dudas o necesitas asesoría?</h3>
          <p className="text-xs sm:text-sm text-[#C4CBD4] max-w-md mx-auto">
            Escríbenos directamente por WhatsApp o evalúa tu nivel actual para recomendarte el programa ideal.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/evaluacion"
              className="btn-dorado text-xs uppercase font-extrabold tracking-wider py-3 px-6 inline-flex items-center gap-2"
            >
              <span>Hacer Test de Nivel</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://wa.me/525525350012"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-navy-outline text-xs uppercase font-bold tracking-wider py-3 px-6 inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#C5A46D]" />
              <span>WhatsApp Directo</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
