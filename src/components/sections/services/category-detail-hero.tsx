'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  Building2,
  ChevronRight,
  FolderOpen,
  Home,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  AccentHeadingWord,
  UaeFlagText,
  renderHeadingWithUaeFlag,
} from '@/components/ui/heading-accent';
import { ThemeImage } from '@/components/ui/theme-image';
import type { ServiceCategoryDetail } from '@/lib/api/services';
import { cn } from '@/lib/utils';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DEFAULT_LIGHT_SKYLINE = '/images/services/services-hero-skyline-light.webp';
const DEFAULT_DARK_SKYLINE = '/images/services/services-hero-skyline-dark.webp';

function splitCategoryHeading(name: string): {
  lead: string;
  accent: string;
} {
  const ampIdx = name.lastIndexOf('&');
  if (ampIdx > 0 && ampIdx < name.length - 1) {
    return {
      lead: name.slice(0, ampIdx).trimEnd(),
      accent: `& ${name.slice(ampIdx + 1).trim()}`,
    };
  }
  const words = name.trim().split(/\s+/);
  if (words.length >= 3) {
    return {
      lead: words.slice(0, -1).join(' '),
      accent: words[words.length - 1] ?? '',
    };
  }
  return { lead: name, accent: '' };
}

interface CategoryDetailHeroProps {
  category: ServiceCategoryDetail;
}

