'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  FolderOpen,
  Headset,
  Home,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import {
  AccentHeadingWord,
  UaeFlagText,
  renderHeadingWithUaeFlag,
} from '@/components/ui/heading-accent';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import { ThemeImage } from '@/components/ui/theme-image';
import type {
  ServiceCategoryDetail,
  ServiceItemRecord,
} from '@/lib/api/services';
import { cn } from '@/lib/utils';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SKYLINE_LIGHT = '/images/services/services-hero-skyline-light.webp';
const SKYLINE_DARK = '/images/services/services-hero-skyline-dark.webp';

function splitServiceHeading(title: string): {
  lead: string;
  accent: string;
} {
  const ampIdx = title.lastIndexOf('&');
  if (ampIdx > 0 && ampIdx < title.length - 1) {
    return {
      lead: title.slice(0, ampIdx).trimEnd(),
      accent: `& ${title.slice(ampIdx + 1).trim()}`,
    };
  }
  const words = title.trim().split(/\s+/);
  if (words.length >= 3) {
    return {
      lead: words.slice(0, -1).join(' '),
      accent: words[words.length - 1] ?? '',
    };
  }
  return { lead: title, accent: '' };
}

interface ResolvedServiceVisual {
  src: string;
  darkSrc?: string;
  alt: string;
}

function resolveServiceVisual(
  category: ServiceCategoryDetail,
  service: ServiceItemRecord
): ResolvedServiceVisual {
  const cmsImage = service.thumbnail || service.image;
  if (cmsImage && typeof cmsImage === 'string' && cmsImage.trim().length > 0) {
    return {
      src: cmsImage.trim(),
      alt: `${service.title} — ${category.name} | Takhlees Business UAE`,
    };
  }

  const haystack = [
    service.slug,
    service.title,
    service.authority,
    category.slug,
    category.name,
  ]
    .join(' ')
    .toLowerCase();

  if (
    haystack.includes('adek') ||
    haystack.includes('adec') ||
    haystack.includes('khda') ||
    haystack.includes('education') ||
    haystack.includes('school') ||
    haystack.includes('nursery') ||
    haystack.includes('university') ||
    haystack.includes('training') ||
    haystack.includes('academic')
  ) {
    return {
      src: '/images/classroom-training.webp',
      alt: `${service.title} — UAE educational institution and regulatory approvals visual`,
    };
  }

  if (
    /\bdoh\b/.test(haystack) ||
    /\bdha\b/.test(haystack) ||
    haystack.includes('medical') ||
    haystack.includes('health') ||
    haystack.includes('clinic') ||
    haystack.includes('hospital')
  ) {
    return {
      src: '/images/services/doh-licensing.webp',
      alt: `${service.title} — UAE healthcare and medical licensing visual`,
    };
  }

  if (
    haystack.includes('visa') ||
    haystack.includes('immigration') ||
    haystack.includes('golden') ||
    haystack.includes('emirates-id') ||
    haystack.includes('emirates id') ||
    haystack.includes('residence') ||
    haystack.includes('family') ||
    haystack.includes('domestic')
  ) {
    return {
      src: '/images/services/family-visa.webp',
      alt: `${service.title} — UAE residency and immigration service visual`,
    };
  }

  if (
    haystack.includes('vat') ||
    haystack.includes('tax') ||
    haystack.includes('bank') ||
    haystack.includes('accounting') ||
    haystack.includes('audit') ||
    haystack.includes('icv') ||
    haystack.includes('iso') ||
    haystack.includes('trademark') ||
    haystack.includes('copyright')
  ) {
    return {
      src: '/images/services/vat-filing.webp',
      alt: `${service.title} — UAE corporate compliance and financial visual`,
    };
  }

  if (
    haystack.includes('attestation') ||
    haystack.includes('notary') ||
    haystack.includes('mofa') ||
    haystack.includes('legal') ||
    haystack.includes('translation') ||
    haystack.includes('contract')
  ) {
    return {
      src: '/images/document-signing.jpg',
      alt: `${service.title} — UAE document attestation and legal clearing visual`,
    };
  }

  if (
    haystack.includes('pro') ||
    haystack.includes('labour') ||
    haystack.includes('mohre') ||
    haystack.includes('tadbeer') ||
    haystack.includes('government') ||
    haystack.includes('establishment')
  ) {
    return {
      src: '/images/services/pro-service.webp',
      alt: `${service.title} — UAE corporate PRO and government liaison visual`,
    };
  }

  if (
    haystack.includes('business') ||
    haystack.includes('company') ||
    haystack.includes('trade') ||
    haystack.includes('license') ||
    haystack.includes('licence') ||
    haystack.includes('formation') ||
    haystack.includes('commercial')
  ) {
    return {
      src: '/images/corporate-towers.jpg',
      alt: `${service.title} — UAE business setup and corporate licensing visual`,
    };
  }

  return {
    src: SKYLINE_LIGHT,
    darkSrc: SKYLINE_DARK,
    alt: `${service.title} — Takhlees Business UAE architectural visual`,
  };
}

