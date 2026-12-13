import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/db';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { FloatingBanner } from '@/components/ui/FloatingBanner';
import { WishlistButton } from '@/components/ui/WishlistButton';
import { AulaVirtualSection } from '@/components/home/AulaVirtualSection';
import { ModalidadesSection } from '@/components/home/ModalidadesSection';
import { SuccessProofSection } from '@/components/home/SuccessProofSection';
import { PromoVideoSection } from '@/components/home/PromoVideoSection';
import { LeadMagnetSection } from '@/components/home/LeadMagnetSection';
import { PriceDisplay } from '@/components/store/PriceDisplay';
import { QuickAddButton } from '@/components/store/QuickAddButton';
import { getFeaturedStoreProducts } from '@/lib/storeData';
import {
  Crown,
  ArrowRight,
  Laptop,
  Trophy,
  ShieldCheck,
  HelpCircle,
  MessageCircle,
  Target,
  Flame,
  Truck,
} from 'lucide-react';

export const revalidate = 60;

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '529991020078';

export default async function HomePage() {
  let featuredProducts: any[] = [];

  try {
    featuredProducts = await prisma.product.findMany({
      where: { isPublished: true },
      take: 4,
      include: { images: true, variants: true, category: true },
    });
  } catch (error) {
    console.warn('⚠️ [HomePage] Database query fallback:', error);
  }

  if (!featuredProducts || featuredProducts.length === 0) {
    featuredProducts = getFeaturedStoreProducts(4);
  }

  return (
    <div className="space-y-0 text-[#FAF8F2] font-sans selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      {/* =========================================================
          1. HERO PRINCIPAL: PROPUESTA DE VALOR ORIENTADA A CONVERSIÓN
      ========================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0F1D30] via-[#172B46] to-[#0F1D30] border-b border-[#1C3454] pt-12 pb-16 md:pt-20 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:gap-14 items-center">
            {/* Texto y Propuesta de Valor */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#0F1D30] border border-[#C5A46D]/60 text-[#C5A46D] text-xs font-bold uppercase tracking-widest shadow">
                <Crown className="w-3.5 h-3.5" />
                <span>Academia Alekhins • Dirección FIDE Trainer</span>
              </div>

              <h1 className="font-serif-editorial text-3xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight leading-[1.12]">
                Domina el Ajedrez con Metodología de Maestría Internacional
              </h1>

              <p className="text-base sm:text-lg text-[#C4CBD4] leading-relaxed max-w-2xl mx-auto lg:mx-0 font-light">
                Formación estructurada para <strong>niños desde 6 años, jóvenes y competidores de torneo</strong> bajo la cátedra del <strong>MI Roberto Martín del Campo Cárdenas</strong>, Oro Olímpico de México y creador de un método progresivo conectado a Chessgora.com.
              </p>

              {/* Jerarquía limpia de CTAs */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-1">
                <Link
                  href="/evaluacion"
                  className="btn-dorado text-xs sm:text-sm uppercase tracking-wider font-extrabold py-3.5 px-7 shadow-lg"
                >
                  <Target className="w-4 h-4" />
                  <span>Evaluar Mi Nivel Gratis (60s)</span>
                </Link>
                <Link
                  href="/programas"
                  className="btn-navy-outline text-xs sm:text-sm uppercase tracking-wider font-bold py-3.5 px-6"
                >
                  Conocer Programas
                </Link>
                <Link
                  href="/clases-personalizadas"
                  className="text-xs sm:text-sm text-[#C5A46D] hover:text-white font-bold inline-flex items-center gap-1.5 py-2 px-3 transition"
                >
                  <span>Clases 1 a 1</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Métricas Animadas de Autoridad */}
              <div className="pt-6 border-t border-[#1C3454] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center lg:text-left text-xs text-[#C4CBD4]">
                <div>
                  <strong className="block text-xl sm:text-2xl font-serif-editorial text-[#C5A46D]">
                    <AnimatedCounter target={4} />
                  </strong>
                  <span>Olimpiadas Mundiales</span>
                </div>
                <div>
                  <strong className="block text-xl sm:text-2xl font-serif-editorial text-[#C5A46D]">
                    <AnimatedCounter target={2485} />
                  </strong>
                  <span>Peak Elo FIDE</span>
                </div>
                <div>
                  <strong className="block text-xl sm:text-2xl font-serif-editorial text-[#C5A46D]">
                    <AnimatedCounter target={38} suffix="+" />
                  </strong>
                  <span>Años de Cátedra</span>
                </div>
                <div>
                  <strong className="block text-xl sm:text-2xl font-serif-editorial text-[#C5A46D]">
                    <AnimatedCounter target={1500} suffix="+" />
                  </strong>
                  <span>Alumnos Formados</span>
                </div>
              </div>
            </div>

            {/* Imagen Principal del Maestro Roberto Martín del Campo */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] max-w-md mx-auto rounded-3xl overflow-hidden border-2 border-[#C5A46D] shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_40px_rgba(197,164,109,0.25)] bg-[#172B46]">
                <Image
                  src="/maestro-roberto.jpg"
                  alt="MI Roberto Martín del Campo Cárdenas — Director Académico de Academia Alekhins"
                  fill
                  className="object-cover object-top hover:scale-105 transition-transform duration-700"
                  priority
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F1D30] via-[#0F1D30]/80 to-transparent p-6 text-center">
                  <span className="text-[11px] uppercase font-bold tracking-widest text-[#C5A46D] block">
                    Director Académico
                  </span>
                  <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-white">
                    MI Roberto Martín del Campo Cárdenas
                  </h3>
                  <p className="text-xs text-[#C4CBD4]">
                    FIDE ID: 5100046 • Peak Elo 2485 • Oro Olímpico Novi Sad 1990
                  </p>
                  <Link
                    href="/la-academia/director"
                    className="text-[11px] text-[#C5A46D] hover:underline font-bold inline-block mt-2"
                  >
                    Ver Currículum Deportivo Completo →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. VIDEO INSTITUCIONAL OFICIAL
      ========================================================= */}
      <PromoVideoSection />

      {/* =========================================================
          3. PRESENTACIÓN DE ACADEMIA ALEKHINS & SPOTLIGHT MAGISTRAL
      ========================================================= */}
      <section className="py-16 md:py-24 bg-[#0F1D30] border-b border-[#1C3454]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C5A46D] block">
              Institución &amp; Trayectoria
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white">
              Cátedra, Metodología y Tradición Ajedrecística
            </h2>
            <p className="text-sm text-[#C4CBD4] leading-relaxed">
              Academia Alekhins forma mentes analíticas, estratégicas y competitivas mediante la metodología clásica perfeccionada por Grandes Maestros y tecnología interactiva.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm">
            <div className="p-6 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3 hover:border-[#C5A46D] transition">
              <div className="w-10 h-10 rounded-xl bg-[#0F1D30] border border-[#C5A46D]/40 flex items-center justify-center text-[#C5A46D]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-serif-editorial text-base font-bold text-white">Dirección Titulada FIDE</h3>
              <p className="text-[#C4CBD4] leading-relaxed">
                Cada programa pedagógico está supervisado directamente por el MI Roberto Martín del Campo, garantizando rigor técnico y estándares internacionales.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3 hover:border-[#C5A46D] transition">
              <div className="w-10 h-10 rounded-xl bg-[#0F1D30] border border-[#C5A46D]/40 flex items-center justify-center text-[#C5A46D]">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-serif-editorial text-base font-bold text-white">Progresión Medible</h3>
              <p className="text-[#C4CBD4] leading-relaxed">
                Niveles ordenados desde los fundamentos hasta el alto rendimiento, con temarios secuenciales, análisis de partidas y evaluación continua.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#172B46] border border-[#233F65] space-y-3 hover:border-[#C5A46D] transition">
              <div className="w-10 h-10 rounded-xl bg-[#0F1D30] border border-[#C5A46D]/40 flex items-center justify-center text-[#C5A46D]">
                <Laptop className="w-5 h-5" />
              </div>
              <h3 className="font-serif-editorial text-base font-bold text-white">Aula Virtual Chessgora</h3>
              <p className="text-[#C4CBD4] leading-relaxed">
                Nuestra plataforma integrada permite resolver táctica diaria, guardar estudios PGN y visualizar todos los tableros en vivo sin costo extra.
              </p>
            </div>
          </div>

          {/* Spotlight Magistral con Fotografía Oficial en Tablero */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#172B46] rounded-3xl p-6 sm:p-8 md:p-10 border border-[#233F65] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[#C5A46D]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="lg:col-span-5 relative aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#C5A46D] shadow-xl bg-[#0F1D30] group">
              <Image
                src="/maestro-roberto-tablero.jpg"
                alt="MI Roberto Martín del Campo Cárdenas frente al tablero oficial de ajedrez"
                fill
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F1D30] via-[#0F1D30]/85 to-transparent p-4 text-center">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#C5A46D] block">
                  Cátedra &amp; Concentración Magistral
                </span>
                <p className="text-xs text-white font-semibold">MI Roberto Martín del Campo Cárdenas</p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0F1D30] border border-[#C5A46D]/50 text-[#C5A46D] text-[11px] font-bold uppercase tracking-wider">
                <Crown className="w-3.5 h-3.5" />
                <span>Director Académico &amp; Medallista Olímpico</span>
              </div>

              <h3 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white leading-tight">
                Entrena Bajo la Cátedra Directa de un Maestro Internacional
              </h3>

              <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed font-light">
                Con más de 38 años compitiendo en la élite mundial y representando a México en 4 Olimpiadas Mundiales de la FIDE, el MI Roberto Martín del Campo (Oro Olímpico en Novi Sad 1990 y Peak Elo 2485) supervisa personalmente el método pedagógico y el avance de cada estudiante.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/la-academia/director"
                  className="btn-dorado text-xs uppercase font-bold py-3 px-5 shadow-lg inline-flex items-center gap-2"
                >
                  <Trophy className="w-4 h-4" />
                  <span>Ver Currículum y Palmarés</span>
                </Link>
                <Link
                  href="/evaluacion"
                  className="btn-navy-outline text-xs uppercase font-bold py-3 px-5 inline-flex items-center gap-2"
                >
                  <span>Evaluar Mi Nivel</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. SECCIÓN MARFIL EDITORIAL: 3 PASOS + RESULTADOS + MASTERCLASS
      ========================================================= */}
      <SuccessProofSection />

      {/* =========================================================
          4. MODALIDADES FORMATIVAS CON SWITCH DE MONEDA (MXN / USD)
      ========================================================= */}
      <ModalidadesSection />

      {/* =========================================================
          5. TIENDA DE MATERIAL ESPECIALIZADO DE AJEDREZ
      ========================================================= */}
      <section className="py-16 md:py-24 bg-[#0F1D30] border-b border-[#1C3454]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C5A46D] block">
                Comercio Especializado • Envío Gratis desde $1,500 MXN
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white mt-1">
                Material de Competición &amp; Estudio
              </h2>
            </div>
            <Link
              href="/tienda"
              className="text-xs text-[#C5A46D] hover:underline font-bold inline-flex items-center gap-1.5 uppercase tracking-wider"
            >
              <span>Ver los 45 productos del catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((p: any) => {
              const image =
                p.images?.[0]?.url || '/tablero-de-ajedrez-con-logotipo-de-la-uscf-escaques-de-57-cms.jpg';
              const discountPct =
                p.compareAtPrice && p.compareAtPrice > p.price
                  ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100)
                  : null;
              const qualifiesFreeShipping = p.price >= 1500;
              const defaultVariant = p.variants?.[0];

              return (
                <div
                  key={p.id}
                  className="bg-[#172B46] rounded-2xl p-5 border border-[#233F65] flex flex-col justify-between hover:border-[#C5A46D] transition shadow-lg group"
                >
                  <div className="space-y-3.5">
                    <div className="aspect-square bg-[#0F1D30] rounded-xl overflow-hidden relative border border-[#233F65]">
                      <img
                        src={image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
                        {p.isAcademyRecommended && (
                          <span className="bg-[#0F1D30]/95 border border-[#C5A46D] text-[#C5A46D] text-[9px] font-extrabold uppercase px-2 py-0.5 rounded shadow">
                            Avalado MI
                          </span>
                        )}
                        {discountPct && (
                          <span className="bg-emerald-600 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded shadow inline-flex items-center gap-0.5 w-fit">
                            <Flame className="w-2.5 h-2.5" /> -{discountPct}%
                          </span>
                        )}
                      </div>
                      {qualifiesFreeShipping && (
                        <div className="absolute bottom-2 left-2 right-2 z-10">
                          <span className="bg-[#0F1D30]/95 border border-emerald-500/50 text-emerald-400 text-[9px] font-bold px-2 py-1 rounded flex items-center justify-center gap-1">
                            <Truck className="w-3 h-3" /> Envío Gratis
                          </span>
                        </div>
                      )}
                      <WishlistButton productId={p.id} productName={p.name} />
                    </div>

                    <h4 className="font-serif-editorial text-sm font-bold text-white line-clamp-2 min-h-[40px] group-hover:text-[#C5A46D] transition">
                      {p.name}
                    </h4>

                    <PriceDisplay
                      priceMxn={p.price}
                      compareAtPriceMxn={p.compareAtPrice}
                      showSavings
                      priceClassName="text-lg font-extrabold text-[#C5A46D]"
                    />
                  </div>

                  <div className="pt-4 border-t border-[#233F65] mt-4 grid grid-cols-2 gap-2">
                    <QuickAddButton
                      compact
                      productId={p.id}
                      variantId={defaultVariant?.id || p.id}
                      sku={defaultVariant?.sku || p.sku || 'ALE-HOME'}
                      name={p.name}
                      variantName={defaultVariant?.name || p.name}
                      price={defaultVariant?.price || p.price}
                      image={image}
                    />
                    <Link
                      href={`/producto/${p.slug}`}
                      className="btn-navy-outline text-center text-[11px] uppercase font-bold py-2 px-2 flex items-center justify-center hover:bg-[#C5A46D] hover:text-[#0F1D30] transition"
                    >
                      Ver Detalle
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          6. ESCUELAS, CLUBES Y CONVENIOS INSTITUCIONALES
      ========================================================= */}
      <section className="py-16 md:py-24 bg-[#172B46] border-b border-[#233F65]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C5A46D] block">
                Convenios Educativos B2B
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white">
                Ajedrez para Colegios, Universidades y Clubes
              </h2>
              <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed max-w-2xl font-light">
                Implementamos programas de ajedrez curricular y extracurricular en instituciones educativas. Capacitación a profesores, dotación de material homologado con factura CFDI y torneos intercolegiales con aval académico.
              </p>
            </div>
            <div className="lg:col-span-4 text-center lg:text-right">
              <Link
                href="/clubes-y-escuelas"
                className="btn-dorado text-xs sm:text-sm uppercase tracking-wider font-extrabold py-3.5 px-6"
              >
                Solicitar Cotización Escolar
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          7. AULA VIRTUAL & BENEFICIOS PARA ALUMNOS (CHESSGORA.COM)
      ========================================================= */}
      <AulaVirtualSection />

      {/* =========================================================
          8. LEAD MAGNET MARFIL: GUÍA GRATUITA DEL MAESTRO
      ========================================================= */}
      <LeadMagnetSection />

      {/* =========================================================
          9. PREGUNTAS FRECUENTES (FAQ)
      ========================================================= */}
      <section className="py-16 md:py-24 bg-[#172B46] border-b border-[#233F65]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C5A46D] block">
              Resolución de Dudas
            </span>
            <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white">
              Preguntas Frecuentes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs sm:text-sm">
            <div className="p-5 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
              <h4 className="font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#C5A46D] shrink-0" />
                ¿A partir de qué edad se puede ingresar?
              </h4>
              <p className="text-[#C4CBD4] leading-relaxed">
                Aceptamos alumnos desde los 6 años en nuestro Grupo de Ajedrez Inicial, así como jóvenes y adultos en todas las modalidades.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
              <h4 className="font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#C5A46D] shrink-0" />
                ¿Qué necesito para tomar las clases en línea?
              </h4>
              <p className="text-[#C4CBD4] leading-relaxed">
                Una computadora o tableta con conexión a internet estable. Las sesiones se transmiten con tableros interactivos en vivo y videoconferencia.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
              <h4 className="font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#C5A46D] shrink-0" />
                ¿Cómo recibo el acceso a Chessgora.com?
              </h4>
              <p className="text-[#C4CBD4] leading-relaxed">
                Al confirmar tu inscripción en cualquiera de nuestros programas, te habilitamos tu cuenta de alumno para acceder sin costo adicional.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1D30] border border-[#233F65] space-y-2">
              <h4 className="font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#C5A46D] shrink-0" />
                ¿Hacen envíos de material a todo México y el mundo?
              </h4>
              <p className="text-[#C4CBD4] leading-relaxed">
                Sí. Nuestra tienda cotiza en tiempo real con Estafeta, FedEx, DHL y Paquetexpress mediante DrEnvío, con Envío Estándar Gratis desde $1,500 MXN.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link href="/faq" className="text-xs text-[#C5A46D] hover:underline font-bold uppercase tracking-wider">
              Ver todas las preguntas frecuentes →
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          10. LLAMADA A LA ACCIÓN FINAL & CONTACTO DIRECTO
      ========================================================= */}
      <section className="py-16 md:py-24 bg-[#0F1D30] text-center space-y-6">
        <div className="max-w-3xl mx-auto px-4 space-y-4">
          <Crown className="w-10 h-10 text-[#C5A46D] mx-auto" />
          <h2 className="font-serif-editorial text-2xl sm:text-4xl font-bold text-white">
            Comienza tu camino hacia la maestría ajedrecística
          </h2>
          <p className="text-sm text-[#C4CBD4] leading-relaxed">
            Realiza tu diagnóstico gratuito o escribe a nuestro equipo docente para recibir orientación personalizada sobre el programa ideal para ti o tu familia.
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                'Hola, deseo asesoría para inscribirme a Academia Alekhins.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-dorado text-xs sm:text-sm uppercase tracking-wider font-extrabold py-3.5 px-8 flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Atención Inmediata por WhatsApp (+52 999 102 0078)
            </a>
            <Link
              href="/evaluacion"
              className="btn-navy-outline text-xs sm:text-sm uppercase tracking-wider font-bold py-3.5 px-6"
            >
              Hacer Test de Nivel
            </Link>
          </div>
        </div>
      </section>

      {/* Banner flotante */}
      <FloatingBanner />
    </div>
  );
}
