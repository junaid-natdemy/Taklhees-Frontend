import Link from 'next/link';
import Image from 'next/image';
import { Calendar, ChevronRight, Clock, Home } from 'lucide-react';
import { ThemeImage } from '@/components/ui/theme-image';
import { ArticleReadStatus } from '@/components/sections/blog/article-read-status';
import type { BlogArticle } from '@/features/blog/types';

const FALLBACK_ARTICLE_IMAGE = '/images/services/pro-service.webp';

export interface ArticleEditorialHeroProps {
  article: BlogArticle;
}

export function ArticleEditorialHero({ article }: ArticleEditorialHeroProps) {
  const featuredImage = article.image?.trim() || FALLBACK_ARTICLE_IMAGE;
  const featuredAlt = article.imageAlt?.trim() || article.title;
  const description =
    article.excerpt?.trim() || article.content?.[0]?.trim() || '';

  return (
    <section
      aria-labelledby="article-hero-heading"
      className="relative overflow-hidden bg-[#F7F5F0] pt-24 pb-12 transition-colors duration-300 dark:bg-[#080909] sm:pt-28 sm:pb-16 lg:min-h-[540px] lg:pt-32 lg:pb-20"
    >
      {/* SVG Organic Architectural Arch ClipPath for Desktop Right Photography */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        className="pointer-events-none absolute"
      >
        <defs>
          <clipPath
            id="article-hero-arch-clip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0.56 0 L 1 0 L 1 1 L 0.04 1 C 0.16 0.62, 0.34 0.24, 0.56 0 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Gallery Hero Architectural Backdrop (Light & Dark Pre-Compressed WebP) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
      >
        <ThemeImage
          lightSrc="/images/gallery/gallery-hero-bg-light.webp"
          darkSrc="/images/gallery/gallery-hero-bg-dark.webp"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center opacity-85 dark:opacity-90"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_26%_48%,rgba(255,253,248,0.72)_0%,rgba(247,245,240,0.32)_62%,transparent_100%)] dark:bg-[radial-gradient(ellipse_75%_65%_at_26%_48%,rgba(6,13,10,0.52)_0%,rgba(6,13,10,0.18)_62%,transparent_100%)]" />
      </div>

      {/* Seamless Top-Edge Blend Under Floating Navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/80 to-transparent dark:from-[#080909] dark:via-[#080909]/85 dark:to-transparent sm:h-32"
      />

      {/* Desktop Right-Side Architectural Photography (extends to right edge) */}
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-[1] hidden w-[56%] lg:block xl:w-[55%]"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.75) 12%, #000 28%, #000 78%, rgba(0,0,0,0.5) 92%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.75) 12%, #000 28%, #000 78%, rgba(0,0,0,0.5) 92%, transparent 100%)',
        }}
      >
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            clipPath: 'url(#article-hero-arch-clip)',
            WebkitClipPath: 'url(#article-hero-arch-clip)',
          }}
        >
          <Image
            src={featuredImage}
            alt={featuredAlt}
            fill
            priority
            loading="eager"
            decoding="async"
            sizes="(max-width: 1023px) 100vw, 56vw"
            className="object-cover object-center"
          />
          {/* Soft Left-Edge Organic Ivory / Dark Feather */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F7F5F0] via-[#F7F5F0]/40 via-25% to-transparent dark:from-[#080909] dark:via-[#080909]/50 dark:via-25% dark:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F7F5F0] via-[#F7F5F0]/55 to-transparent dark:from-[#080909] dark:via-[#080909]/65 dark:to-transparent" />
        </div>

        {/* Champagne-Gold Architectural Curve Tracing the Exact Image Arch Edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          <defs>
            <linearGradient
              id="article-hero-gold-arc"
              x1="4%"
              y1="100%"
              x2="56%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.15" />
              <stop offset="48%" stopColor="#C9A45C" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#E5C158" stopOpacity="0.28" />
            </linearGradient>
          </defs>
          <path
            d="M 56 0 C 34 24, 16 62, 4 100"
            stroke="url(#article-hero-gold-arc)"
            strokeWidth="0.32"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-[640px] lg:max-w-[54%] xl:max-w-[52%]">
          {/* Semantic Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-[#525954] dark:text-white/70">
              <li className="inline-flex items-center">
                <Link
                  href="/ae"
                  aria-label="Home"
                  className="inline-flex items-center gap-1 text-[#146736] transition-colors hover:text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:text-[#6EE7A8] dark:hover:text-white"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">Home</span>
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#9CA39E] dark:text-white/40">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link
                  href="/ae/blog#blog-archive"
                  className="text-[#146736] transition-colors hover:text-[#063D30] hover:underline hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:text-[#6EE7A8] dark:hover:text-white"
                >
                  Blog
                </Link>
              </li>
              {article.category && (
                <>
                  <li
                    aria-hidden="true"
                    className="text-[#9CA39E] dark:text-white/40"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </li>
                  <li
                    aria-current="page"
                    className="text-[#2A302C] dark:text-white/90"
                  >
                    {article.category}
                  </li>
                </>
              )}
            </ol>
          </nav>

          {/* Category Badge */}
          {article.category && (
            <div>
              <span className="inline-flex items-center rounded-full border border-white/25 bg-[#063D30] px-4 py-1.5 text-xs font-semibold tracking-wide text-white shadow-[0_8px_20px_-6px_rgba(6,61,48,0.42),inset_0_1px_1px_rgba(255,255,255,0.28)] backdrop-blur-md dark:border-[#6EE7A8]/25 dark:bg-[#0B4A38]">
                {article.category}
              </span>
            </div>
          )}

          {/* Single Page H1 — Editorial Serif Title */}
          <h1
            id="article-hero-heading"
            className="mt-5 font-serif text-[30px] font-bold leading-[1.15] tracking-tight text-[#171717] dark:text-[#F5F5F2] sm:text-[38px] lg:text-[42px] xl:text-[46px]"
          >
            {article.title}
          </h1>

          {/* Article Excerpt / Description */}
          {description && (
            <p className="mt-4 max-w-[540px] text-[15.5px] leading-[1.68] text-[#4E534F] dark:text-white/75 sm:text-[16.5px]">
              {description}
            </p>
          )}

          {/* Article Metadata */}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13.5px] text-[#3F4541] dark:text-white/75">
            {article.author?.name && (
              <span className="inline-flex items-center gap-2 font-medium text-[#171717] dark:text-[#F5F5F2]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-white/90 dark:border-[#C9A45C]/30 dark:bg-[#0C120F]">
                  <Image
                    src="/icons/takhlees-emblem.png"
                    alt=""
                    width={14}
                    height={14}
                    loading="eager"
                    decoding="async"
                    aria-hidden="true"
                  />
                </span>
                <span>By {article.author.name}</span>
              </span>
            )}

            {article.formattedDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar
                  className="h-4 w-4 text-[#146736] dark:text-[#6EE7A8]"
                  aria-hidden="true"
                />
                <time dateTime={article.publishedAt}>
                  {article.formattedDate}
                </time>
              </span>
            )}

            <span className="inline-flex items-center gap-1.5">
              <Clock
                className="h-4 w-4 text-[#146736] dark:text-[#6EE7A8]"
                aria-hidden="true"
              />
              <ArticleReadStatus
                slug={article.slug}
                fallbackMinutes={article.readingTimeMinutes}
                markReadOnMount
              />
            </span>

            {article.updatedAt && (
              <span className="text-xs text-[#6B726D] dark:text-white/55">
                Updated {article.updatedAt}
              </span>
            )}
          </div>
        </div>

        {/* Mobile & Tablet Featured Image (stacked cleanly below editorial copy) */}
        <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#C9A45C]/35 dark:border-[#C9A45C]/25 lg:hidden">
          <Image
            src={featuredImage}
            alt={featuredAlt}
            fill
            priority
            loading="eager"
            decoding="async"
            sizes="(max-width: 1023px) 100vw, 600px"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#F7F5F0]/65 to-transparent dark:from-[#080909]/70"
          />
        </div>
      </div>

      {/* Takhlees Logo-Theme Sculpted Bottom Wave Transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[2px] z-20 w-full overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          fill="none"
          className="block h-[36px] w-full sm:h-[46px] lg:h-[54px]"
        >
          <defs>
            <linearGradient id="article-hero-wave-back" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#146736" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#C5A36A" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#C2242B" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="article-hero-wave-front" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#052B23" />
              <stop offset="46%" stopColor="#073D30" />
              <stop offset="78%" stopColor="#146736" />
              <stop offset="100%" stopColor="#8A1A20" />
            </linearGradient>
            <linearGradient id="article-hero-wave-rim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2EB04B" stopOpacity="0.55" />
              <stop offset="44%" stopColor="#F5DDA0" stopOpacity="0.92" />
              <stop offset="76%" stopColor="#E5C158" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#E0313A" stopOpacity="0.78" />
            </linearGradient>
          </defs>
          <path
            d="M0 24 C 320 4, 720 42, 1120 14 C 1290 2, 1385 16, 1440 24 L 1440 60 L 0 60 Z"
            fill="url(#article-hero-wave-back)"
          />
          <path
            d="M0 34 C 360 14, 740 48, 1140 24 C 1300 14, 1390 28, 1440 34 L 1440 60 L 0 60 Z"
            fill="url(#article-hero-wave-front)"
          />
          <path
            d="M0 34 C 360 14, 740 48, 1140 24 C 1300 14, 1390 28, 1440 34"
            stroke="url(#article-hero-wave-rim)"
            strokeWidth="1.4"
          />
          <path
            d="M0 44 C 380 56, 780 34, 1180 48 C 1330 54, 1400 44, 1440 40 L 1440 60 L 0 60 Z"
            className="fill-[#F7F5F0] dark:fill-[#080909]"
          />
        </svg>
      </div>
    </section>
  );
}