export function CategoryDetailHero({ category }: CategoryDetailHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const formattedNumber = String(category.sequence_number).padStart(2, '0');
  const count = category.published_services_count;
  const countLabel =
    count > 0
      ? `${count} ${count === 1 ? 'Service' : 'Services'}`
      : 'Directory Active';
  const { lead, accent } = splitCategoryHeading(category.name);

  const reveal = (delay: number) =>
    prefersReducedMotion
      ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay, ease: EDITORIAL_EASE },
        };

  return (
    <section
      aria-labelledby="category-hero-title"
      className="relative isolate overflow-hidden bg-[#F7F5F0] text-[#212121] transition-colors duration-300 dark:bg-[#080909] dark:text-[#F4F1EA] lg:min-h-[540px] xl:min-h-[570px]"
    >
      {/* ------------------------------------------------------------------ */}
      {/* 1. Ambient Ivory / Obsidian Canvas                                  */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background: [
              'radial-gradient(62% 58% at 18% 40%, rgba(255, 254, 250, 0.94) 0%, rgba(247, 245, 240, 0) 70%)',
              'radial-gradient(48% 52% at 96% 12%, rgba(20, 103, 54, 0.10) 0%, rgba(20, 103, 54, 0) 72%)',
              'radial-gradient(50% 44% at 64% 76%, rgba(46, 176, 75, 0.05) 0%, rgba(46, 176, 75, 0) 75%)',
              'radial-gradient(40% 34% at 32% 58%, rgba(201, 164, 92, 0.06) 0%, rgba(201, 164, 92, 0) 72%)',
            ].join(', '),
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background: [
              'radial-gradient(58% 55% at 16% 40%, rgba(16, 40, 27, 0.42) 0%, rgba(8, 9, 9, 0) 72%)',
              'radial-gradient(48% 52% at 94% 12%, rgba(46, 176, 75, 0.14) 0%, rgba(8, 9, 9, 0) 72%)',
              'radial-gradient(50% 42% at 68% 72%, rgba(20, 103, 54, 0.14) 0%, rgba(8, 9, 9, 0) 75%)',
              'radial-gradient(38% 34% at 34% 58%, rgba(201, 164, 92, 0.06) 0%, rgba(8, 9, 9, 0) 72%)',
            ].join(', '),
          }}
        />

        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/80 to-transparent dark:from-[#080909] dark:via-[#080909]/80" />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 2. Editorial Left Column Content                                   */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative z-[4] mx-auto max-w-7xl px-4 pt-20 pb-0 sm:px-6 sm:pt-24 lg:px-8 lg:pt-28 lg:pb-32 xl:pb-36">
        <div className="relative z-10 max-w-[39rem] py-3 sm:py-4">
          {/* Plain Editorial Breadcrumb: Home -> Services -> Current Category */}
          <motion.nav
            {...reveal(0.04)}
            aria-label="Breadcrumb"
            className="mb-4 flex max-w-full flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#526058] dark:text-[#98A89F]"
          >
            <Link
              href="/ae"
              className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-[#146736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/60 dark:hover:text-[#2EB04B]"
            >
              <Home className="h-3.5 w-3.5 text-[#146736] dark:text-[#2EB04B]" />
              <span>Home</span>
            </Link>
            <ChevronRight
              aria-hidden="true"
              className="h-3.5 w-3.5 text-[#8A948D] dark:text-[#66776E]"
            />
            <Link
              href="/ae/services#service-categories"
              className="rounded-sm transition-colors hover:text-[#146736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/60 dark:hover:text-[#2EB04B]"
            >
              Services
            </Link>
            <ChevronRight
              aria-hidden="true"
              className="h-3.5 w-3.5 text-[#8A948D] dark:text-[#66776E]"
            />
            <span
              aria-current="page"
              className="truncate font-semibold text-[#212121] dark:text-[#F4F1EA]"
            >
              {category.short_tab_label || category.name}
            </span>
          </motion.nav>

          {/* Small Liquid-Glass Category Label */}
          <motion.div {...reveal(0.09)} className="mb-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/45 bg-white/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#146736] shadow-[0_4px_14px_-4px_rgba(16,42,26,0.10),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md dark:border-[#C9A45C]/30 dark:bg-[#0D1E16]/75 dark:text-[#6EE7A8]">
              <FolderOpen
                className="h-3.5 w-3.5 text-[#146736] dark:text-[#D9BA73]"
                aria-hidden="true"
              />
              <span>Service Category · {formattedNumber}</span>
            </span>
          </motion.div>

          {/* Dynamic Category Headline */}
          <motion.h1
            id="category-hero-title"
            {...reveal(0.14)}
            className="font-serif text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] text-[#212121] dark:text-[#F4F1EA] sm:text-[2.6rem] lg:text-[3rem] xl:text-[3.3rem]"
          >
            <span>{renderHeadingWithUaeFlag(lead)}</span>
            {accent ? (
              <>
                {' '}
                {/^UAE$/i.test(accent.trim()) ? (
                  <UaeFlagText word={accent.trim()} />
                ) : (
                  <AccentHeadingWord color="emerald">
                    {accent}
                  </AccentHeadingWord>
                )}
              </>
            ) : null}
          </motion.h1>

          {/* CMS Category Description */}
          {category.description ? (
            <motion.p
              {...reveal(0.2)}
              className="mt-4 max-w-[35rem] text-[15px] leading-[1.65] text-[#4A554E] dark:text-[#B4BEB7] sm:text-[16px]"
            >
              {category.description}
            </motion.p>
          ) : null}

          {/* Liquid-Glass Supporting Information Capsules */}
          <motion.div
            {...reveal(0.26)}
            className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/65 px-4 py-2 text-[12.5px] font-semibold text-[#1E2E25] shadow-[0_8px_22px_-8px_rgba(16,42,26,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-lg dark:border-white/15 dark:bg-[#0E2218]/70 dark:text-[#EDF4EF] dark:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)]">
              <Layers
                className="h-4 w-4 text-[#146736] dark:text-[#2EB04B]"
                aria-hidden="true"
              />
              <span>{countLabel}</span>
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/65 px-4 py-2 text-[12.5px] font-semibold text-[#1E2E25] shadow-[0_8px_22px_-8px_rgba(16,42,26,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-lg dark:border-white/15 dark:bg-[#0E2218]/70 dark:text-[#EDF4EF] dark:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)]">
              <Building2
                className="h-4 w-4 text-[#146736] dark:text-[#2EB04B]"
                aria-hidden="true"
              />
              <span>UAE Wide Support</span>
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/65 px-4 py-2 text-[12.5px] font-semibold text-[#1E2E25] shadow-[0_8px_22px_-8px_rgba(16,42,26,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-lg dark:border-white/15 dark:bg-[#0E2218]/70 dark:text-[#EDF4EF] dark:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)]">
              <ShieldCheck
                className="h-4 w-4 text-[#146736] dark:text-[#D9BA73]"
                aria-hidden="true"
              />
              <span>End-to-End Assistance</span>
            </span>
          </motion.div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 3. Static Architectural Dubai Skyline Visual                       */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none relative z-[2] -mt-2 h-[240px] w-full select-none overflow-hidden sm:h-[310px] md:h-[340px]',
          'lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[78%] xl:w-[76%]'
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 920 760"
          fill="none"
          className="pointer-events-none absolute bottom-[-2%] right-[-4%] z-[3] h-[94%] w-[94%] lg:bottom-[4%] lg:right-[2%] lg:h-[88%] lg:w-[74%]"
        >
          <defs>
            <linearGradient
              id="categoryHeroHaloGoldArc"
              x1="15%"
              y1="100%"
              x2="85%"
              y2="5%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0" />
              <stop offset="30%" stopColor="#C9A45C" stopOpacity="0.46" />
              <stop offset="68%" stopColor="#D6B572" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#C9A45C" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle
            cx="545"
            cy="435"
            r="340"
            stroke="url(#categoryHeroHaloGoldArc)"
            strokeWidth="1.25"
          />
        </svg>

        <div
          className="relative h-full w-full lg:top-2 lg:h-[calc(100%-0.5rem)]"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 24%, rgba(0,0,0,0.82) 48%, #000 66%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 24%, rgba(0,0,0,0.82) 48%, #000 66%)',
          }}
        >
          <ThemeImage
            lightSrc={DEFAULT_LIGHT_SKYLINE}
            darkSrc={DEFAULT_DARK_SKYLINE}
            alt="Dubai architectural skyline with Burj Khalifa and Museum of the Future"
            fill
            priority
            draggable={false}
            sizes="(max-width: 1023px) 100vw, 76vw"
            className="select-none object-cover object-[84%_bottom] sm:object-[78%_bottom] lg:object-right-bottom"
          />

          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/60 to-transparent dark:from-[#080909] dark:via-[#080909]/60 lg:h-24"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F7F5F0]/80 via-[#F7F5F0]/20 to-transparent dark:from-[#080909]/85 dark:via-[#080909]/25 lg:h-24"
          />
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 4. Flowing Emerald, Ivory & Champagne-Gold Horizon Waves           */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-[6] -mt-14 h-[90px] w-full sm:-mt-20 sm:h-[118px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[140px] xl:h-[155px]"
      >
        <svg
          viewBox="0 0 1440 220"
          fill="none"
          preserveAspectRatio="none"
          className="h-full w-full dark:hidden"
        >
          <defs>
            <linearGradient
              id="catWaveSageLight"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="60%"
            >
              <stop offset="0%" stopColor="#E4ECE6" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#DCE8DF" stopOpacity="0.88" />
              <stop offset="82%" stopColor="#CADCD0" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#E8EFE9" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient
              id="catWaveEmeraldMainLight"
              x1="5%"
              y1="55%"
              x2="95%"
              y2="15%"
            >
              <stop offset="0%" stopColor="#0C4A28" />
              <stop offset="48%" stopColor="#146736" />
              <stop offset="80%" stopColor="#0F562F" />
              <stop offset="100%" stopColor="#0A3B1F" />
            </linearGradient>
            <linearGradient
              id="catWaveEmeraldCrestLight"
              x1="55%"
              y1="20%"
              x2="100%"
              y2="90%"
            >
              <stop offset="0%" stopColor="#1C7C44" stopOpacity="0.82" />
              <stop offset="65%" stopColor="#0E522C" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#093B1F" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient
              id="catWaveGoldRimLight"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.18" />
              <stop offset="35%" stopColor="#D8B874" stopOpacity="0.88" />
              <stop offset="72%" stopColor="#C9A45C" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#B89146" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72 L1460 220 L-20 220 Z"
            fill="url(#catWaveSageLight)"
          />
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72"
            stroke="url(#catWaveGoldRimLight)"
            strokeWidth="1.2"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76 L1460 220 L-20 220 Z"
            fill="url(#catWaveEmeraldMainLight)"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76"
            stroke="url(#catWaveGoldRimLight)"
            strokeWidth="1.6"
          />
          <path
            d="M720 220 C915 150 1125 95 1460 118 L1460 220 Z"
            fill="url(#catWaveEmeraldCrestLight)"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148 L1460 224 L-20 224 Z"
            fill="#F7F5F0"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148"
            stroke="url(#catWaveGoldRimLight)"
            strokeWidth="1.35"
          />
        </svg>

        <svg
          viewBox="0 0 1440 220"
          fill="none"
          preserveAspectRatio="none"
          className="hidden h-full w-full dark:block"
        >
          <defs>
            <linearGradient
              id="catWaveMistDark"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="60%"
            >
              <stop offset="0%" stopColor="#12281C" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#173827" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#0E2117" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient
              id="catWaveEmeraldMainDark"
              x1="5%"
              y1="55%"
              x2="95%"
              y2="15%"
            >
              <stop offset="0%" stopColor="#092B18" />
              <stop offset="50%" stopColor="#114C2C" />
              <stop offset="82%" stopColor="#1B6A3F" />
              <stop offset="100%" stopColor="#0B2E1B" />
            </linearGradient>
            <linearGradient
              id="catWaveEmeraldCrestDark"
              x1="55%"
              y1="20%"
              x2="100%"
              y2="90%"
            >
              <stop offset="0%" stopColor="#2EB04B" stopOpacity="0.28" />
              <stop offset="65%" stopColor="#0E3D23" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#071E12" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient
              id="catWaveGoldRimDark"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.12" />
              <stop offset="38%" stopColor="#D8B874" stopOpacity="0.68" />
              <stop offset="72%" stopColor="#C9A45C" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#B89146" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72 L1460 220 L-20 220 Z"
            fill="url(#catWaveMistDark)"
          />
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72"
            stroke="url(#catWaveGoldRimDark)"
            strokeWidth="1.15"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76 L1460 220 L-20 220 Z"
            fill="url(#catWaveEmeraldMainDark)"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76"
            stroke="url(#catWaveGoldRimDark)"
            strokeWidth="1.5"
          />
          <path
            d="M720 220 C915 150 1125 95 1460 118 L1460 220 Z"
            fill="url(#catWaveEmeraldCrestDark)"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148 L1460 224 L-20 224 Z"
            fill="#080909"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148"
            stroke="url(#catWaveGoldRimDark)"
            strokeWidth="1.25"
          />
        </svg>
      </div>
    </section>
  );
}
