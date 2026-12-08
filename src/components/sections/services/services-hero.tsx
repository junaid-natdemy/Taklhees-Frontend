'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ChevronRight,
  Headset,
  Home,
  LayoutGrid,
} from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import { ThemeImage } from '@/components/ui/theme-image';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { cn } from '@/lib/utils';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const DEFAULT_LIGHT_SKYLINE = '/images/services/services-hero-skyline-light.webp';
const DEFAULT_DARK_SKYLINE = '/images/services/services-hero-skyline-dark.webp';

function cmsOptionalText(
  section: PublicPageSectionPayload | undefined,
  key: string,
  fallback: string
): string {
  const content = section?.content;
  if (content && Object.prototype.hasOwnProperty.call(content, key)) {
    const raw = content[key];
    return typeof raw === 'string' ? raw.trim() : '';
  }
  return fallback;
}

interface ActionLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  sectionRef: React.RefObject<HTMLElement | null>;
  prefersReducedMotion: boolean | null;
  children: React.ReactNode;
}

const ServicesHeroActionLink = React.forwardRef<
  HTMLAnchorElement,
  ActionLinkProps
>(function ServicesHeroActionLink(
  {
    href,
    sectionRef,
    prefersReducedMotion,
    children,
    className,
    onClick,
    ...props
  },
  ref
) {
  const trimmed = href.trim() || '#';
  const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

  const handleHashClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (!trimmed.startsWith('#')) return;
    event.preventDefault();

    const targetId = trimmed.slice(1);
    const target = targetId ? document.getElementById(targetId) : null;
    if (target) {
      const top =
        window.scrollY + target.getBoundingClientRect().top - 88;
      window.scrollTo({ top: Math.max(0, top), behavior });
      return;
    }

    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      const nextTop = window.scrollY + rect.bottom - 72;
      window.scrollTo({ top: Math.max(0, nextTop), behavior });
    }
  };

  if (trimmed.startsWith('#')) {
    return (
      <a
        ref={ref}
        href={trimmed}
        onClick={handleHashClick}
        className={className}
        {...props}
      >
        {children}
      </a>
    );
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return (
      <a
        ref={ref}
        href={trimmed}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={className}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      href={trimmed}
      onClick={onClick}
      className={className}
      {...props}
    >
      {children}
    </Link>
  );
});

interface ServicesHeroProps {
  cmsSection?: PublicPageSectionPayload;
}

