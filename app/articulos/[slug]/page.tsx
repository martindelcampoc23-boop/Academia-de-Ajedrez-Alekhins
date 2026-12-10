import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, User, Clock, ArrowRight, Target, Crown } from 'lucide-react';
import { buildArticleLD, buildBreadcrumbLD } from '@/lib/jsonld';
import { ARTICLE_CATALOG, getArticleBySlug } from '@/lib/articlesData';
import { ChessFenViewer } from '@/components/chess/ChessFenViewer';

export const revalidate = 60;

async function resolveArticle(slug: string) {
  let dbArticle: any = null;
  let recentDbArticles: any[] = [];

  try {
    const [art, recent] = await Promise.all([
      prisma.article.findUnique({ where: { slug } }),
      prisma.article.findMany({
        where: { isPublished: true, slug: { not: slug } },
        orderBy: { publishedAt: 'desc' },
        take: 3,
      }),
    ]);
    dbArticle = art;
    recentDbArticles = recent;
  } catch (error) {
    console.warn('⚠️ [ArticleDetailPage] Database fallback:', error);
  }

  const catalogMatch = getArticleBySlug(slug);
  const article = dbArticle || catalogMatch;

  const dbSlugs = new Set(recentDbArticles.map((a) => a.slug));
  const mergedRecent = [
    ...recentDbArticles,
    ...ARTICLE_CATALOG.filter((a) => a.slug !== slug && !dbSlugs.has(a.slug)),
  ].slice(0, 3);

  return { article, catalogMatch, recentArticles: mergedRecent };
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const slug = decodeURIComponent(params.slug);
  const { article } = await resolveArticle(slug);

  if (!article) return { title: 'Artículo no encontrado | Academia Alekhins' };

  return {
    title: `${article.title} | Blog Academia Alekhins`,
    description: article.excerpt || article.content.slice(0, 155),
    openGraph: {
      title: `${article.title} | Academia Alekhins`,
      description: article.excerpt || article.content.slice(0, 155),
      images: article.coverImage ? [{ url: article.coverImage }] : [],
      type: 'article',
      publishedTime: new Date(article.publishedAt).toISOString(),
      authors: [article.authorName || 'MI Roberto Martín del Campo'],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: article.coverImage ? [article.coverImage] : [],
    },
  };
}

