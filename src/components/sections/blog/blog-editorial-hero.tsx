'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import {
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ThemeImage } from '@/components/ui/theme-image';
import { ArticleReadStatus } from '@/components/sections/blog/article-read-status';
import type { BlogArticle } from '@/features/blog/types';

export const BLOG_HERO_COPY = {
  eyebrow: 'TAKHLEES BLOG',
  headlineLine1: 'UAE Business',
  headlineLine2Prefix: 'Insights',
  headlineAccent: '& Updates',
  description:
    'Expert guides, regulatory updates and practical insights to help you start, operate and grow your business in the UAE.',
  scrollPrompt: 'Scroll to Explore Insights',
  expandedEyebrow: 'CURATED SELECTION',
  expandedHeadingPrefix: 'Featured',
  expandedHeadingAccent: 'Insights',
  expandedSubtitle:
    'Essential regulatory briefings, licensing roadmaps and advisory guides from our specialists.',
} as const;

import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';

export interface BlogEditorialHeroProps {
  articles: readonly BlogArticle[];
  onBrowseAll?: () => void;
  cmsSection?: PublicPageSectionPayload;
  featuredSection?: PublicPageSectionPayload;
}

function selectFeaturedTrio(articles: readonly BlogArticle[]): {
  left: BlogArticle | null;
  center: BlogArticle | null;
  right: BlogArticle | null;
} {
  if (articles.length === 0) {
    return { left: null, center: null, right: null };
  }

  const featured = articles.filter((a) => a.isFeatured);
  const nonFeatured = articles.filter((a) => !a.isFeatured);
  const pool = [...featured, ...nonFeatured];

  return {
    center: pool[0] ?? null,
    left: pool[1] ?? null,
    right: pool[2] ?? null,
  };
}

