'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArticleReadStatus } from '@/components/sections/blog/article-read-status';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Search,
  User,
} from 'lucide-react';
import { ThemeImage } from '@/components/ui/theme-image';
import { useWarmImages } from '@/hooks/use-warm-images';
import type { BlogArticle } from '@/features/blog/types';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';

const EDITORIAL_PAGE_SIZE = 5;

function buildBlogPageHref(pageNumber: number): string {
  if (pageNumber <= 1) return '/ae/blog#blog-archive';
  return `/ae/blog?page=${pageNumber}#blog-archive`;
}

function selectEditorialSlots(articles: readonly BlogArticle[]): {
  featured: BlogArticle | null;
  left: BlogArticle[];
  right: BlogArticle[];
} {
  if (articles.length === 0) {
    return { featured: null, left: [], right: [] };
  }

  // Prefer Business Setup or Trade Licence as the centre featured report when present on the page
  const preferredIdx = articles.findIndex(
    (a) => a.category === 'Business Setup' || a.category === 'Trade Licence'
  );
  const featuredIdx = preferredIdx >= 0 ? preferredIdx : 0;
  const featured = articles[featuredIdx] ?? null;

  const supporting = articles.filter((_, idx) => idx !== featuredIdx);
  const left = supporting.filter((_, idx) => idx % 2 === 0).slice(0, 2);
  const right = supporting.filter((_, idx) => idx % 2 === 1).slice(0, 2);

  return { featured, left, right };
}

function getVisiblePageWindow(current: number, total: number): number[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const start = Math.max(1, Math.min(current - 2, total - 4));
  return Array.from({ length: 5 }, (_, i) => start + i);
}

