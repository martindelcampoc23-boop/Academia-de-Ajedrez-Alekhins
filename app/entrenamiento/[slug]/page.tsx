import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import {
  Calendar,
  Clock,
  CreditCard,
  Lock,
  ArrowLeft,
  Laptop,
  MessageCircle,
  Check,
} from 'lucide-react';
import Link from 'next/link';
import { buildCourseLD, buildBreadcrumbLD } from '@/lib/jsonld';

export const revalidate = 60;

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '529991020078';

const STATIC_PLANS: Record<string, any> = {
  'entrenamiento-personalizado': {
    id: 'plan-personalizado',
    name: 'Entrenamiento Personalizado',
    slug: 'entrenamiento-personalizado',
    price: 5000,
    level: 'Todos los niveles (1 a 1)',
    ageGroup: 'Todas las edades',
    modality: 'Online individual en vivo (60 minutos por sesión)',
    duration: 'Paquete de 10 sesiones ($5,000 MXN) o individual ($600 MXN)',
    classCount: 10,
    description:
      'Programa individual de entrenamiento impartido por el Maestro Internacional Roberto Martín del Campo Cárdenas. Cada alumno recibe una preparación adaptada a su nivel, estilo de juego y objetivos competitivos.',
    syllabus:
      'Sesiones individuales de 60 minutos. Plan de entrenamiento personalizado. Material didáctico y ejercicios específicos. Trabajo de aperturas, medio juego y finales. Análisis y corrección de partidas. Tareas y actividades para trabajar en casa. Acceso a la plataforma de entrenamiento Chessgora.com.',
    benefits: 'Atención 100% individualizada con el MI Roberto Martín del Campo Cárdenas.',
    includes: '10 sesiones de 60 min + Plataforma Chessgora.com',
  },
  'entrenamiento-competitivo': {
    id: 'plan-competitivo',
    name: 'Entrenamiento Competitivo',
    slug: 'entrenamiento-competitivo',
    price: 699,
    level: 'Jugadores de menos de 2000 puntos Elo',
    ageGroup: 'Juvenil y Adultos',
    modality: 'Martes a viernes, 6:00 p. m. a 7:00 p. m.',
    duration: 'Mensual renovable (4 días de entrenamiento por semana)',
    classCount: 16,
    description:
      'Programa de entrenamiento grupal para jugadores que desean fortalecer sus conocimientos, mejorar su comprensión estratégica y desarrollar habilidades competitivas mediante un entrenamiento constante y estructurado.',
    syllabus:
      'Clases grupales en vivo. Entrenamiento táctico y cálculo de variantes. Estrategia y planificación. Estudio y construcción de repertorio de aperturas. Análisis de partidas. Técnica de finales. Material de entrenamiento. Acceso a la plataforma Chessgora.com. Actividades interactivas para practicar fuera de clase.',
    benefits: '4 días de entrenamiento por semana (16 horas mensuales).',
    includes: 'Clases en vivo + Plataforma Chessgora.com',
  },
  'ajedrez-inicial': {
    id: 'plan-inicial',
    name: 'Grupo de Ajedrez Inicial',
    slug: 'ajedrez-inicial',
    price: 500,
    level: 'Principiantes',
    ageGroup: 'Niños, jóvenes y adultos',
    modality: 'Lunes, miércoles y jueves, 6:00 p. m. a 7:00 p. m.',
    duration: 'Mensual renovable (3 días de entrenamiento por semana)',
    classCount: 12,
    description:
      'Programa diseñado para niños, jóvenes y adultos que desean aprender ajedrez desde sus fundamentos. Las clases son impartidas por nuestros especialistas en enseñanza inicial, utilizando una metodología didáctica, progresiva y dinámica.',
    syllabus:
      'Clases grupales en vivo. Reglas y fundamentos del ajedrez. Principios básicos de apertura. Táctica y combinaciones. Introducción a la estrategia. Jaque mate y finales básicos. Material didáctico. Actividades y ejercicios para casa. Acceso a la plataforma Chessgora.com.',
    benefits: '3 días de entrenamiento por semana (12 horas mensuales).',
    includes: 'Clases en vivo + Plataforma Chessgora.com',
  },
};

async function getPlan(slug: string) {
  try {
    const dbPlan = await prisma.trainingPlan.findUnique({ where: { slug } });
    if (dbPlan) return dbPlan;
  } catch {
    console.warn(`[PlanDetailPage] Falling back for slug: ${slug}`);
  }
  return STATIC_PLANS[slug] || null;
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const plan = await getPlan(params.slug);
  if (!plan) return { title: 'Programa no encontrado | Academia Alekhins' };
  return {
    title: `${plan.name} | Academia Alekhins`,
    description: plan.description.slice(0, 155),
    openGraph: {
      title: `${plan.name} | Academia Alekhins`,
      description: plan.description.slice(0, 155),
      type: 'website',
    },
    twitter: { card: 'summary', title: plan.name },
  };
}