export default async function ArticleDetailPage({ params }: { params: { slug: string } }) {
  const slug = decodeURIComponent(params.slug);
  const { article, catalogMatch, recentArticles } = await resolveArticle(slug);

  if (!article) {
    notFound();
  }

  const authorName = article.authorName || 'MI Roberto Martín del Campo';
  const fen = (article as any).fen || catalogMatch?.fen;
  const fenCaption = (article as any).fenCaption || catalogMatch?.fenCaption;
  const ctaHref = catalogMatch?.ctaHref || '/evaluacion';
  const ctaLabel = catalogMatch?.ctaLabel || 'Evaluar Mi Nivel Gratis';

  const articleLD = buildArticleLD({
    title: article.title,
    excerpt: article.excerpt,
    slug: article.slug,
    coverImage: article.coverImage,
    authorName,
    publishedAt: article.publishedAt,
    category: article.category,
  });

  const breadcrumbLD = buildBreadcrumbLD([
    { name: 'Inicio', url: '/' },
    { name: 'Artículos', url: '/articulos' },
    { name: article.title, url: `/articulos/${article.slug}` },
  ]);

  return (
    <div className="min-h-screen bg-[#0F1D30] text-[#FAF8F2] py-12 selection:bg-[#C5A46D] selection:text-[#0F1D30]">
      <article className="max-w-4xl mx-auto px-4 space-y-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLD) }}
        />

        <Link
          href="/articulos"
          className="text-xs text-[#C5A46D] hover:underline inline-flex items-center gap-1.5 font-bold uppercase tracking-wider"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a todos los artículos
        </Link>

        {/* Header */}
        <header className="space-y-4 border-b border-[#233F65] pb-8">
          <span className="text-xs uppercase font-bold tracking-widest text-[#C5A46D] px-3 py-1 bg-[#172B46] rounded-full border border-[#C5A46D]/40 inline-block">
            {article.category}
          </span>
          <h1 className="font-serif-editorial text-3xl md:text-5xl font-bold text-white leading-tight">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#C4CBD4] pt-2">
            <span className="flex items-center gap-1.5 text-[#C5A46D] font-semibold">
              <User className="w-4 h-4" /> {authorName}
            </span>
            <span>•</span>
            <time
              dateTime={new Date(article.publishedAt).toISOString()}
              className="flex items-center gap-1.5"
            >
              <Calendar className="w-4 h-4" />{' '}
              {new Date(article.publishedAt).toLocaleDateString('es-MX', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
            {catalogMatch?.readingMinutes && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#C5A46D]" /> {catalogMatch.readingMinutes} min de lectura
                </span>
              </>
            )}
          </div>
        </header>

        {/* Cover Image */}
        {article.coverImage && (
          <div className="aspect-video w-full rounded-2xl overflow-hidden relative border border-[#233F65] shadow-2xl bg-[#172B46]">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 896px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        )}

        {/* Article Body */}
        <div className="space-y-6 text-[#FAF8F2]/90 leading-relaxed text-sm md:text-base">
          {article.excerpt && (
            <p className="text-lg text-[#FAF8F2] font-serif italic border-l-2 border-[#C5A46D] pl-4 py-1 leading-relaxed">
              {article.excerpt}
            </p>
          )}

          {fen && (
            <div className="my-6 p-6 rounded-2xl bg-[#172B46] border border-[#233F65] flex flex-col items-center justify-center">
              <ChessFenViewer fen={fen} size="md" caption={fenCaption} />
            </div>
          )}

          <div className="space-y-4 whitespace-pre-line text-[#C4CBD4] leading-relaxed">
            {article.content}
          </div>
        </div>

        {/* Contextual CTA Box */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#172B46] border-2 border-[#C5A46D]/60 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#C5A46D] flex items-center justify-center sm:justify-start gap-1.5">
              <Target className="w-3.5 h-3.5" /> Siguiente Paso Recomendado
            </span>
            <p className="text-sm sm:text-base font-bold text-white">
              Lleva esta lección a la práctica con Academia Alekhins
            </p>
          </div>
          <Link href={ctaHref} className="btn-dorado text-xs uppercase font-extrabold py-3 px-5 shrink-0 inline-flex items-center gap-1.5">
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Author Bio Box */}
        <div className="p-6 bg-[#172B46] border border-[#233F65] rounded-2xl flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#C5A46D] shrink-0 bg-[#0F1D30]">
            <img src="/maestro-roberto.jpg" alt={authorName} className="w-full h-full object-cover object-top" />
          </div>
          <div className="space-y-2 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-[#C5A46D] font-bold uppercase tracking-wider">
              <Crown className="w-3.5 h-3.5" /> Dirección Académica
            </div>
            <h3 className="font-serif-editorial text-lg font-bold text-white">{authorName}</h3>
            <p className="text-xs text-[#C4CBD4] leading-relaxed">
              Maestro Internacional y FIDE Trainer (ID: 5100046). Medalla de Oro Olímpica en Novi Sad 1990, 4 veces representante olímpico de México y formador de medallistas mundiales.
            </p>
            <Link href="/la-academia/director" className="text-xs text-[#C5A46D] hover:underline font-bold inline-block">
              Ver currículum completo →
            </Link>
          </div>
        </div>

        {/* Artículos Relacionados */}
        {recentArticles.length > 0 && (
          <section className="pt-6 border-t border-[#233F65] space-y-6">
            <h2 className="font-serif-editorial text-2xl font-bold text-white">
              Sigue Leyendo en Nuestro Blog
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentArticles.map((rec: any) => (
                <Link
                  key={rec.slug}
                  href={`/articulos/${rec.slug}`}
                  className="p-4 rounded-2xl bg-[#172B46] border border-[#233F65] hover:border-[#C5A46D] transition space-y-2 block group"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A46D]">
                    {rec.category}
                  </span>
                  <h3 className="font-serif-editorial text-sm font-bold text-white group-hover:text-[#C5A46D] transition line-clamp-2">
                    {rec.title}
                  </h3>
                  <span className="text-xs text-[#C4CBD4] inline-flex items-center gap-1 pt-1">
                    Leer más <ArrowRight className="w-3 h-3 text-[#C5A46D]" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
