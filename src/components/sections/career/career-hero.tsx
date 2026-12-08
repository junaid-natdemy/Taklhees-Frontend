'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BriefcaseBusiness,
  Gem,
  PlayCircle,
  TrendingUp,
  Users,
} from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import {
  AccentHeadingWord,
  renderHeadingWithUaeFlag,
} from '@/components/ui/heading-accent';
import { ThemeImage } from '@/components/ui/theme-image';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsMedia, cmsText } from '@/lib/cms/section-helpers';
import { cn } from '@/lib/utils';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const VALUE_PILLARS = [
  {
    title: 'Growing Team',
    subtitle: 'Talented & Diverse',
    icon: Users,
  },
  {
    title: 'Career Growth',
    subtitle: 'Learn & Advance',
    icon: TrendingUp,
  },
  {
    title: 'Meaningful Work',
    subtitle: 'Real UAE Impact',
    icon: Gem,
  },
] as const;

function splitCareerHeadline(headline: string): {
  lead: string;
  accent: string;
} {
  const takhleesMatch = headline.match(/^(.*?)(\bTakhlees\b)(.*)$/i);
  if (takhleesMatch) {
    const before = takhleesMatch[1]?.trimEnd() ?? '';
    const word = takhleesMatch[2] ?? 'Takhlees';
    const after = takhleesMatch[3]?.trimStart() ?? '';
    return {
      lead: before,
      accent: after ? `${word} ${after}` : word,
    };
  }

  const words = headline.trim().split(/\s+/);
  if (words.length >= 2) {
    return {
      lead: words.slice(0, -1).join(' '),
      accent: words[words.length - 1] ?? '',
    };
  }
  return { lead: headline, accent: '' };
}

interface CareerHeroProps {
  cmsSection?: PublicPageSectionPayload;
}