export default async function PlanDetailPage({ params }: { params: { slug: string } }) {
  const plan = await getPlan(params.slug);

  if (!plan) notFound();

  const courseLD = buildCourseLD({
    name: plan.name,
    description: plan.description,
    slug: plan.slug,
    price: plan.price,
    level: plan.level,
    modality: plan.modality,
    duration: plan.duration,
  });

  const breadcrumbLD = buildBreadcrumbLD([
    { name: 'Inicio', url: '/' },
    { name: 'Programas', url: '/programas' },
    { name: plan.name, url: `/entrenamiento/${plan.slug}` },
  ]);

  const whatsappMessage = `Hola, deseo solicitar información e inscribirme a ${plan.name} ($${plan.price} MXN) en Academia Alekhins.`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="min-h-screen bg-[#0F1D30] text-[#FAF8F2] py-12 selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(courseLD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLD) }}
        />

        <Link
          href="/programas"
          className="text-xs text-[#C5A46D] hover:underline inline-flex items-center gap-1.5 font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a todos los programas
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase px-3 py-1 bg-[#172B46] text-[#C5A46D] border border-[#C5A46D]/40 rounded-full inline-block">
                Nivel: {plan.level}
              </span>
              <h1 className="font-serif-editorial text-3xl md:text-5xl font-bold text-white leading-tight">
                {plan.name}
              </h1>
              <p className="text-sm md:text-base text-[#C4CBD4] leading-relaxed">{plan.description}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-[#233F65] py-4 text-xs">
              <div>
                <span className="text-[#9CA3AF] flex items-center gap-1 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-[#C5A46D]" /> Modalidad:
                </span>
                <strong className="text-white text-sm mt-0.5 block">{plan.modality}</strong>
              </div>
              <div>
                <span className="text-[#9CA3AF] flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#C5A46D]" /> Carga Horaria:
                </span>
                <strong className="text-[#C5A46D] text-sm mt-0.5 block">{plan.classCount} lecciones</strong>
              </div>
              <div>
                <span className="text-[#9CA3AF] font-medium block">Duración:</span>
                <strong className="text-white text-sm mt-0.5 block">{plan.duration}</strong>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-serif-editorial text-xl font-bold text-white">Contenido &amp; Temario</h2>
              <div className="p-6 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3 text-xs sm:text-sm text-[#FAF8F2] leading-relaxed">
                {plan.syllabus
                  .split('.')
                  .filter((s: string) => s.trim().length > 0)
                  .map((item: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#C5A46D] shrink-0 mt-0.5" />
                      <span>{item.trim()}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#172B46] border border-[#C5A46D]/40 flex items-start gap-3">
              <Laptop className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <strong className="text-white block font-bold text-sm">CHESSGORA.COM INCLUIDO</strong>
                <p className="text-[#C4CBD4]">
                  Acceso integrado al aula virtual y módulo de táctica donde reforzarás tus conocimientos y resolverás ejercicios fuera de clase.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5">
            <div className="p-6 md:p-8 rounded-3xl bg-[#172B46] border-2 border-[#C5A46D] shadow-[0_0_35px_rgba(197,164,109,0.2)] space-y-6 sticky top-28">
              <div className="space-y-2 border-b border-[#233F65] pb-4">
                <span className="text-xs text-[#9CA3AF] uppercase font-bold tracking-wider block">Inversión Oficial</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl md:text-4xl font-extrabold text-[#C5A46D]">
                    ${plan.price.toLocaleString('es-MX')} MXN
                  </span>
                  <span className="text-xs text-[#C4CBD4]">
                    {plan.slug.includes('personalizado') ? 'por paquete' : '/ mes'}
                  </span>
                </div>
              </div>

              <div className="space-y-3 text-xs text-[#C4CBD4]">
                <p className="font-semibold text-white">Resumen de Contratación:</p>
                <div className="flex justify-between">
                  <span>Plataforma:</span>
                  <strong className="text-white">Clases en vivo + Chessgora.com</strong>
                </div>
                <div className="flex justify-between">
                  <span>Plazos:</span>
                  <strong className="text-emerald-400">Sin plazos forzosos</strong>
                </div>
                <div className="flex justify-between">
                  <span>Atención:</span>
                  <strong className="text-white">Asesoría directa y personalizada</strong>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dorado w-full py-4 text-xs sm:text-sm uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 shadow-lg"
                >
                  <MessageCircle className="w-4 h-4" />
                  {plan.slug.includes('personalizado') ? 'SOLICITAR ENTRENAMIENTO PERSONALIZADO' : 'INSCRIBIRME AL GRUPO'}
                </a>

                <form action="/api/checkout/subscription" method="POST">
                  <input type="hidden" name="planId" value={plan.id} />
                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg border border-[#233F65] bg-[#0F1D30] text-[#C4CBD4] hover:text-white hover:border-[#C5A46D] transition text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5 text-[#C5A46D]" />
                    Pagar con tarjeta en línea (Stripe)
                  </button>
                </form>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[#9CA3AF] border-t border-[#233F65] pt-3">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Inscripción segura con garantía de Academia Alekhins.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
