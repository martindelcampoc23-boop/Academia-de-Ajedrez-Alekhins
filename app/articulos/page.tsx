import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/db';
import { ArrowRight, BookOpen, Calendar, User, Clock, Target } from 'lucide-react';
import { buildBreadcrumbLD } from '@/lib/jsonld';
import { ARTICLE_CATALOG } from '@/lib/articlesData';

export const metadata = {
  title: 'Blog & Artículos de Ajedrez | Academia Alekhins',
  description:
    'Artículos sobre aperturas, medio juego, finales, táctica, estrategia, guías de compra FIDE y pedagogía del ajedrez por el MI Roberto Martín del Campo Cárdenas.',
  openGraph: {
    title: 'Blog & Artículos | Academia Alekhins',
    description: 'Contenido formativo de alto nivel sobre ajedrez, estrategia y pedagogía.',
    type: 'website',
  },
};

export const revalidate = 60;

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams?: { categoria?: string };
}) {
  const selectedCategory = searchParams?.categoria;

  let articles: any[] = [];
  try {
    articles = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: 'desc' },
    });
  } catch (error) {
    console.warn('⚠️ [ArticlesPage] Database query fallback:', error);
  }

  // Combinar artículos de DB con el catálogo pilar sin duplicar slugs
  const dbSlugs = new Set(articles.map((a) => a.slug));
  const merged = [...articles, ...ARTICLE_CATALOG.filter((a) => !dbSlugs.has(a.slug))];

  const categories = Array.from(new Set(merged.map((a) => a.category)));
  const filteredArticles = selectedCategory
    ? merged.filter((a) => a.category.toLowerCase() === selectedCategory.toLowerCase())
    : merged;

  const breadcrumbLD = buildBreadcrumbLD([
    { name: 'Inicio', url: '/' },
    { name: 'Blog', url: '/articulos' },
  ]);

  const itemListLD = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Artículos de Ajedrez — Academia Alekhins',
    numberOfItems: filteredArticles.length,
    itemListElement: filteredArticles.slice(0, 10).map((a, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `https://www.ajedrezprofesional.com/articulos/${a.slug}`,
      name: a.title,
    })),
  };

  return (
    <div className="min-h-screen bg-[#0F1D30] text-[#FAF8F2] py-12 md:py-20 selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLD) }}
        />

        {/* Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#172B46] border border-[#C5A46D]/40 text-[#C5A46D] text-xs font-bold uppercase tracking-widest shadow">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Divulgación &amp; Cátedra Magistral</span>
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl md:text-5xl font-bold text-white">
            BLOG &amp; GUÍAS DE AJEDREZ
          </h1>
          <p className="text-xs sm:text-sm text-[#C4CBD4] leading-relaxed font-light">
            Análisis estratégicos con tableros interactivos, guías de equipamiento FIDE y consejos pedagógicos redactados por el Maestro Internacional Roberto Martín del Campo y nuestro cuerpo técnico.
          </p>
        </div>

        {/* Filtros por categoría */}
        <div className="flex flex-wrap items-center justify-center gap-2 border-y border-[#233F65] py-4">
          <Link
            href="/articulos"
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              !selectedCategory
                ? 'bg-[#C5A46D] text-[#0F1D30] font-bold shadow'
                : 'bg-[#172B46] text-[#C4CBD4] hover:text-white border border-[#233F65]'
            }`}
          >
            Todos ({merged.length})
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/articulos?categoria=${encodeURIComponent(cat)}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                selectedCategory?.toLowerCase() === cat.toLowerCase()
                  ? 'bg-[#C5A46D] text-[#0F1D30] font-bold shadow'
                  : 'bg-[#172B46] text-[#C4CBD4] hover:text-white border border-[#233F65]'
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>

        {/* Grid de Artículos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredArticles.map((article: any) => (
            <article
              key={article.id}
              className="bg-[#172B46] rounded-2xl p-5 border border-[#233F65] flex flex-col justify-between space-y-4 hover:border-[#C5A46D] transition shadow-lg group"
            >
              <div className="space-y-3.5">
                <div className="aspect-video bg-[#0F1D30] rounded-xl overflow-hidden relative border border-[#233F65]">
                  <Image
                    src={article.coverImage || '/tablero-de-ajedrez-con-logotipo-de-la-uscf-escaques-de-57-cms.jpg'}
                    alt={article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#C5A46D]">
                  <span className="font-bold uppercase tracking-wider">{article.category}</span>
                  <span className="text-[#9CA3AF] flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(article.publishedAt).toLocaleDateString('es-MX')}
                  </span>
                </div>

                <h2 className="font-serif-editorial text-lg font-bold text-white group-hover:text-[#C5A46D] transition line-clamp-2 leading-snug">
                  {article.title}
                </h2>

                <p className="text-xs text-[#C4CBD4] line-clamp-3 leading-relaxed font-light">
                  {article.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-[#233F65] flex items-center justify-between text-xs">
                <span className="text-[#9CA3AF] flex items-center gap-1 truncate max-w-[60%]">
                  {article.readingMinutes ? (
                    <>
                      <Clock className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                      <span>{article.readingMinutes} min lectura</span>
                    </>
                  ) : (
                    <>
                      <User className="w-3.5 h-3.5 text-[#C5A46D] shrink-0" />
                      <span className="truncate">{article.authorName || article.author || 'MI Roberto Martín del Campo'}</span>
                    </>
                  )}
                </span>

                <Link
                  href={`/articulos/${article.slug}`}
                  className="text-[#C5A46D] hover:underline font-bold inline-flex items-center gap-1 shrink-0"
                >
                  Leer artículo <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* CTA hacia Diagnóstico */}
        <div className="p-8 rounded-3xl bg-[#172B46] border border-[#C5A46D]/40 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-[11px] uppercase font-bold tracking-widest text-[#C5A46D] flex items-center justify-center md:justify-start gap-1.5">
              <Target className="w-3.5 h-3.5" /> Acompañamiento Práctico
            </span>
            <h3 className="font-serif-editorial text-2xl font-bold text-white">
              ¿Quieres saber en qué área enfocarte primero?
            </h3>
            <p className="text-xs sm:text-sm text-[#C4CBD4] max-w-2xl">
              Responde nuestro diagnóstico de nivel en 60 segundos y obtén la ruta recomendada por el Maestro Internacional Roberto Martín del Campo.
            </p>
          </div>
          <Link href="/evaluacion" className="btn-dorado text-xs uppercase font-extrabold py-3.5 px-6 shrink-0">
            Hacer Test de Nivel Gratis →
          </Link>
        </div>
      </div>
    </div>
  );
}