export function ServicesHero({ cmsSection }: ServicesHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = React.useRef<HTMLElement | null>(null);

  const eyebrow = cmsOptionalText(cmsSection, 'eyebrow', 'OUR SERVICES');
  const title = cmsText(cmsSection, 'title', 'Explore Our');
  const highlightedWord = cmsOptionalText(
    cmsSection,
    'highlighted_word',
    'Services'
  );
  const subtitle = cmsText(
    cmsSection,
    'subtitle',
    'A comprehensive range of business, licensing and government services to help you establish, operate and grow in the UAE.'
  );
  const primaryCtaLabel = cmsText(
    cmsSection,
    'primary_cta_label',
    'Browse Service Categories'
  );
  const primaryCtaHref = cmsText(
    cmsSection,
    'primary_cta_href',
    '#service-categories'
  );
  const secondaryCtaLabel = cmsText(
    cmsSection,
    'secondary_cta_label',
    'Talk to a Consultant'
  );
  const secondaryCtaHref = cmsText(
    cmsSection,
    'secondary_cta_href',
    '/ae/contact'
  );

  const reveal = (delay: number) =>
    prefersReducedMotion
      ? { initial: { opacity: 1, y: 0 }, animate: { opacity: 1, y: 0 } }
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: EDITORIAL_EASE },
        };

  return (
    <section
      ref={sectionRef}
      aria-label="Takhlees Business Services Hero"
      className="relative isolate overflow-hidden bg-[#F7F5F0] text-[#212121] transition-colors duration-300 dark:bg-[#080909] dark:text-[#F4F1EA] lg:min-h-[580px] xl:min-h-[620px]"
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
              'radial-gradient(62% 58% at 18% 42%, rgba(255, 254, 250, 0.92) 0%, rgba(247, 245, 240, 0) 70%)',
              'radial-gradient(48% 52% at 96% 12%, rgba(20, 103, 54, 0.10) 0%, rgba(20, 103, 54, 0) 72%)',
              'radial-gradient(54% 46% at 62% 76%, rgba(46, 176, 75, 0.05) 0%, rgba(46, 176, 75, 0) 75%)',
              'radial-gradient(40% 34% at 32% 58%, rgba(201, 164, 92, 0.05) 0%, rgba(201, 164, 92, 0) 72%)',
            ].join(', '),
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background: [
              'radial-gradient(58% 55% at 16% 42%, rgba(16, 40, 27, 0.40) 0%, rgba(8, 9, 9, 0) 72%)',
              'radial-gradient(48% 52% at 94% 12%, rgba(46, 176, 75, 0.13) 0%, rgba(8, 9, 9, 0) 72%)',
              'radial-gradient(50% 42% at 68% 72%, rgba(20, 103, 54, 0.13) 0%, rgba(8, 9, 9, 0) 75%)',
              'radial-gradient(38% 34% at 34% 58%, rgba(201, 164, 92, 0.06) 0%, rgba(8, 9, 9, 0) 72%)',
            ].join(', '),
          }}
        />

        {/* Subtle blend beneath the fixed floating global header */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/80 to-transparent dark:from-[#080909] dark:via-[#080909]/80" />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 2. Main Editorial Grid + Responsive UAE Skyline Visual             */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative z-[4] mx-auto max-w-7xl px-4 pt-20 pb-0 sm:px-6 sm:pt-24 lg:px-8 lg:pt-28 lg:pb-32 xl:pb-36">
        <div className="flex flex-col lg:block">
          {/* Left Column Editorial Block */}
          <div className="relative z-10 max-w-[34.5rem] py-3 sm:py-4 lg:py-5">
            {/* Simple Editorial Breadcrumb Text */}
            <motion.nav
              {...reveal(0.04)}
              aria-label="Breadcrumb"
              className="mb-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#526058] dark:text-[#98A89F]"
            >
              <Link
                href="/ae"
                className="inline-flex items-center gap-1.5 rounded-sm transition-colors hover:text-[#146736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/60 dark:hover:text-[#2EB04B] dark:focus-visible:ring-[#2EB04B]/60"
              >
                <Home className="h-3.5 w-3.5 text-[#146736] dark:text-[#2EB04B]" />
                <span>Home</span>
              </Link>
              <ChevronRight
                aria-hidden="true"
                className="h-3.5 w-3.5 text-[#8A948D] dark:text-[#66776E]"
              />
              <span
                aria-current="page"
                className="font-semibold text-[#212121] dark:text-[#F4F1EA]"
              >
                Services
              </span>
            </motion.nav>

            {/* Optional Eyebrow */}
            {eyebrow ? (
              <motion.p
                {...reveal(0.09)}
                className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#146736] dark:text-[#2EB04B]"
              >
                {eyebrow}
              </motion.p>
            ) : null}

            {/* Editorial Split Serif Heading with Curved Champagne-Gold Underline */}
            <motion.h1
              {...reveal(0.14)}
              className="font-serif text-[2.2rem] font-semibold leading-[1.08] tracking-[-0.02em] text-[#212121] dark:text-[#F4F1EA] sm:text-[2.75rem] lg:text-[3.2rem] xl:text-[3.55rem]"
            >
              <span>{title}</span>
              {highlightedWord ? (
                <>
                  {' '}
                  <span className="relative inline-block pb-1.5 font-semibold text-[#146736] dark:text-[#2EB04B]">
                    <span>{highlightedWord}</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 220 18"
                      fill="none"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -bottom-1 left-[-2%] h-[10px] w-[104%] sm:h-[12px]"
                    >
                      <defs>
                        <linearGradient
                          id="servicesHeadingGoldStroke"
                          x1="0%"
                          y1="50%"
                          x2="100%"
                          y2="50%"
                        >
                          <stop offset="0%" stopColor="#D6B572" stopOpacity="0.35" />
                          <stop offset="35%" stopColor="#C9A45C" stopOpacity="0.98" />
                          <stop offset="78%" stopColor="#B99249" stopOpacity="0.95" />
                          <stop offset="100%" stopColor="#D6B572" stopOpacity="0.2" />
                        </linearGradient>
                      </defs>
                      <motion.path
                        d="M3 12.5C58 5.2 138 3.2 216 9.6C160 8.5 76 11.2 4 15.2Z"
                        fill="url(#servicesHeadingGoldStroke)"
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1, scaleX: 1 }
                            : { opacity: 0, scaleX: 0.7 }
                        }
                        animate={{ opacity: 1, scaleX: 1 }}
                        transition={{
                          duration: 0.75,
                          delay: 0.32,
                          ease: EDITORIAL_EASE,
                        }}
                        style={{ transformOrigin: 'left center' }}
                      />
                    </svg>
                  </span>
                </>
              ) : null}
            </motion.h1>

            {/* Supporting Description */}
            <motion.p
              {...reveal(0.2)}
              className="mt-4 max-w-[30.5rem] text-[15px] leading-[1.65] text-[#4A554E] dark:text-[#B4BEB7] sm:text-[16px]"
            >
              {subtitle}
            </motion.p>

            {/* Compact Dual Liquid-Glass CTA Actions */}
            <motion.div
              {...reveal(0.26)}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <LiquidButton
                variant="emerald"
                size="default"
                asChild
                className="h-10 w-full select-none gap-2 px-5 text-[13.5px] font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] dark:focus-visible:ring-[#2EB04B] dark:focus-visible:ring-offset-[#080909] sm:h-[42px] sm:w-auto sm:px-5"
              >
                <ServicesHeroActionLink
                  href={primaryCtaHref}
                  sectionRef={sectionRef}
                  prefersReducedMotion={prefersReducedMotion}
                >
                  <LayoutGrid className="h-4 w-4 shrink-0 opacity-95" />
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
                </ServicesHeroActionLink>
              </LiquidButton>

              <LiquidButton
                variant="glass"
                size="default"
                asChild
                className={cn(
                  'h-10 w-full select-none gap-2 border-[#146736]/15 bg-[#FBF9F4]/85 px-5 text-[13.5px] font-semibold tracking-tight text-[#212121] hover:bg-white/95',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]',
                  'dark:border-[#C9A45C]/30 dark:bg-[#0B1D15]/85 dark:text-[#F4F1EA] dark:hover:bg-[#112A1F]/90 dark:focus-visible:ring-[#2EB04B] dark:focus-visible:ring-offset-[#080909]',
                  'sm:h-[42px] sm:w-auto sm:px-5'
                )}
              >
                <ServicesHeroActionLink
                  href={secondaryCtaHref}
                  sectionRef={sectionRef}
                  prefersReducedMotion={prefersReducedMotion}
                >
                  <Headset className="h-4 w-4 shrink-0 text-[#146736] dark:text-[#2EB04B]" />
                  <span>{secondaryCtaLabel}</span>
                </ServicesHeroActionLink>
              </LiquidButton>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 3. Static Architectural Dubai Skyline Composition                  */}
      {/*    (Strictly non-moving; seamless feathered alpha transition)      */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none relative z-[2] -mt-3 h-[260px] w-full select-none overflow-hidden sm:h-[330px] md:h-[370px]',
          'lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[82%] xl:w-[80%]'
        )}
      >
        {/* Architectural Hairline Champagne-Gold Curved Halo behind Burj Khalifa */}
        <svg
          aria-hidden="true"
          viewBox="0 0 920 760"
          fill="none"
          className="pointer-events-none absolute bottom-[-2%] right-[-4%] z-[3] h-[94%] w-[94%] lg:bottom-[4%] lg:right-[2%] lg:h-[88%] lg:w-[74%]"
        >
          <defs>
            <linearGradient
              id="servicesHaloGoldArc"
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
            stroke="url(#servicesHaloGoldArc)"
            strokeWidth="1.25"
          />
        </svg>

        {/* Skyline Image Layer with Smooth Radial/Linear Edge Mask (Zero Hard Vertical Seam) */}
        <div
          className="relative h-full w-full lg:top-2 lg:h-[calc(100%-0.5rem)]"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 22%, rgba(0,0,0,0.82) 44%, #000 62%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 22%, rgba(0,0,0,0.82) 44%, #000 62%)',
          }}
        >
          <ThemeImage
            lightSrc={DEFAULT_LIGHT_SKYLINE}
            darkSrc={DEFAULT_DARK_SKYLINE}
            alt="Dubai architectural skyline featuring Burj Khalifa, modern glass towers, the Museum of the Future, and palm trees framing Takhlees UAE corporate services"
            fill
            priority
            draggable={false}
            sizes="(max-width: 1023px) 100vw, 80vw"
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
      {/* 4. Signature Sweeping Emerald, Ivory & Champagne-Gold Waves         */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-[6] -mt-16 h-[96px] w-full sm:-mt-24 sm:h-[125px] lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0 lg:h-[150px] xl:h-[168px]"
      >
        {/* Light Mode Layered Waves */}
        <svg
          viewBox="0 0 1440 220"
          fill="none"
          preserveAspectRatio="none"
          className="h-full w-full dark:hidden"
        >
          <defs>
            <linearGradient
              id="servicesWaveSageLight"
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
              id="servicesWaveEmeraldMainLight"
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
              id="servicesWaveEmeraldCrestLight"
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
              id="servicesWaveGoldRimLight"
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
            fill="url(#servicesWaveSageLight)"
          />
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72"
            stroke="url(#servicesWaveGoldRimLight)"
            strokeWidth="1.2"
          />

          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76 L1460 220 L-20 220 Z"
            fill="url(#servicesWaveEmeraldMainLight)"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76"
            stroke="url(#servicesWaveGoldRimLight)"
            strokeWidth="1.6"
          />

          <path
            d="M720 220 C915 150 1125 95 1460 118 L1460 220 Z"
            fill="url(#servicesWaveEmeraldCrestLight)"
          />
          <path
            d="M720 220 C915 150 1125 95 1460 118"
            stroke="url(#servicesWaveGoldRimLight)"
            strokeWidth="1.15"
            strokeOpacity="0.7"
          />

          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148 L1460 224 L-20 224 Z"
            fill="#F7F5F0"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148"
            stroke="url(#servicesWaveGoldRimLight)"
            strokeWidth="1.35"
          />
        </svg>

        {/* Dark Mode Layered Waves */}
        <svg
          viewBox="0 0 1440 220"
          fill="none"
          preserveAspectRatio="none"
          className="hidden h-full w-full dark:block"
        >
          <defs>
            <linearGradient
              id="servicesWaveMistDark"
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
              id="servicesWaveEmeraldMainDark"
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
              id="servicesWaveEmeraldCrestDark"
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
              id="servicesWaveGoldRimDark"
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
            fill="url(#servicesWaveMistDark)"
          />
          <path
            d="M-20 82 C250 158 560 98 855 48 C1085 10 1295 36 1460 72"
            stroke="url(#servicesWaveGoldRimDark)"
            strokeWidth="1.15"
          />

          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76 L1460 220 L-20 220 Z"
            fill="url(#servicesWaveEmeraldMainDark)"
          />
          <path
            d="M-20 126 C285 198 635 160 950 96 C1175 50 1335 58 1460 76"
            stroke="url(#servicesWaveGoldRimDark)"
            strokeWidth="1.5"
          />

          <path
            d="M720 220 C915 150 1125 95 1460 118 L1460 220 Z"
            fill="url(#servicesWaveEmeraldCrestDark)"
          />

          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148 L1460 224 L-20 224 Z"
            fill="#080909"
          />
          <path
            d="M-20 162 C255 212 630 198 945 138 C1178 94 1345 112 1460 148"
            stroke="url(#servicesWaveGoldRimDark)"
            strokeWidth="1.25"
          />
        </svg>
      </div>
    </section>
  );
}