function BlogHeroBackdrop({
  expandedBgOpacity,
}: {
  expandedBgOpacity?: MotionValue<number>;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      {/* Actual Takhlees Gallery Architectural Backdrop (Light & Dark Pre-Compressed WebP) */}
      <ThemeImage
        lightSrc="/images/gallery/gallery-hero-bg-light.webp"
        darkSrc="/images/gallery/gallery-hero-bg-dark.webp"
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Subtle Radial Scrim for Editorial Typography Legibility (Adapted for Left-Hero + Center-Featured) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_68%_60%_at_42%_48%,rgba(255,253,248,0.42)_0%,rgba(247,245,240,0.12)_60%,transparent_100%)] dark:bg-[radial-gradient(ellipse_68%_60%_at_42%_48%,rgba(6,13,10,0.35)_0%,rgba(6,13,10,0.1)_60%,transparent_100%)]" />

      {/* Featured Insights Continuity Layer (Subtle Center Clarification, Same Visual Family) */}
      {expandedBgOpacity && (
        <m.div
          style={{ opacity: expandedBgOpacity }}
          className="absolute inset-0 bg-[radial-gradient(ellipse_74%_58%_at_50%_52%,rgba(255,253,248,0.46)_0%,rgba(247,245,240,0.18)_62%,transparent_100%)] dark:bg-[radial-gradient(ellipse_74%_58%_at_50%_52%,rgba(6,13,10,0.28)_0%,rgba(6,13,10,0.1)_62%,transparent_100%)]"
        />
      )}

      {/* Seamless Top-Edge Blend into UAELayout / Navbar Background (#F7F5F0 / #080909) */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/75 to-transparent dark:from-[#080909] dark:via-[#080909]/80 dark:to-transparent sm:h-44" />

      {/* Exact Gallery Hero Champagne-Gold Architectural Curve Accent */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-55 dark:opacity-35"
      >
        <defs>
          <linearGradient id="blog-gallery-arch-arc" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#146736" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#C9A45C" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          d="M -60 720 C 160 440, 260 120, 620 -20"
          stroke="url(#blog-gallery-arch-arc)"
          strokeWidth="1.25"
        />
        <path
          d="M 920 840 C 1180 620, 1340 340, 1500 90"
          stroke="url(#blog-gallery-arch-arc)"
          strokeWidth="1.15"
        />
      </svg>
    </div>
  );
}

function BlogExpandedTopWave({
  opacity,
  y,
}: {
  opacity?: MotionValue<number>;
  y?: MotionValue<number>;
}) {
  return (
    <m.div
      aria-hidden="true"
      style={opacity ? { opacity, y } : { opacity: 1 }}
      className="pointer-events-none absolute inset-x-0 top-0 z-20 w-full"
    >
      {/* Restrained Architectural Champagne Hairline Transition (Replaces thick green wave) */}
      <div className="h-10 w-full bg-gradient-to-b from-[#F7F5F0]/75 to-transparent dark:from-[#080909]/75 dark:to-transparent" />
      <div className="mx-auto max-w-[1320px] px-6 lg:px-8">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#C5A36A]/45 to-transparent dark:via-[#E5C158]/30" />
      </div>
    </m.div>
  );
}

function GoldAccentUnderline() {
  return (
    <svg
      viewBox="0 0 180 14"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-1.5 left-0 h-[9px] w-full sm:h-[11px]"
    >
      <defs>
        <linearGradient id="blog-gold-underline" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C5A36A" stopOpacity="0.25" />
          <stop offset="35%" stopColor="#E5C158" stopOpacity="0.95" />
          <stop offset="72%" stopColor="#F5DDA0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#C5A36A" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <path
        d="M 4 9.5 C 48 3.5, 118 2.5, 176 8.5"
        stroke="url(#blog-gold-underline)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BlogHeroBottomWave() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-20 -mb-[2px] w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        fill="none"
        className="block h-[82px] w-full sm:h-[100px] lg:h-[116px]"
      >
        <defs>
          <linearGradient id="blog-logo-wave-back" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#146736" stopOpacity="0.22" />
            <stop offset="52%" stopColor="#C5A36A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#C2242B" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="blog-logo-wave-mid" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0D5730" stopOpacity="0.82" />
            <stop offset="46%" stopColor="#146736" stopOpacity="0.88" />
            <stop offset="76%" stopColor="#6D2729" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#C2242B" stopOpacity="0.86" />
          </linearGradient>
          <linearGradient id="blog-logo-wave-front" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#052B23" />
            <stop offset="45%" stopColor="#073D30" />
            <stop offset="78%" stopColor="#146736" />
            <stop offset="100%" stopColor="#8A1A20" />
          </linearGradient>
          <linearGradient id="blog-logo-wave-rim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2EB04B" stopOpacity="0.55" />
            <stop offset="42%" stopColor="#F5DDA0" stopOpacity="0.92" />
            <stop offset="76%" stopColor="#E5C158" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#E0313A" stopOpacity="0.78" />
          </linearGradient>
        </defs>

        {/* Back Translucent Logo-Theme Swell (Green -> Gold -> Red) */}
        <path
          d="M0 38 C 280 6, 620 74, 1020 26 C 1240 2, 1370 20, 1440 34 L1440 120 L0 120 Z"
          fill="url(#blog-logo-wave-back)"
        />

        {/* Mid Sculpted Takhlees Green-to-Red Wave */}
        <path
          d="M0 58 C 320 18, 690 88, 1080 42 C 1270 20, 1380 40, 1440 52 L1440 120 L0 120 Z"
          fill="url(#blog-logo-wave-mid)"
        />

        {/* Foreground Deep Forest-Emerald & Crimson Wave Filling Down to Bottom Edge */}
        <path
          d="M0 78 C 360 44, 740 102, 1140 64 C 1300 48, 1390 62, 1440 72 L1440 120 L0 120 Z"
          fill="url(#blog-logo-wave-front)"
        />

        {/* Luminous Logo-Theme Crest Highlights */}
        <path
          d="M0 58 C 320 18, 690 88, 1080 42 C 1270 20, 1380 40, 1440 52"
          stroke="url(#blog-logo-wave-rim)"
          strokeWidth="1.4"
        />
        <path
          d="M0 78 C 360 44, 740 102, 1140 64 C 1300 48, 1390 62, 1440 72"
          stroke="url(#blog-logo-wave-rim)"
          strokeWidth="1.75"
        />
      </svg>
    </div>
  );
}

function FeaturedInsightCardContent({
  article,
  variant = 'side',
  overlayOpacity,
  overlayY,
  priority = false,
  alwaysShowOverlay = false,
  isInteractive = true,
}: {
  article: BlogArticle;
  variant?: 'side' | 'center';
  overlayOpacity?: MotionValue<number>;
  overlayY?: MotionValue<number>;
  priority?: boolean;
  alwaysShowOverlay?: boolean;
  isInteractive?: boolean;
}) {
  const isCenter = variant === 'center';

  return (
    <Link
      href={`/ae/blog/${article.slug}`}
      onClick={(e) => {
        if (!isInteractive) {
          e.preventDefault();
        }
      }}
      tabIndex={isInteractive ? undefined : -1}
      aria-label={`Read Featured Insight: ${article.title}`}
      className={`group relative block h-full w-full overflow-hidden rounded-[inherit] border bg-[#1B221F] transition-[transform,border-color,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A36A] ${
        isInteractive ? 'cursor-pointer hover:-translate-y-1.5' : 'cursor-default'
      } ${
        isCenter
          ? 'border-[#C5A36A]/80 shadow-[0_22px_48px_-14px_rgba(5,43,35,0.38),0_0_22px_-6px_rgba(197,163,106,0.28)] hover:border-[#E5C158] hover:shadow-[0_28px_58px_-12px_rgba(5,43,35,0.48),0_0_30px_-4px_rgba(229,193,88,0.38)] dark:border-[#C5A36A]/70'
          : 'border-[#073D30]/25 shadow-[0_18px_40px_-14px_rgba(5,43,35,0.28)] hover:border-[#073D30]/55 hover:shadow-[0_24px_50px_-12px_rgba(7,61,48,0.36)] dark:border-[#2EB04B]/30 dark:hover:border-[#2EB04B]/60'
      }`}
    >
      {/* Full-Bleed Dominant Article Photograph */}
      <Image
        src={article.image}
        alt={article.imageAlt}
        fill
        priority={priority}
        loading="eager"
        decoding="async"
        sizes="(max-width: 768px) 94vw, 440px"
        className="transform-gpu object-cover object-[50%_20%] transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.04]"
      />

      {/* Subtle Outer Glass Rim Reflection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25 dark:ring-white/15"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent to-transparent ${
          isCenter ? 'via-[#F5DDA0]/75' : 'via-white/60'
        }`}
      />

      {/* Organic Photo-Integrated Liquid-Glass Lower Surface */}
      <m.div
        style={
          alwaysShowOverlay
            ? { opacity: 1, y: 0 }
            : { opacity: overlayOpacity, y: overlayY }
        }
        className="absolute inset-x-0 bottom-0 h-[62%] sm:h-[52%]"
      >
        {/* 1. Organic Asymmetric Emerald Contrast & Light Falloff (Zero backdrop-filter flicker on hover) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(135%_100%_at_24%_100%,rgba(4,26,20,0.86)_0%,rgba(5,38,30,0.56)_46%,rgba(7,52,40,0.16)_76%,transparent_100%)] dark:bg-[radial-gradient(135%_100%_at_24%_100%,rgba(3,15,12,0.90)_0%,rgba(5,28,22,0.60)_46%,rgba(7,42,32,0.18)_76%,transparent_100%)]"
        />

        {/* 2. Subtle Champagne Specular Reflection on Hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E5C158]/40 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Integrated Content Inside the Liquid Glass */}
        <div className="relative z-10 flex h-full flex-col justify-end p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5C158]/50 bg-[#073D30]/75 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.04em] text-[#FBF8F1]">
              <span>Featured Insight</span>
              <span aria-hidden="true" className="text-[#F5DDA0]">
                ✦
              </span>
            </span>
            <span className="rounded-full bg-[#F7F3EA]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#073D30] shadow-sm">
              {article.category}
            </span>
          </div>

          <h3 className="min-h-[40px] font-serif text-[16px] font-bold leading-[1.26] text-[#FBF8F1] drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)] lg:min-h-[44px] lg:text-[18px]">
            {article.title}
          </h3>

          <div className="mt-2.5 flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 whitespace-nowrap text-[11px] font-medium text-[#E9DFCF]/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
              {article.formattedDate && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 shrink-0 text-[#E5C158]" aria-hidden="true" />
                  <span>{article.formattedDate}</span>
                </span>
              )}
              {article.formattedDate && article.readingTimeMinutes > 0 && (
                <span aria-hidden="true" className="text-white/45">
                  •
                </span>
              )}
              {article.readingTimeMinutes > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 shrink-0 text-[#E5C158]" aria-hidden="true" />
                  <ArticleReadStatus
                    slug={article.slug}
                    fallbackMinutes={article.readingTimeMinutes}
                  />
                </span>
              )}
            </div>

            <span
              className={`inline-flex shrink-0 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-105 ${
                isCenter
                  ? 'h-9 w-9 bg-gradient-to-br from-[#FBF0D1] to-[#E5C158] text-[#073D30] shadow-[0_6px_16px_rgba(229,193,88,0.4),inset_0_1px_0_rgba(255,255,255,0.75)]'
                  : 'h-8 w-8 bg-[#FBF8F1]/95 text-[#073D30] shadow-[0_4px_12px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.85)]'
              }`}
            >
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </m.div>
    </Link>
  );
}

/**
 * Takhlees Blog Section 01 — 3-Card Stack-to-Featured-Insights Scroll-Expand Hero:
 * - Initial state: Pure editorial left intro + Dubai skyline atmosphere on the right
 *   with 3 stacked real article cards.
 * - Expanded state: Transforms into a complete Featured Insights section with
 *   top & bottom emerald/gold waves, section title, and 3 side-by-side cards.
 */
export function BlogEditorialHero({
  articles,
  cmsSection,
  featuredSection,
}: BlogEditorialHeroProps) {
  const defaultHeroTitle = `${BLOG_HERO_COPY.headlineLine1} ${BLOG_HERO_COPY.headlineLine2Prefix} ${BLOG_HERO_COPY.headlineAccent}`;
  const heroTitle = cmsText(cmsSection, 'title', defaultHeroTitle);
  const eyebrow = cmsText(cmsSection, 'eyebrow', BLOG_HERO_COPY.eyebrow);
  const subtitle = cmsText(cmsSection, 'subtitle', BLOG_HERO_COPY.description);
  const scrollPrompt = cmsText(
    cmsSection,
    'scroll_prompt',
    BLOG_HERO_COPY.scrollPrompt
  );

  const defaultFeaturedTitle = `${BLOG_HERO_COPY.expandedHeadingPrefix} ${BLOG_HERO_COPY.expandedHeadingAccent}`;
  const featuredEyebrow = cmsText(
    featuredSection,
    'eyebrow',
    BLOG_HERO_COPY.expandedEyebrow
  );
  const featuredTitle = cmsText(
    featuredSection,
    'title',
    defaultFeaturedTitle
  );
  const featuredSubtitle = cmsText(
    featuredSection,
    'subtitle',
    BLOG_HERO_COPY.expandedSubtitle
  );
  const heroRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { left, center, right } = selectFeaturedTrio(articles);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 105,
    damping: 26,
    mass: 0.65,
  });

  const [isExpanded, setIsExpanded] = useState(false);
  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    const next = latest >= 0.5;
    setIsExpanded((prev) => (prev === next ? prev : next));
  });

  // Left intro fades & glides left as the stage transitions
  const introOpacity = useTransform(smoothProgress, [0.05, 0.36], [1, 0]);
  const introX = useTransform(smoothProgress, [0.05, 0.4], [0, -48]);
  const promptOpacity = useTransform(smoothProgress, [0, 0.16], [1, 0]);

  // Expanded Featured Insights section chrome (top wave, ambient bg shift, section title)
  const expandedBgOpacity = useTransform(smoothProgress, [0.42, 0.78], [0, 1]);
  const topWaveOpacity = useTransform(smoothProgress, [0.44, 0.8], [0, 1]);
  const topWaveY = useTransform(smoothProgress, [0.44, 0.8], [-12, 0]);
  const expandedHeaderOpacity = useTransform(smoothProgress, [0.48, 0.82], [0, 1]);
  const expandedHeaderY = useTransform(smoothProgress, [0.48, 0.82], [-14, 0]);

  // 3-Card Stack -> Full-Width 3-Column Featured Insights Expansion (Centre Card visually elevated)
  const leftPos = useTransform(smoothProgress, [0, 0.84], ['52%', '0%']);
  const leftW = useTransform(smoothProgress, [0, 0.84], ['28%', '30.8%']);
  const leftH = useTransform(smoothProgress, [0, 0.84], ['355px', '370px']);
  const leftY = useTransform(smoothProgress, [0, 0.84], [62, 124]);
  const leftRotate = useTransform(smoothProgress, [0, 0.84], [-5.5, 0]);
  const leftScale = useTransform(smoothProgress, [0, 0.84], [0.94, 1]);
  const sideRadius = useTransform(smoothProgress, [0, 0.84], [22, 18]);

  const centerPos = useTransform(smoothProgress, [0, 0.84], ['58%', '33.4%']);
  const centerW = useTransform(smoothProgress, [0, 0.84], ['30%', '33.2%']);
  const centerH = useTransform(smoothProgress, [0, 0.84], ['390px', '396px']);
  const centerY = useTransform(smoothProgress, [0, 0.84], [40, 108]);
  const centerRadius = useTransform(smoothProgress, [0, 0.84], [24, 18]);

  const rightPos = useTransform(smoothProgress, [0, 0.84], ['67%', '69.2%']);
  const rightW = useTransform(smoothProgress, [0, 0.84], ['28%', '30.8%']);
  const rightH = useTransform(smoothProgress, [0, 0.84], ['355px', '370px']);
  const rightY = useTransform(smoothProgress, [0, 0.84], [62, 124]);
  const rightRotate = useTransform(smoothProgress, [0, 0.84], [5.5, 0]);
  const rightScale = useTransform(smoothProgress, [0, 0.84], [0.94, 1]);

  // Featured Insights metadata & CTAs reveal as cards settle side-by-side
  const overlayOpacity = useTransform(smoothProgress, [0.52, 0.84], [0, 1]);
  const overlayY = useTransform(smoothProgress, [0.52, 0.84], [18, 0]);

  return (
    <section
      ref={heroRef}
      aria-labelledby="blog-hero-heading"
      className={`relative w-full bg-[#F7F5F0] transition-colors duration-300 dark:bg-[#080909] ${
        reduce ? '' : 'md:h-[210vh]'
      }`}
    >
      {/* Desktop Sticky 3-Card Stack-to-Featured-Insights Stage */}
      <div
        className={`relative hidden w-full flex-col justify-between overflow-x-clip md:flex ${
          reduce
            ? 'min-h-[680px]'
            : 'md:sticky md:top-0 md:h-[calc(100dvh-60px)] md:min-h-[640px]'
        }`}
      >
        <BlogHeroBackdrop expandedBgOpacity={reduce ? undefined : expandedBgOpacity} />

        {/* Expanded Section Top Wave */}
        {!reduce && (
          <BlogExpandedTopWave opacity={topWaveOpacity} y={topWaveY} />
        )}

        <div className="relative z-10 mx-auto flex w-full max-w-[1320px] flex-1 items-center px-6 pt-6 lg:px-8">
          <div className="relative flex h-[510px] w-full items-center">
            {/* Expanded Section Title ("Featured Insights") */}
            {!reduce && (
              <m.div
                style={{ opacity: expandedHeaderOpacity, y: expandedHeaderY }}
                className="pointer-events-none absolute inset-x-0 top-3 z-20 flex flex-col items-center text-center"
              >
                <div className="mb-1.5 flex items-center justify-center gap-3">
                  <span
                    aria-hidden="true"
                    className="h-px w-8 bg-gradient-to-r from-transparent to-[#C5A36A] sm:w-10"
                  />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#454846] dark:text-[#C1C8C1]">
                    {featuredEyebrow}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-px w-8 bg-gradient-to-l from-transparent to-[#C5A36A] sm:w-10"
                  />
                </div>

                <h2 className="font-serif text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#073D30] dark:text-[#F4F0E8] lg:text-[34px]">
                  {featuredTitle === defaultFeaturedTitle ? (
                    <>
                      {BLOG_HERO_COPY.expandedHeadingPrefix}{' '}
                      <em className="relative inline-block not-italic text-[#C5A36A] dark:text-[#E5C158]">
                        {BLOG_HERO_COPY.expandedHeadingAccent}
                        <GoldAccentUnderline />
                      </em>
                    </>
                  ) : (
                    featuredTitle
                  )}
                </h2>

                <p className="mt-1 max-w-xl text-[13px] text-[#202522]/80 dark:text-[#C5CEC8]">
                  {featuredSubtitle}
                </p>
              </m.div>
            )}

            {/* LEFT COLUMN: Clean Editorial Introduction (No Search / No Topic Pills) */}
            {!reduce && (
              <m.div
                style={{ opacity: introOpacity, x: introX }}
                className="relative z-20 w-[46%] pr-6 lg:pr-10"
              >
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C5A36A]/45 bg-[#FBF8F1]/90 px-3.5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#073D30] shadow-sm backdrop-blur-sm dark:border-[#C5A36A]/35 dark:bg-[#0D1E17]/85 dark:text-[#E5C158]">
                  <BookOpen className="h-3.5 w-3.5 text-[#C5A36A]" aria-hidden="true" />
                  <span>{eyebrow}</span>
                </div>

                <h1
                  id="blog-hero-heading"
                  className="font-serif text-[42px] font-bold leading-[1.06] tracking-[-0.025em] text-[#073D30] dark:text-[#F4F0E8] lg:text-[52px] xl:text-[56px]"
                >
                  {heroTitle === defaultHeroTitle ? (
                    <>
                      <span className="block">{BLOG_HERO_COPY.headlineLine1}</span>
                      <span className="block">
                        {BLOG_HERO_COPY.headlineLine2Prefix}{' '}
                        <em className="relative inline-block not-italic text-[#C5A36A] dark:text-[#E5C158]">
                          {BLOG_HERO_COPY.headlineAccent}
                          <GoldAccentUnderline />
                        </em>
                      </span>
                    </>
                  ) : (
                    heroTitle
                  )}
                </h1>

                <p className="mt-4 max-w-[44ch] text-[15px] font-normal leading-relaxed text-[#202522]/85 dark:text-[#C5CEC8] lg:text-[16px]">
                  {subtitle}
                </p>
              </m.div>
            )}

            {/* Reduced-Motion Fallback: Static 3-Column Featured Insights */}
            {reduce ? (
              <div className="grid w-full grid-cols-3 items-center gap-6">
                {[left, center, right].map(
                  (art, i) =>
                    art && (
                      <div
                        key={art.id}
                        className={`rounded-[18px] ${
                          i === 1 ? 'h-[416px]' : 'h-[390px]'
                        }`}
                      >
                        <FeaturedInsightCardContent
                          article={art}
                          variant={i === 1 ? 'center' : 'side'}
                          priority={i === 1}
                          alwaysShowOverlay
                        />
                      </div>
                    )
                )}
              </div>
            ) : (
              <>
                {/* 1. LEFT STACKED CARD -> LEFT FEATURED INSIGHT */}
                {left && (
                  <m.div
                    style={{
                      left: leftPos,
                      width: leftW,
                      height: leftH,
                      y: leftY,
                      rotate: leftRotate,
                      scale: leftScale,
                      borderRadius: sideRadius,
                    }}
                    className="absolute top-0 z-10"
                  >
                    <FeaturedInsightCardContent
                      article={left}
                      variant="side"
                      overlayOpacity={overlayOpacity}
                      overlayY={overlayY}
                      isInteractive={isExpanded}
                    />
                  </m.div>
                )}

                {/* 2. RIGHT STACKED CARD -> RIGHT FEATURED INSIGHT */}
                {right && (
                  <m.div
                    style={{
                      left: rightPos,
                      width: rightW,
                      height: rightH,
                      y: rightY,
                      rotate: rightRotate,
                      scale: rightScale,
                      borderRadius: sideRadius,
                    }}
                    className="absolute top-0 z-10"
                  >
                    <FeaturedInsightCardContent
                      article={right}
                      variant="side"
                      overlayOpacity={overlayOpacity}
                      overlayY={overlayY}
                      isInteractive={isExpanded}
                    />
                  </m.div>
                )}

                {/* 3. CENTER FOCAL CARD -> CENTER FEATURED INSIGHT */}
                {center && (
                  <m.div
                    style={{
                      left: centerPos,
                      width: centerW,
                      height: centerH,
                      y: centerY,
                      borderRadius: centerRadius,
                    }}
                    className="absolute top-0 z-30"
                  >
                    <FeaturedInsightCardContent
                      article={center}
                      variant="center"
                      overlayOpacity={overlayOpacity}
                      overlayY={overlayY}
                      priority
                      isInteractive={isExpanded}
                    />
                  </m.div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Scroll Indicator + Bottom Wave */}
        <div className="relative z-20 flex flex-col items-center">
          {!reduce && (
            <m.div
              aria-hidden="true"
              style={{ opacity: promptOpacity }}
              className="mb-1 flex flex-col items-center gap-1 text-[#073D30]/80 dark:text-[#E9DFCF]/80"
            >
              <span className="text-[11px] font-semibold tracking-[0.06em]">
                {scrollPrompt}
              </span>
              <ChevronDown className="h-4 w-4 animate-bounce text-[#C5A36A]" />
            </m.div>
          )}
          <BlogHeroBottomWave />
        </div>
      </div>

      {/* Mobile Compact Stacked Hero + 3 Featured Insight Cards */}
      <div className="relative flex flex-col overflow-x-clip pt-5 md:hidden">
        <BlogHeroBackdrop />

        <div className="relative z-10 px-4 pb-8 sm:px-6">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C5A36A]/45 bg-[#FBF8F1]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#073D30] dark:border-[#C5A36A]/35 dark:bg-[#0D1E17]/85 dark:text-[#E5C158]">
            <BookOpen className="h-3 w-3 text-[#C5A36A]" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>

          <h1 className="font-serif text-[32px] font-bold leading-[1.08] tracking-[-0.02em] text-[#073D30] dark:text-[#F4F0E8] sm:text-[38px]">
            {heroTitle === defaultHeroTitle ? (
              <>
                <span className="block">{BLOG_HERO_COPY.headlineLine1}</span>
                <span className="block">
                  {BLOG_HERO_COPY.headlineLine2Prefix}{' '}
                  <em className="relative inline-block not-italic text-[#C5A36A] dark:text-[#E5C158]">
                    {BLOG_HERO_COPY.headlineAccent}
                    <GoldAccentUnderline />
                  </em>
                </span>
              </>
            ) : (
              heroTitle
            )}
          </h1>

          <p className="mt-3 text-[13.5px] leading-relaxed text-[#202522]/85 dark:text-[#C5CEC8]">
            {subtitle}
          </p>

          {/* Mobile Section 02 Header */}
          <div className="mt-7 mb-3 text-center">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#454846] dark:text-[#C1C8C1]">
              {featuredEyebrow}
            </span>
            <h2 className="mt-0.5 font-serif text-[24px] font-bold leading-tight text-[#073D30] dark:text-[#F4F0E8]">
              {featuredTitle === defaultFeaturedTitle ? (
                <>
                  {BLOG_HERO_COPY.expandedHeadingPrefix}{' '}
                  <em className="relative inline-block not-italic text-[#C5A36A] dark:text-[#E5C158]">
                    {BLOG_HERO_COPY.expandedHeadingAccent}
                    <GoldAccentUnderline />
                  </em>
                </>
              ) : (
                featuredTitle
              )}
            </h2>
          </div>

          {/* Mobile Interactive Featured Insights Card Stack */}
          <MobileFeaturedInsightsDeck
            articles={[center, left, right].filter(
              (a): a is BlogArticle => Boolean(a)
            )}
          />
        </div>

        <BlogHeroBottomWave />
      </div>
    </section>
  );
}

export default BlogEditorialHero;

function MobileFeaturedInsightsDeck({
  articles,
}: {
  articles: BlogArticle[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const total = articles.length;

  if (total === 0) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <div className="mt-4">
      <div
        className="relative h-[315px] w-full pb-4 sm:h-[350px]"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || total <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          touchStartX.current = null;
          if (delta < -40) goNext();
          else if (delta > 40) goPrev();
        }}
      >
        {articles.map((art, idx) => {
          const offset = (idx - activeIndex + total) % total;
          const isFront = offset === 0;
          const layerClass =
            offset === 0
              ? 'z-30 translate-y-0 scale-100 opacity-100 pointer-events-auto'
              : offset === 1
                ? 'z-20 translate-y-2.5 scale-[0.95] opacity-85 pointer-events-none'
                : 'z-10 translate-y-5 scale-[0.90] opacity-60 pointer-events-none';

          return (
            <div
              key={art.id}
              aria-hidden={!isFront}
              className={`absolute inset-x-0 top-0 h-[295px] w-full origin-bottom rounded-[18px] transition-all duration-300 ease-out transform-gpu sm:h-[330px] ${layerClass}`}
            >
              <FeaturedInsightCardContent
                article={art}
                variant={isFront ? 'center' : 'side'}
                priority={idx === 0}
                isInteractive={isFront}
                alwaysShowOverlay
              />
            </div>
          );
        })}
      </div>

      {total > 1 ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous featured insight"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-white/80 text-[#073D30] shadow-xs transition active:scale-95 dark:border-[#C9A45C]/30 dark:bg-[#0D1E17]/90 dark:text-[#F4F0E8]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2">
            {articles.map((art, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View featured insight ${idx + 1}`}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    active
                      ? 'w-6 bg-[#073D30] dark:bg-[#C9A45C]'
                      : 'w-2 bg-[#073D30]/25 dark:bg-white/25'
                  }`}
                />
              );
            })}
            <span className="ml-1 text-[11px] font-semibold tabular-nums text-[#454846] dark:text-[#C1C8C1]">
              {activeIndex + 1} / {total}
            </span>
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next featured insight"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-white/80 text-[#073D30] shadow-xs transition active:scale-95 dark:border-[#C9A45C]/30 dark:bg-[#0D1E17]/90 dark:text-[#F4F0E8]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