function SideEditorialArticle({
  article,
  showExcerpt = false,
}: {
  article: BlogArticle;
  showExcerpt?: boolean;
}) {
  return (
    <article className="group flex flex-col">
      <Link
        href={`/ae/blog/${article.slug}`}
        className={`relative block w-full overflow-hidden rounded-xl border border-[#C9A45C]/30 bg-[#EFECE3] shadow-[0_6px_16px_-8px_rgba(6,61,48,0.14)] dark:border-[#C9A45C]/20 dark:bg-[#0D1A13] ${
          showExcerpt ? 'aspect-[16/9]' : 'h-[120px] sm:h-[130px] lg:h-[114px]'
        }`}
      >
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          loading="eager"
          decoding="async"
          sizes="(max-width: 768px) 100vw, 320px"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="mt-2 flex flex-col">
        <span className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#0B4A38] dark:text-[#6EE7A8]">
          {article.category}
        </span>

        <h3 className="mt-0.5 line-clamp-2 font-serif text-[14.5px] font-bold leading-[1.22] text-[#171B18] transition-colors duration-200 group-hover:text-[#063D30] dark:text-[#F4F0E8] dark:group-hover:text-[#E5C158] lg:text-[15px]">
          <Link href={`/ae/blog/${article.slug}`}>{article.title}</Link>
        </h3>

        {showExcerpt && article.excerpt && (
          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#3E4640] dark:text-[#B8C2BC]">
            {article.excerpt}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-medium text-[#4E5550] dark:text-[#A9B4AD]">
            {article.formattedDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar
                  className="h-3 w-3 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <time dateTime={article.publishedAt}>
                  {article.formattedDate}
                </time>
              </span>
            )}
            {article.formattedDate && article.readingTimeMinutes > 0 && (
              <span aria-hidden="true" className="text-[#C9A45C]/70">
                |
              </span>
            )}
            {article.readingTimeMinutes > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock
                  className="h-3 w-3 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <ArticleReadStatus
                  slug={article.slug}
                  fallbackMinutes={article.readingTimeMinutes}
                />
              </span>
            )}
          </div>

          <Link
            href={`/ae/blog/${article.slug}`}
            aria-label={`Read ${article.title}`}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-[#FAF7F0] text-[#063D30] transition-all duration-200 group-hover:border-[#063D30] group-hover:bg-[#063D30] group-hover:text-white dark:border-[#C9A45C]/30 dark:bg-[#101C16] dark:text-[#E5C158] dark:group-hover:border-[#E5C158] dark:group-hover:bg-[#0E6B47] dark:group-hover:text-white"
          >
            <ArrowRight
              className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

function FeaturedEditorialArticle({
  article,
  isPrimary = true,
}: {
  article: BlogArticle;
  isPrimary?: boolean;
}) {
  return (
    <article className="group flex h-full flex-col">
      <Link
        href={`/ae/blog/${article.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#C9A45C]/40 bg-[#EFECE3] shadow-[0_12px_28px_-12px_rgba(6,61,48,0.16)] dark:border-[#C9A45C]/30 dark:bg-[#0D1A13] lg:min-h-[215px] lg:flex-1"
      >
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          priority={isPrimary}
          loading="eager"
          decoding="async"
          sizes="(max-width: 1024px) 100vw, 480px"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="relative z-10 -mt-3 ml-4 self-start sm:ml-5">
        <span className="inline-flex items-center rounded-md border border-[#C9A45C]/65 bg-[#E8D5A7] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#063D30] shadow-sm dark:bg-[#C9A45C] dark:text-[#051B14]">
          {isPrimary ? 'FEATURED REPORT' : article.category}
        </span>
      </div>

      <div className="mt-2.5 flex flex-1 flex-col justify-between">
        <div>
          <h2 className="font-serif text-[20px] font-bold leading-[1.18] tracking-[-0.015em] text-[#063D30] transition-colors duration-200 group-hover:text-[#0B4A38] dark:text-[#F4F0E8] dark:group-hover:text-[#E5C158] sm:text-[22px] lg:text-[24px]">
            <Link href={`/ae/blog/${article.slug}`}>{article.title}</Link>
          </h2>

          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#3E4640] dark:text-[#B8C2BC]">
            {article.excerpt}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#C9A45C]/30 pt-3 dark:border-[#C9A45C]/20">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-medium text-[#4E5550] dark:text-[#A9B4AD]">
            {article.author?.name && (
              <span className="inline-flex items-center gap-1">
                <User
                  className="h-3 w-3 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <span>By {article.author.name}</span>
              </span>
            )}
            {article.formattedDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar
                  className="h-3 w-3 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <time dateTime={article.publishedAt}>
                  {article.formattedDate}
                </time>
              </span>
            )}
            {article.readingTimeMinutes > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock
                  className="h-3 w-3 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <ArticleReadStatus
                  slug={article.slug}
                  fallbackMinutes={article.readingTimeMinutes}
                />
              </span>
            )}
          </div>

          <Link
            href={`/ae/blog/${article.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#063D30] px-3.5 py-1.5 text-[11.5px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(6,61,48,0.42)] transition-all duration-200 hover:bg-[#0B4A38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] dark:bg-[#0E6B47] dark:hover:bg-[#128257]"
          >
            <span>Read Full Guide</span>
            <ArrowRight
              className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

function HorizontalFeatureArticle({ article }: { article: BlogArticle }) {
  return (
    <article className="group grid grid-cols-1 items-center gap-6 rounded-2xl border border-[#C9A45C]/35 bg-[#FAF8F2]/85 p-5 shadow-[0_14px_34px_-14px_rgba(6,61,48,0.14)] dark:border-[#C9A45C]/20 dark:bg-[#0D1A13]/75 md:grid-cols-[1.15fr_1fr] md:p-6">
      <Link
        href={`/ae/blog/${article.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#C9A45C]/35 bg-[#EFECE3] dark:border-[#C9A45C]/25 dark:bg-[#08130E]"
      >
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          priority
          loading="eager"
          decoding="async"
          sizes="(max-width: 768px) 100vw, 560px"
          className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md border border-[#C9A45C]/65 bg-[#E8D5A7] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.16em] text-[#063D30] dark:bg-[#C9A45C] dark:text-[#051B14]">
              FEATURED REPORT
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0B4A38] dark:text-[#6EE7A8]">
              {article.category}
            </span>
          </div>

          <h2 className="mt-3 font-serif text-[22px] font-bold leading-[1.2] tracking-[-0.015em] text-[#063D30] transition-colors duration-200 group-hover:text-[#0B4A38] dark:text-[#F4F0E8] dark:group-hover:text-[#E5C158] lg:text-[26px]">
            <Link href={`/ae/blog/${article.slug}`}>{article.title}</Link>
          </h2>

          <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed text-[#3E4640] dark:text-[#B8C2BC]">
            {article.excerpt}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/30 pt-3.5 dark:border-[#C9A45C]/20">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-[#4E5550] dark:text-[#A9B4AD]">
            {article.author?.name && (
              <span className="inline-flex items-center gap-1">
                <User
                  className="h-3.5 w-3.5 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <span>By {article.author.name}</span>
              </span>
            )}
            {article.formattedDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar
                  className="h-3.5 w-3.5 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <time dateTime={article.publishedAt}>
                  {article.formattedDate}
                </time>
              </span>
            )}
            {article.readingTimeMinutes > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock
                  className="h-3.5 w-3.5 shrink-0 text-[#0B4A38] dark:text-[#C9A45C]"
                  aria-hidden="true"
                />
                <ArticleReadStatus
                  slug={article.slug}
                  fallbackMinutes={article.readingTimeMinutes}
                />
              </span>
            )}
          </div>

          <Link
            href={`/ae/blog/${article.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#063D30] px-4 py-2 text-[12px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(6,61,48,0.42)] transition-all duration-200 hover:bg-[#0B4A38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A45C] dark:bg-[#0E6B47] dark:hover:bg-[#128257]"
          >
            <span>Read Full Guide</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

function BusinessJournalMasthead({
  cmsSection,
}: {
  cmsSection?: PublicPageSectionPayload;
}) {
  const publicationLabel = cmsText(
    cmsSection,
    'publication_label',
    'THE TAKHLEES BUSINESS PUBLICATION'
  );
  const title = cmsText(cmsSection, 'title', 'Business Journal');
  const subtitle = cmsText(
    cmsSection,
    'subtitle',
    'UAE BUSINESS INSIGHTS · REGULATIONS · LICENSING · COMPLIANCE'
  );
  const tagline = cmsText(
    cmsSection,
    'tagline',
    'Insights for Doing Business in the UAE'
  );

  return (
    <header className="relative pb-1.5 sm:pb-2.5">
      <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-[1fr_auto_1fr] md:gap-3">
        {/* Left Block: Publication Identity (desktop/tablet) */}
        <div className="order-2 hidden flex-col items-center text-center md:order-1 md:flex md:items-start md:text-left">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#2B332E] dark:text-[#C5CEC8]">
            {publicationLabel === 'THE TAKHLEES BUSINESS PUBLICATION' ? (
              <>
                THE TAKHLEES
                <span className="block">BUSINESS PUBLICATION</span>
              </>
            ) : (
              publicationLabel
            )}
          </p>
        </div>

        {/* Center Block: Official Logo + "Business Journal" Title + Subtitle */}
        <div className="order-1 flex flex-col items-center text-center md:order-2">
          <div className="relative h-6 w-28 sm:h-7 sm:w-32">
            <ThemeImage
              lightSrc="/images/takhlees-logo-dark.png"
              darkSrc="/images/takhlees-logo-white.png"
              alt="Takhlees Business"
              fill
              unoptimized
              sizes="128px"
              className="object-contain"
            />
          </div>

          <div className="mt-1 flex items-center justify-center gap-3 sm:gap-4">
            <span
              aria-hidden="true"
              className="hidden h-px w-8 bg-gradient-to-r from-transparent to-[#C9A45C]/75 sm:block md:w-12"
            />
            <h2 className="font-serif text-[26px] font-bold leading-none tracking-[-0.02em] text-[#063D30] dark:text-[#F4F0E8] sm:text-[32px] lg:text-[36px]">
              {title === 'Business Journal' ? (
                <>
                  Business{' '}
                  <em className="not-italic text-[#C9A45C] dark:text-[#E5C158]">
                    Journal
                  </em>
                </>
              ) : (
                title
              )}
            </h2>
            <span
              aria-hidden="true"
              className="hidden h-px w-8 bg-gradient-to-l from-transparent to-[#C9A45C]/75 sm:block md:w-12"
            />
          </div>

          <p className="mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.26em] text-[#2B332E]/85 dark:text-[#B8C2BC] sm:text-[9.5px]">
            {subtitle}
          </p>
        </div>

        {/* Right Block: Editorial Tagline */}
        <div className="order-3 flex flex-col items-center text-center md:items-end md:text-right">
          <p className="font-serif text-[12px] italic leading-snug text-[#4E5550] dark:text-[#A9B4AD]">
            {tagline === 'Insights for Doing Business in the UAE' ? (
              <>
                Insights for
                <span className="block">Doing Business in the UAE</span>
              </>
            ) : (
              tagline
            )}
          </p>
        </div>
      </div>
    </header>
  );
}

export function BlogArchiveClient({
  articles,
  initialPage = 1,
  externalQuery,
  externalCategory,
  filterVersion = 0,
  cmsSection,
}: {
  articles: readonly BlogArticle[];
  initialPage?: number;
  externalQuery?: string;
  externalCategory?: string;
  filterVersion?: number;
  cmsSection?: PublicPageSectionPayload;
}) {
  const [query, setQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [page, setPage] = React.useState(initialPage);

  React.useEffect(() => {
    setPage(initialPage);
  }, [initialPage]);

  React.useEffect(() => {
    if (filterVersion === 0) return;
    if (externalQuery !== undefined) setQuery(externalQuery);
    if (externalCategory !== undefined) setSelectedCategory(externalCategory);
  }, [filterVersion, externalQuery, externalCategory]);

  const isFiltered = query.trim().length > 0 || selectedCategory !== 'All';

  const categories = React.useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category)));
    return ['All', ...unique];
  }, [articles]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory =
        selectedCategory === 'All' || article.category === selectedCategory;
      const matchesQuery =
        q.length === 0 ||
        article.title.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [articles, query, selectedCategory]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / EDITORIAL_PAGE_SIZE)
  );
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const pagedArticles = filtered.slice(
    (currentPage - 1) * EDITORIAL_PAGE_SIZE,
    currentPage * EDITORIAL_PAGE_SIZE
  );

  React.useEffect(() => {
    if (isFiltered) {
      setPage(1);
    } else {
      setPage(initialPage);
    }
  }, [query, selectedCategory, isFiltered, initialPage]);

  const { featured, left, right } = React.useMemo(
    () => selectEditorialSlots(pagedArticles),
    [pagedArticles]
  );

  const visiblePages = React.useMemo(
    () => getVisiblePageWindow(currentPage, totalPages),
    [currentPage, totalPages]
  );

  const mobileRest = React.useMemo(
    () => pagedArticles.filter((a) => a.id !== featured?.id),
    [pagedArticles, featured]
  );

  // Pre-decode next archive page covers at device DPR for instant pagination
  const warmArchiveTargets = React.useMemo(() => {
    const nextStart = currentPage < totalPages ? currentPage * EDITORIAL_PAGE_SIZE : 0;
    const nextSlice =
      totalPages > 1
        ? filtered.slice(nextStart, nextStart + EDITORIAL_PAGE_SIZE)
        : [];
    return nextSlice.map((item) => ({
      src: item.image,
      sizes: '(max-width: 768px) 100vw, 480px',
    }));
  }, [filtered, currentPage, totalPages]);

  useWarmImages(warmArchiveTargets, 220);

  return (
    <section
      aria-label="Takhlees Business Journal Articles"
      className="space-y-3.5 [contain:layout_style]"
    >
      {/* Editorial Publication Masthead */}
      <BusinessJournalMasthead cmsSection={cmsSection} />

      {/* Editorial Category Navigation & Search Bar */}
      <div className="flex flex-col gap-2.5 border-y border-[#C9A45C]/30 py-2 dark:border-[#C9A45C]/20 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0"
          role="group"
          aria-label="Filter articles by category"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const label = cat === 'All' ? 'All Stories' : cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[#063D30] bg-[#063D30] text-white shadow-sm dark:border-[#0E6B47] dark:bg-[#0E6B47]'
                    : 'border-[#C9A45C]/25 bg-white/50 text-[#2B332E] hover:border-[#063D30]/35 hover:bg-[#EFECE3] hover:text-[#063D30] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#C5CEC8] dark:hover:bg-[#101C16] dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-56">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 text-[#4E5550] dark:text-[#A9B4AD]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={cmsText(
              cmsSection,
              'search_placeholder',
              'Search articles...'
            )}
            aria-label="Search blog articles"
            className="h-8 w-full rounded-full border border-[#C9A45C]/35 bg-[#FAF8F2] pl-8 pr-3.5 text-[11.5px] text-[#171B18] placeholder:text-[#6B706C] focus:border-[#063D30] focus:outline-none focus:ring-2 focus:ring-[#063D30]/15 dark:border-[#C9A45C]/25 dark:bg-[#0D1A13] dark:text-white dark:placeholder:text-white/45"
          />
        </div>
      </div>

      {/* 5-Article Editorial Composition (2 Left + 1 Featured Centre + 2 Right) */}
      {pagedArticles.length === 0 ? (
        <div className="mx-auto max-w-lg rounded-2xl border border-[#C9A45C]/30 bg-[#FAF8F2] p-8 text-center dark:border-[#C9A45C]/20 dark:bg-[#0D1A13]">
          <p className="font-serif text-lg font-semibold text-[#063D30] dark:text-white">
            {cmsText(cmsSection, 'empty_title', 'No matching articles found')}
          </p>
          <p className="mt-1.5 text-xs text-[#4E5550] dark:text-[#A9B4AD]">
            {cmsText(
              cmsSection,
              'empty_subtitle',
              'Try clearing your search query or selecting a different category.'
            )}
          </p>
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Adaptive Editorial Layout (Zero empty columns for 1-5 articles) */}
          {pagedArticles.length === 1 && featured ? (
            <div className="hidden md:block">
              <HorizontalFeatureArticle article={featured} />
            </div>
          ) : pagedArticles.length === 2 ? (
            <div className="hidden md:grid md:grid-cols-2 md:items-stretch md:gap-7">
              {featured && <FeaturedEditorialArticle article={featured} />}
              {mobileRest[0] && (
                <div className="md:border-l md:border-[#C9A45C]/25 md:pl-7 dark:md:border-[#C9A45C]/15">
                  <FeaturedEditorialArticle article={mobileRest[0]} isPrimary={false} />
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-[1fr_1.42fr_1fr] lg:items-stretch lg:gap-6">
              {/* LEFT COLUMN */}
              <div className="order-2 flex flex-col justify-between gap-3.5 lg:order-1">
                {left.map((article, idx) => (
                  <React.Fragment key={article.id}>
                    <SideEditorialArticle
                      article={article}
                      showExcerpt={left.length === 1}
                    />
                    {idx === 0 && left.length > 1 && (
                      <div
                        aria-hidden="true"
                        className="h-px w-full bg-gradient-to-r from-[#C9A45C]/50 via-[#C9A45C]/25 to-transparent dark:from-[#C9A45C]/35"
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* CENTRE COLUMN: 1 Dominant Featured Article */}
              {featured && (
                <div className="order-1 md:col-span-2 lg:order-2 lg:col-span-1 lg:border-x lg:border-[#C9A45C]/25 lg:px-5 dark:lg:border-[#C9A45C]/15">
                  <FeaturedEditorialArticle article={featured} />
                </div>
              )}

              {/* RIGHT COLUMN */}
              <div className="order-3 flex flex-col justify-between gap-3.5">
                {right.map((article, idx) => (
                  <React.Fragment key={article.id}>
                    <SideEditorialArticle
                      article={article}
                      showExcerpt={right.length === 1}
                    />
                    {idx === 0 && right.length > 1 && (
                      <div
                        aria-hidden="true"
                        className="h-px w-full bg-gradient-to-r from-[#C9A45C]/50 via-[#C9A45C]/25 to-transparent dark:from-[#C9A45C]/35"
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Mobile Single-Column Editorial Feed (Featured First) */}
          <div className="flex flex-col gap-5 md:hidden">
            {featured && <FeaturedEditorialArticle article={featured} />}
            {mobileRest.map((article) => (
              <div
                key={article.id}
                className="border-t border-[#C9A45C]/30 pt-5 dark:border-[#C9A45C]/20"
              >
                <SideEditorialArticle article={article} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* Centered Journal Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Blog archive pagination"
          className="flex flex-wrap items-center justify-center gap-2 border-t border-[#C9A45C]/25 pt-3.5 dark:border-[#C9A45C]/15"
        >
          {!isFiltered && currentPage > 1 ? (
            <Link
              href={buildBlogPageHref(currentPage - 1)}
              scroll={false}
              rel="prev"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#C9A45C]/45 bg-[#FAF7F0] px-3.5 text-[11px] font-semibold text-[#171B18] transition-colors hover:border-[#063D30] hover:text-[#063D30] dark:border-[#C9A45C]/25 dark:bg-[#101C16] dark:text-[#E9DFCF]"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>Previous</span>
            </Link>
          ) : (
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#C9A45C]/45 bg-[#FAF7F0] px-3.5 text-[11px] font-semibold text-[#171B18] transition-colors hover:border-[#063D30] hover:text-[#063D30] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#C9A45C]/25 dark:bg-[#101C16] dark:text-[#E9DFCF]"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              <span>Previous</span>
            </button>
          )}

          <div className="flex items-center gap-1">
            {visiblePages.map((pageNum) => {
              const isCurrent = pageNum === currentPage;
              const pillClasses = `inline-flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                isCurrent
                  ? 'bg-[#063D30] text-white shadow-sm dark:bg-[#0E6B47]'
                  : 'border border-[#C9A45C]/35 bg-[#FAF7F0] text-[#171B18] hover:border-[#063D30] hover:text-[#063D30] dark:border-[#C9A45C]/25 dark:bg-[#101C16] dark:text-[#E9DFCF]'
              }`;

              if (!isFiltered) {
                return (
                  <Link
                    key={pageNum}
                    href={buildBlogPageHref(pageNum)}
                    scroll={false}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={pillClasses}
                  >
                    {pageNum}
                  </Link>
                );
              }

              return (
                <button
                  key={pageNum}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => setPage(pageNum)}
                  className={pillClasses}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          {!isFiltered && currentPage < totalPages ? (
            <Link
              href={buildBlogPageHref(currentPage + 1)}
              scroll={false}
              rel="next"
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#063D30] px-3.5 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4A38] dark:bg-[#0E6B47] dark:hover:bg-[#128257]"
            >
              <span>Next</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#063D30] px-3.5 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#0B4A38] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#0E6B47] dark:hover:bg-[#128257]"
            >
              <span>Next</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </nav>
      )}
    </section>
  );
}