interface ServiceDetailHeroProps {
  category: ServiceCategoryDetail;
  service: ServiceItemRecord;
}

export function ServiceDetailHero({
  category,
  service,
}: ServiceDetailHeroProps) {
  const prefersReducedMotion = useReducedMotion();

  const categoryPath = `/ae/services/${category.slug}`;
  const categoryLabel = category.short_tab_label || category.name;
  const { lead, accent } = splitServiceHeading(service.title);
  const visual = resolveServiceVisual(category, service);

  // Compact two-column scope highlights directly from CMS deliverables
  const featuredDeliverables = service.deliverables.slice(0, 6);

  const assistanceHref = '#request-proposal';
  const supportHref = `/ae/contact?service=${encodeURIComponent(
    service.title
  )}&support=true#contact`;

  const reveal = (delay: number) =>
    prefersReducedMotion
      ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: EDITORIAL_EASE },
        };

  // Strictly CMS-backed metadata items (no generated reference numbers)
  const infoStripItems: Array<{
    label: string;
    value: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    ...(service.authority
      ? [
          {
            label: 'Issuing Authority',
            value: service.authority,
            icon: ShieldCheck,
          },
        ]
      : []),
    {
      label: 'Service Type',
      value: category.name,
      icon: Building2,
    },
    ...(service.deliverables.length > 0
      ? [
          {
            label: 'Included Scope',
            value: `${service.deliverables.length} ${
              service.deliverables.length === 1 ? 'Deliverable' : 'Deliverables'
            }`,
            icon: Layers,
          },
        ]
      : []),
  ];

  const stripGridCols =
    infoStripItems.length >= 3
      ? 'sm:grid-cols-3'
      : infoStripItems.length === 2
        ? 'sm:grid-cols-2'
        : 'sm:grid-cols-1';

  return (
    <section
      aria-labelledby="service-hero-title"
      className="relative isolate overflow-hidden bg-[#F7F5F0] text-[#212121] transition-colors duration-300 dark:bg-[#080909] dark:text-[#F4F1EA]"
    >
      {/* ------------------------------------------------------------------ */}
      {/* 1. Approved Takhlees Ivory/Obsidian Ambient & Skyline Atmosphere   */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      >
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background: [
              'radial-gradient(60% 56% at 18% 34%, rgba(255, 254, 250, 0.94) 0%, rgba(247, 245, 240, 0) 70%)',
              'radial-gradient(46% 50% at 92% 14%, rgba(20, 103, 54, 0.10) 0%, rgba(20, 103, 54, 0) 72%)',
              'radial-gradient(44% 40% at 72% 76%, rgba(46, 176, 75, 0.05) 0%, rgba(46, 176, 75, 0) 75%)',
              'radial-gradient(38% 34% at 32% 58%, rgba(201, 164, 92, 0.06) 0%, rgba(201, 164, 92, 0) 72%)',
            ].join(', '),
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background: [
              'radial-gradient(58% 55% at 16% 34%, rgba(16, 40, 27, 0.42) 0%, rgba(8, 9, 9, 0) 72%)',
              'radial-gradient(46% 50% at 92% 14%, rgba(46, 176, 75, 0.14) 0%, rgba(8, 9, 9, 0) 72%)',
              'radial-gradient(44% 40% at 72% 76%, rgba(20, 103, 54, 0.14) 0%, rgba(8, 9, 9, 0) 75%)',
              'radial-gradient(36% 34% at 34% 58%, rgba(201, 164, 92, 0.06) 0%, rgba(8, 9, 9, 0) 72%)',
            ].join(', '),
          }}
        />

        {/* Feathered Dubai Skyline Horizon Atmosphere */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-6 mx-auto h-[280px] max-w-[1440px] opacity-35 dark:opacity-35 sm:h-[360px] lg:bottom-4 lg:h-[420px] lg:opacity-45 lg:dark:opacity-45"
          style={{
            maskImage:
              'radial-gradient(ellipse 84% 72% at 62% 52%, #000 22%, rgba(0,0,0,0.48) 58%, transparent 92%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 72% at 62% 52%, #000 22%, rgba(0,0,0,0.48) 58%, transparent 92%)',
          }}
        >
          <ThemeImage
            lightSrc={SKYLINE_LIGHT}
            darkSrc={SKYLINE_DARK}
            alt=""
            fill
            unoptimized
            sizes="1440px"
            className="object-cover object-right-bottom"
          />
        </div>

        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/80 to-transparent dark:from-[#080909] dark:via-[#080909]/80" />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 2. Compact First-Screen Service Hero & Overview Composition        */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-[74px] pb-3 sm:px-6 sm:pt-[78px] sm:pb-4 lg:px-8 lg:pt-[84px] lg:pb-4">
        {/* Compact Breadcrumb: Home -> Services -> Category -> Service Name */}
        <motion.nav
          {...reveal(0.02)}
          aria-label="Breadcrumb"
          className="mb-2.5 flex max-w-full flex-wrap items-center gap-1.5 text-[11.5px] font-medium text-[#526058] dark:text-[#98A89F]"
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
          <Link
            href={categoryPath}
            className="max-w-[160px] truncate rounded-sm transition-colors hover:text-[#146736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/60 dark:hover:text-[#2EB04B] sm:max-w-none"
          >
            {categoryLabel}
          </Link>
          <ChevronRight
            aria-hidden="true"
            className="h-3.5 w-3.5 text-[#8A948D] dark:text-[#66776E]"
          />
          <span
            aria-current="page"
            className="truncate font-semibold text-[#212121] dark:text-[#F4F1EA]"
          >
            {service.title}
          </span>
        </motion.nav>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-10 xl:gap-12">
          {/* LEFT — SERVICE INFORMATION & OVERVIEW */}
          <div className="min-w-0">
            {/* Refined Category Badge */}
            <motion.div {...reveal(0.05)} className="mb-2">
              <Link
                href={categoryPath}
                className="category-control-liquid-glass inline-flex items-center gap-1.5 rounded-full border border-[#C9A45C]/40 px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#146736] transition-all duration-200 hover:border-[#146736]/50 dark:border-[#C9A45C]/28 dark:text-[#6EE7A8] dark:hover:border-[#2EB04B]/50"
              >
                <FolderOpen
                  className="h-3 w-3 shrink-0 text-[#146736] dark:text-[#D9BA73]"
                  aria-hidden="true"
                />
                <span>{categoryLabel}</span>
              </Link>
            </motion.div>

            {/* Editorial H1 */}
            <motion.h1
              id="service-hero-title"
              {...reveal(0.08)}
              className="font-serif text-[1.95rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#212121] dark:text-[#F4F1EA] sm:text-[2.4rem] lg:text-[2.75rem] xl:text-[2.95rem]"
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

            {/* CMS Short Introduction */}
            {service.summary ? (
              <motion.p
                {...reveal(0.12)}
                className="mt-2.5 max-w-[35rem] text-[14.5px] leading-[1.58] text-[#4A554E] dark:text-[#B4BEB7] sm:text-[15px]"
              >
                {service.summary}
              </motion.p>
            ) : null}

            {/* Key Scope & Included Procedures (Compact Two-Column CMS List) */}
            {featuredDeliverables.length > 0 ? (
              <motion.div
                {...reveal(0.2)}
                className="mt-3.5 border-t border-[#146736]/12 pt-3 dark:border-white/10"
              >
                <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#146736] dark:text-[#6EE7A8]">
                  Key Scope &amp; Included Procedures
                </p>
                <ul className="grid grid-cols-1 gap-x-5 gap-y-1.5 sm:grid-cols-2">
                  {featuredDeliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[12.5px] font-medium leading-snug text-[#223229] dark:text-[#DCE8E1]"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#146736]/14 text-[#146736] dark:bg-[#2EB04B]/20 dark:text-[#6EE7A8]">
                        <Check
                          className="h-2.5 w-2.5"
                          strokeWidth={2.6}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="line-clamp-2">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : null}

            {/* Primary & Secondary CTAs */}
            <motion.div
              {...reveal(0.24)}
              className="mt-4 flex flex-wrap items-center gap-3"
            >
              <LiquidButton
                variant="emerald"
                size="default"
                asChild
                className="h-10 px-6 text-[13px] font-semibold"
              >
                <Link href={assistanceHref}>
                  <span>Request Assistance</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </LiquidButton>

              <LiquidButton
                variant="glass"
                size="default"
                asChild
                className="category-control-liquid-glass h-10 border-[#146736]/18 px-5 text-[13px] font-semibold text-[#1E2B23] hover:border-[#146736]/45 dark:border-white/15 dark:text-[#F4F1EA] dark:hover:border-[#2EB04B]/45"
              >
                <Link href={supportHref}>
                  <Headset
                    className="h-4 w-4 text-[#146736] dark:text-[#2EB04B]"
                    aria-hidden="true"
                  />
                  <span>Contact Support</span>
                </Link>
              </LiquidButton>
            </motion.div>
          </div>

          {/* RIGHT — SEAMLESSLY BLENDED VISUAL & LIQUID-GLASS PANEL */}
          <motion.div
            {...(prefersReducedMotion
              ? { initial: { opacity: 1 }, animate: { opacity: 1 } }
              : {
                  initial: { opacity: 0, scale: 0.985, y: 6 },
                  animate: { opacity: 1, scale: 1, y: 0 },
                  transition: { duration: 0.55, delay: 0.12, ease: EDITORIAL_EASE },
                })}
            className="relative mx-auto w-full max-w-[540px] lg:max-w-none"
          >
            {/* Bespoke Takhlees Asymmetric Architectural Frame (Zero Image Obstruction) */}
            <div className="relative p-2 sm:p-2.5">
              {/* Offset Champagne-Gold Architectural Rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-tl-[60px] rounded-tr-[20px] rounded-br-[60px] rounded-bl-[20px] border border-[#C9A45C]/40 bg-gradient-to-br from-[#C9A45C]/12 via-transparent to-[#146736]/10 dark:border-[#C9A45C]/30 dark:from-[#C9A45C]/10 dark:to-[#2EB04B]/10"
              />

              {/* Inner Liquid-Glass Bezel */}
              <div className="service-item-liquid-glass relative overflow-hidden rounded-tl-[52px] rounded-tr-[16px] rounded-br-[52px] rounded-bl-[16px] border border-white/80 p-1.5 shadow-[0_24px_56px_-20px_rgba(20,103,54,0.22)] dark:border-white/15 dark:shadow-[0_26px_64px_-20px_rgba(0,0,0,0.82)]">
                <div className="relative h-[250px] w-full overflow-hidden rounded-tl-[46px] rounded-tr-[12px] rounded-br-[46px] rounded-bl-[12px] bg-[#EAE6DD] dark:bg-[#121814] sm:h-[300px] lg:h-[330px]">
                  {visual.darkSrc ? (
                    <ThemeImage
                      lightSrc={visual.src}
                      darkSrc={visual.darkSrc}
                      alt={visual.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 46vw"
                      className="object-cover"
                    />
                  ) : (
                    <Image
                      src={visual.src}
                      alt={visual.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 46vw"
                      className="object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* 3. Slim Horizontal Liquid-Glass Service Information Strip        */}
        {/* ---------------------------------------------------------------- */}
        <motion.div
          {...reveal(0.27)}
          className="service-item-liquid-glass mt-5 rounded-2xl px-4 py-2 sm:mt-6 sm:px-5 sm:py-2"
        >
          <div
            className={cn(
              'grid grid-cols-1 gap-2.5 sm:divide-x sm:divide-[#146736]/12 dark:sm:divide-white/10',
              stripGridCols
            )}
          >
            {infoStripItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={cn(
                    'flex items-center gap-2',
                    idx > 0 && 'sm:pl-4'
                  )}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/80 bg-white/50 text-[#146736] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-white/15 dark:bg-[#12291C]/70 dark:text-[#2EB04B]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.13em] text-[#5C6B62] dark:text-[#8DA095]">
                      {item.label}
                    </p>
                    <p className="truncate text-[12px] font-semibold text-[#16221B] dark:text-[#F4F1EA]">
                      {item.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 4. Flowing Emerald & Champagne Horizon Wave Transition             */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-[3] h-[64px] w-full overflow-hidden sm:h-[76px] lg:h-[84px]"
      >
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          fill="none"
          className="h-full w-full dark:hidden"
        >
          <defs>
            <linearGradient
              id="serviceWaveSageLight"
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
              id="serviceHeroWaveLight"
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
              id="serviceWaveCrestLight"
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
              id="serviceWaveGoldLight"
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
            fill="url(#serviceWaveSageLight)"
          />
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72"
            stroke="url(#serviceWaveGoldLight)"
            strokeWidth="1.2"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76 L1460 220 L-20 220 Z"
            fill="url(#serviceHeroWaveLight)"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76"
            stroke="url(#serviceWaveGoldLight)"
            strokeWidth="1.6"
          />
          <path
            d="M720 220 C915 150 1125 95 1460 118 L1460 220 Z"
            fill="url(#serviceWaveCrestLight)"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148 L1460 224 L-20 224 Z"
            fill="#F7F5F0"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148"
            stroke="url(#serviceWaveGoldLight)"
            strokeWidth="1.35"
          />
        </svg>

        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          fill="none"
          className="hidden h-full w-full dark:block"
        >
          <defs>
            <linearGradient
              id="serviceWaveMistDark"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="60%"
            >
              <stop offset="0%" stopColor="#122B1E" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#173827" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#0E261A" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient
              id="serviceHeroWaveDark"
              x1="5%"
              y1="55%"
              x2="95%"
              y2="15%"
            >
              <stop offset="0%" stopColor="#0B2D19" />
              <stop offset="48%" stopColor="#125831" />
              <stop offset="80%" stopColor="#0D4726" />
              <stop offset="100%" stopColor="#082414" />
            </linearGradient>
            <linearGradient
              id="serviceWaveCrestDark"
              x1="55%"
              y1="20%"
              x2="100%"
              y2="90%"
            >
              <stop offset="0%" stopColor="#1C7C44" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#0D3E22" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#072213" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient
              id="serviceWaveGoldDark"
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
            fill="url(#serviceWaveMistDark)"
          />
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72"
            stroke="url(#serviceWaveGoldDark)"
            strokeWidth="1.15"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76 L1460 220 L-20 220 Z"
            fill="url(#serviceHeroWaveDark)"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76"
            stroke="url(#serviceWaveGoldDark)"
            strokeWidth="1.5"
          />
          <path
            d="M720 220 C915 150 1125 95 1460 118 L1460 220 Z"
            fill="url(#serviceWaveCrestDark)"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148 L1460 224 L-20 224 Z"
            fill="#080909"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148"
            stroke="url(#serviceWaveGoldDark)"
            strokeWidth="1.25"
          />
        </svg>
      </div>
    </section>
  );
}