export function CareerHero({ cmsSection }: CareerHeroProps) {
  const prefersReducedMotion = useReducedMotion();

  const eyebrow = cmsText(cmsSection, 'eyebrow', 'CAREER AT TAKHLEES');
  const title = cmsText(cmsSection, 'title', 'Build Your Career with Takhlees');
  const subtitle = cmsText(
    cmsSection,
    'subtitle',
    'Grow your career with a trusted UAE business consultancy. Join a team helping businesses and people succeed across the UAE.'
  );
  const primaryCtaLabel = cmsText(
    cmsSection,
    'primary_cta_label',
    'Explore Openings'
  );
  const secondaryCtaLabel = cmsText(
    cmsSection,
    'secondary_cta_label',
    'Life at Takhlees'
  );
  const heroPhoto = cmsMedia(
    cmsSection,
    'hero_office_skyline',
    '/images/career/career-office-skyline.webp',
    'Modern Dubai corporate office overlooking the Burj Khalifa skyline'
  );
  const valuePillars = [
    {
      title: cmsText(cmsSection, 'pillar_1_title', VALUE_PILLARS[0].title),
      subtitle: cmsText(
        cmsSection,
        'pillar_1_subtitle',
        VALUE_PILLARS[0].subtitle
      ),
      icon: VALUE_PILLARS[0].icon,
    },
    {
      title: cmsText(cmsSection, 'pillar_2_title', VALUE_PILLARS[1].title),
      subtitle: cmsText(
        cmsSection,
        'pillar_2_subtitle',
        VALUE_PILLARS[1].subtitle
      ),
      icon: VALUE_PILLARS[1].icon,
    },
    {
      title: cmsText(cmsSection, 'pillar_3_title', VALUE_PILLARS[2].title),
      subtitle: cmsText(
        cmsSection,
        'pillar_3_subtitle',
        VALUE_PILLARS[2].subtitle
      ),
      icon: VALUE_PILLARS[2].icon,
    },
  ];

  const { lead, accent } = splitCareerHeadline(title);

  const reveal = (delay: number) =>
    prefersReducedMotion
      ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: EDITORIAL_EASE },
        };

  const handleExploreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('current-opportunities');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <section
      aria-labelledby="career-hero-title"
      className="relative isolate overflow-hidden bg-[#F7F5F0] text-[#212121] transition-colors duration-300 dark:bg-[#080909] dark:text-[#F4F1EA]"
    >
      {/* ------------------------------------------------------------------ */}
      {/* 1. Approved Gallery Hero Atmospheric Backdrop & Subtle Skyline     */}
      {/* ------------------------------------------------------------------ */}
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
          className="object-cover object-center opacity-70 dark:opacity-75"
        />

        {/* Environmental Right-Half Corporate Office & Dubai Skyline (Desktop Full-Bleed) */}
        <div
          className="hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[62%] xl:w-[60%]"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 22%, rgba(0,0,0,0.88) 48%, #000 72%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 22%, rgba(0,0,0,0.88) 48%, #000 72%)',
          }}
        >
          <Image
            src={heroPhoto.url}
            alt={heroPhoto.alt}
            fill
            priority
            sizes="62vw"
            className="object-cover object-center opacity-90 dark:opacity-75"
          />
          {/* Atmospheric Left/Top/Bottom Edge Transitions */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F7F5F0] via-[#F7F5F0]/35 to-transparent dark:from-[#080909] dark:via-[#080909]/45" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/55 to-transparent dark:from-[#080909] dark:via-[#080909]/65" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F7F5F0]/80 via-[#F7F5F0]/25 to-transparent dark:from-[#080909]/85 dark:via-[#080909]/35" />
        </div>

        {/* Left Editorial Column Readability Scrim */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_64%_at_24%_48%,rgba(247,245,240,0.88)_0%,rgba(247,245,240,0.52)_58%,transparent_100%)] dark:bg-[radial-gradient(ellipse_62%_64%_at_24%_48%,rgba(8,9,9,0.86)_0%,rgba(8,9,9,0.5)_58%,transparent_100%)]" />

        {/* Seamless Top-Edge Blend into Floating Navbar */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/75 to-transparent dark:from-[#080909] dark:via-[#080909]/80 sm:h-28" />

        {/* Restrained Bottom-Left Dubai Skyline Silhouette */}
        <div
          className="absolute bottom-4 left-0 h-[145px] w-[420px] opacity-15 dark:opacity-15 sm:h-[175px] sm:w-[480px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 85% 75% at 32% 72%, #000 18%, rgba(0,0,0,0.4) 55%, transparent 92%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 75% at 32% 72%, #000 18%, rgba(0,0,0,0.4) 55%, transparent 92%)',
          }}
        >
          <ThemeImage
            lightSrc="/images/dubai-skyline-hero-light.webp"
            darkSrc="/images/dubai-skyline-hero-dark.webp"
            alt=""
            fill
            unoptimized
            sizes="480px"
            className="object-cover object-left-bottom"
          />
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 2. Two-Column Editorial Content & Integrated Liquid-Glass Panel    */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-20 pb-8 sm:px-6 sm:pt-22 sm:pb-10 lg:px-8 lg:pt-[90px] lg:pb-12">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[0.94fr_1.06fr] lg:gap-10 xl:gap-12">
          {/* LEFT — CAREER INTRODUCTION */}
          <div className="min-w-0 lg:py-8">
            {/* Eyebrow Badge */}
            <motion.div {...reveal(0.03)} className="mb-3">
              <span className="category-control-liquid-glass inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/40 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#146736] dark:border-[#C9A45C]/30 dark:text-[#6EE7A8]">
                <BriefcaseBusiness
                  className="h-3.5 w-3.5 shrink-0 text-[#146736] dark:text-[#D9BA73]"
                  aria-hidden="true"
                />
                <span>{eyebrow}</span>
              </span>
            </motion.div>

            {/* Editorial H1 */}
            <motion.h1
              id="career-hero-title"
              {...reveal(0.08)}
              className="font-serif text-[2.2rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#212121] dark:text-[#F4F1EA] sm:text-[2.75rem] lg:text-[3.15rem] xl:text-[3.4rem]"
            >
              <span>{renderHeadingWithUaeFlag(lead)}</span>
              {accent ? (
                <>
                  {' '}
                  <AccentHeadingWord color="emerald">
                    {accent}
                  </AccentHeadingWord>
                </>
              ) : null}
            </motion.h1>

            {/* Concise Supporting Copy */}
            <motion.p
              {...reveal(0.13)}
              className="mt-3.5 max-w-[32rem] text-[15px] leading-[1.62] text-[#4A554E] dark:text-[#B4BEB7] sm:text-[15.5px]"
            >
              {subtitle}
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              {...reveal(0.18)}
              className="mt-6 flex flex-wrap items-center gap-3.5"
            >
              <LiquidButton
                variant="emerald"
                size="default"
                asChild
                className="h-10 px-6 text-[13.5px] font-semibold"
              >
                <Link href="#current-opportunities" onClick={handleExploreClick}>
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </LiquidButton>

              <LiquidButton
                variant="glass"
                size="default"
                asChild
                className="category-control-liquid-glass h-10 border-[#146736]/18 px-5 text-[13.5px] font-semibold text-[#1E2B23] hover:border-[#146736]/45 dark:border-white/15 dark:text-[#F4F1EA] dark:hover:border-[#2EB04B]/45"
              >
                <Link href="/ae/gallery">
                  <PlayCircle
                    className="h-4 w-4 text-[#146736] dark:text-[#2EB04B]"
                    aria-hidden="true"
                  />
                  <span>{secondaryCtaLabel}</span>
                </Link>
              </LiquidButton>
            </motion.div>
          </div>

          {/* RIGHT — MOBILE/TABLET SEAMLESS IMAGE + FLOATING LIQUID-GLASS PANEL */}
          <motion.div
            {...(prefersReducedMotion
              ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
              : {
                  initial: { opacity: 0, y: 10 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.55, delay: 0.14, ease: EDITORIAL_EASE },
                })}
            className="relative flex w-full flex-col justify-end lg:min-h-[380px]"
          >
            {/* Mobile / Tablet Full-Bleed Softly Blended Office View (Zero Box Borders) */}
            <div
              className="relative -mx-4 h-[230px] sm:-mx-6 sm:h-[290px] lg:hidden"
              style={{
                maskImage:
                  'linear-gradient(to bottom, transparent 0%, #000 18%, #000 84%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0%, #000 18%, #000 84%, transparent 100%)',
              }}
            >
              <Image
                src={heroPhoto.url}
                alt={heroPhoto.alt}
                fill
                priority
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>

            {/* Translucent Liquid-Glass 3-Pillar Panel Over Lower Visual Environment */}
            <div className="service-item-liquid-glass relative -mt-12 overflow-hidden rounded-[20px] px-4 py-3.5 sm:-mt-14 sm:px-6 sm:py-4 lg:mt-0 lg:mb-1">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent opacity-90 dark:via-white/45"
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:divide-x sm:divide-[#146736]/15 dark:sm:divide-white/15">
                {valuePillars.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className={cn(
                        'flex items-center gap-3 sm:flex-col sm:items-center sm:gap-1 sm:text-center',
                        idx > 0 && 'sm:pl-3'
                      )}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/85 bg-white/60 text-[#146736] shadow-[inset_0_1px_0_rgba(255,255,255,0.92)] dark:border-white/15 dark:bg-[#12291C]/75 dark:text-[#6EE7A8]">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-bold leading-tight text-[#111E16] dark:text-[#F4F1EA]">
                          {pillar.title}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-[#37473E] dark:text-[#AEC0B5]">
                          {pillar.subtitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 3. Approved Gallery Hero Emerald & Champagne Bottom Wave           */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 86"
          preserveAspectRatio="none"
          fill="none"
          className="block h-[44px] w-full sm:h-[54px] lg:h-[62px]"
        >
          <defs>
            <linearGradient
              id="career-bottom-emerald"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#04301E" />
              <stop offset="48%" stopColor="#085A38" />
              <stop offset="100%" stopColor="#032617" />
            </linearGradient>
            <linearGradient
              id="career-bottom-gold"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.22" />
              <stop offset="38%" stopColor="#F5DDA0" stopOpacity="0.88" />
              <stop offset="72%" stopColor="#C9A45C" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          <path
            d="M0 36 C 280 12, 620 66, 990 32 C 1200 14, 1350 26, 1440 38 L1440 86 L0 86 Z"
            className="fill-[#146736]/14 dark:fill-[#18A86A]/14"
          />
          <path
            d="M0 52 C 340 24, 710 72, 1090 40 C 1270 24, 1380 38, 1440 46 L1440 86 L0 86 Z"
            fill="url(#career-bottom-emerald)"
          />
          <path
            d="M0 52 C 340 24, 710 72, 1090 40 C 1270 24, 1380 38, 1440 46"
            stroke="url(#career-bottom-gold)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </section>
  );
}
