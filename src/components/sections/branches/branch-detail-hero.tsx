'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Navigation, Phone } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { siteConfig } from '@/config/site';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import {
  DEFAULT_BRANCH_HERO_IMAGE,
  DEFAULT_BRANCH_HERO_POSITION,
  getBranchHeroDescription,
  type BranchItem,
} from '@/features/branches/branches-data';

interface BranchDetailHeroProps {
  branch: BranchItem;
}

export function BranchDetailHero({ branch }: BranchDetailHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroImage = branch.heroImage ?? branch.image ?? DEFAULT_BRANCH_HERO_IMAGE;
  const heroPosition =
    branch.heroImagePosition ?? DEFAULT_BRANCH_HERO_POSITION;
  const description = getBranchHeroDescription(branch);
  const contactPhone = branch.phone ?? siteConfig.contacts.ae.phone;
  const directionsUrl = branch.googleMapsUrl;
  const isLongName = branch.name.length > 10;

  return (
    <section
      id="branch-detail-hero"
      aria-labelledby="branch-detail-hero-heading"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#F7F5F0_0%,#F7F5F0_22%,#FAF9F5_100%)] transition-colors duration-300 dark:bg-[linear-gradient(180deg,#080909_0%,#080909_24%,#050B08_100%)]"
    >
      {/* ================= LAYERED ARCHITECTURAL LUXURY BACKGROUND ================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
      >
        <Image
          src="/images/branches/detail-hero-bg-light.webp"
          alt=""
          fill
          priority
          loading="eager"
          decoding="async"
          unoptimized
          sizes="100vw"
          className="object-cover object-left opacity-[0.88] dark:hidden"
        />
        <Image
          src="/images/branches/detail-hero-bg-dark.webp"
          alt=""
          fill
          priority
          loading="eager"
          decoding="async"
          unoptimized
          sizes="100vw"
          className="hidden object-cover object-left opacity-[0.92] dark:block"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_24%_42%,rgba(250,249,245,0.22)_0%,rgba(250,249,245,0.58)_62%,rgba(244,239,229,0.78)_100%)] dark:bg-[radial-gradient(ellipse_at_24%_42%,rgba(5,11,8,0.18)_0%,rgba(5,11,8,0.52)_64%,rgba(4,9,7,0.78)_100%)]" />
        {/* Subtle Left Architectural Curve Accent (feathered at top edge) */}
        <svg
          viewBox="0 0 420 800"
          preserveAspectRatio="none"
          className="absolute inset-y-0 left-0 hidden h-full w-[320px] opacity-55 lg:block"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, #000 32%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 16%, #000 32%)',
          }}
        >
          <path
            d="M 55 0 C 0 260, 0 540, 120 800"
            fill="none"
            stroke="#C9A45C"
            strokeOpacity="0.24"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* ================= SIGNATURE SVG CLIP PATHS ================= */}
      <svg aria-hidden="true" className="absolute h-0 w-0 overflow-hidden">
        <defs>
          {/* Outer Liquid-Glass Bezel Silhouette (Compact, Balanced Architectural Frame) */}
          <clipPath
            id="branchDetailHeroBezelClip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0.922,0.092 L 1,0.092 L 1,0.752 C 0.788,0.762 0.566,0.844 0.362,0.896 C 0.340,0.902 0.334,0.886 0.345,0.854 C 0.432,0.448 0.642,0.162 0.922,0.092 Z" />
          </clipPath>
          {/* Inner Sculptural Photographic Aperture */}
          <clipPath
            id="branchDetailHeroDesktopClip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0.93,0.10 L 1,0.10 L 1,0.74 C 0.79,0.75 0.57,0.83 0.37,0.88 C 0.35,0.885 0.345,0.87 0.355,0.845 C 0.44,0.45 0.65,0.17 0.93,0.10 Z" />
          </clipPath>
          <clipPath
            id="branchDetailHeroMobileClip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0,0.08 C 0.30,-0.02 0.70,0.14 1,0.04 L 1,0.90 C 0.72,1.02 0.28,0.86 0,0.96 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* ================= DESKTOP & TABLET LIQUID-GLASS IMAGE FRAME (md+) ================= */}
      <m.div
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { opacity: 0.99, scale: 1.006 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
        className="pointer-events-none absolute inset-0 z-0 hidden select-none md:block"
      >
        {/* Layer 1: Soft Warm Ambient Occlusion Shadow Beneath the Sculpted Glass Frame */}
        <div
          style={{ clipPath: 'url(#branchDetailHeroBezelClip)' }}
          className="absolute inset-0 translate-y-1.5 bg-[#8C6D32]/14 blur-xl dark:bg-black/55"
        />

        {/* Layer 2: Raised Translucent Champagne-Gold Liquid-Glass Bezel */}
        <div
          style={{ clipPath: 'url(#branchDetailHeroBezelClip)' }}
          className="absolute inset-0 bg-gradient-to-tr from-[#C9A45C]/32 via-[#F8EFE0]/72 to-white/60 backdrop-blur-md backdrop-saturate-150 dark:from-[#C9A45C]/28 dark:via-[#2A2011]/65 dark:to-white/15"
        />

        {/* Layer 3: Clipped Replaceable Architectural Photograph (Crisp Interior, Border-Only Merge) */}
        <div
          style={{ clipPath: 'url(#branchDetailHeroDesktopClip)' }}
          className="relative h-full w-full overflow-hidden bg-[#FAF9F5] dark:bg-[#050B08]"
        >
          <div className="absolute inset-y-0 right-0 w-[68%] lg:w-[66%]">
            <Image
              src={heroImage}
              alt={`Architectural exterior view representing Takhlees ${branch.name} Branch`}
              fill
              priority
              loading="eager"
              decoding="async"
              fetchPriority="high"
              sizes="(min-width: 1024px) 66vw, 68vw"
              style={{ objectPosition: heroPosition }}
              className="object-cover transition-[filter] duration-300 dark:brightness-[0.92] dark:contrast-[1.03]"
            />
          </div>
          {/* Border-Only Soft Feather Ring (Melts Only the Perimeter Into Background Without Washing Over Visuals) */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full blur-[7px]"
          >
            <path
              d="M 93,10 C 65,17 44,45 35.5,84.5 C 34.5,87 35,88.5 37,88 C 57,83 79,75 100,74"
              fill="none"
              className="stroke-[#FAF9F5] dark:stroke-[#050B08]"
              strokeOpacity="0.82"
              strokeWidth="12"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        {/* Layer 4: Multi-Contour Champagne-Gold Liquid-Glass Edge */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient
              id="branchDetailRimGold"
              x1="34%"
              y1="90%"
              x2="93%"
              y2="10%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.88" />
              <stop offset="44%" stopColor="#F4DFB0" stopOpacity="0.92" />
              <stop offset="78%" stopColor="#D6B572" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E6C98A" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              id="branchDetailGoldGlowEdge"
              x1="34%"
              y1="90%"
              x2="65%"
              y2="52%"
            >
              <stop offset="0%" stopColor="#D6B064" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#C9A45C" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Outer Fine Champagne-Gold Bezel Contour */}
          <path
            d="M 92.2,9.2 C 64.2,16.2 43.2,44.8 34.5,85.4 C 33.4,88.6 34.0,90.2 36.2,89.6 C 56.6,84.4 78.8,76.2 100,75.2"
            fill="none"
            stroke="url(#branchDetailRimGold)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          {/* Subtle Warm Champagne-Gold Glass Reflection Near Lower-Left Curve */}
          <path
            d="M 60,30 C 48,46 39,65 34.5,85.4 C 33.4,88.6 34.0,90.2 36.2,89.6 C 48,86 60,82 72,79"
            fill="none"
            stroke="url(#branchDetailGoldGlowEdge)"
            strokeWidth="1.8"
            vectorEffect="non-scaling-stroke"
          />
          {/* Inner Delicate Specular Glass Contour */}
          <path
            d="M 93,10 C 65,17 44,45 35.5,84.5 C 34.5,87 35,88.5 37,88 C 57,83 79,75 100,74"
            fill="none"
            stroke="#FFF4DC"
            strokeOpacity="0.42"
            strokeWidth="0.95"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </m.div>

      {/* Seamless Top-Edge Blend Above Both Background & Arch Frame (matches Header #F7F5F0 / #080909) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-40 bg-[linear-gradient(180deg,#F7F5F0_0%,rgba(247,245,240,0.92)_24%,rgba(247,245,240,0.55)_56%,transparent_100%)] dark:bg-[linear-gradient(180deg,#080909_0%,rgba(8,9,9,0.94)_28%,rgba(8,9,9,0.60)_60%,transparent_100%)] md:h-48"
      />

      {/* ================= FOREGROUND EDITORIAL CONTENT ================= */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-5 pb-12 pt-24 sm:px-8 md:min-h-[540px] md:px-10 md:pb-14 md:pt-28 lg:min-h-[600px] lg:px-[7%] lg:pb-16 lg:pt-30 xl:min-h-[630px]">
        <div className="max-w-[450px] md:w-[40%] md:min-w-[330px] lg:w-[37%]">
          {/* 1. Minimal Back Navigation */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <Link
              href="/ae/branches"
              className="group/back inline-flex items-center gap-2 rounded-full py-1 pr-2 text-[13px] font-medium text-[#0B3B28]/85 transition-colors hover:text-[#087B4B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18A86A] dark:text-[#E5EAE6]/85 dark:hover:text-[#E6C98A]"
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover/back:-translate-x-1"
                aria-hidden="true"
              />
              <span>All Branches</span>
            </Link>
          </m.div>

          {/* 2. Small Eyebrow */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.4, delay: 0.06, ease: [0.22, 1, 0.36, 1] }
            }
            className="mt-6 flex items-center gap-3 md:mt-8"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.23em] text-[#087B4B] dark:text-[#2EB04B]">
              TAKHLEES BRANCH
            </span>
            <span
              aria-hidden="true"
              className="h-[1px] w-14 bg-gradient-to-r from-[#C9A45C] to-transparent"
            />
          </m.div>

          {/* 3. Large Editorial Branch Name (One H1) */}
          <m.h1
            id="branch-detail-hero-heading"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }
            }
            className={cn(
              'mt-3 font-serif font-semibold leading-[1.03] tracking-[-0.02em] text-[#063D2B] dark:text-[#FAF9F5]',
              isLongName
                ? 'text-[clamp(2.1rem,3.6vw,3.35rem)]'
                : 'text-[clamp(2.4rem,4.3vw,3.9rem)]'
            )}
          >
            <span className="block">{branch.name}</span>
            <span className="mt-0.5 block font-normal italic text-[#B88E44] dark:text-[#D2B475]">
              Branch
            </span>
          </m.h1>

          {/* 4. Supporting Description */}
          <m.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }
            }
            className="mt-4 max-w-[370px] text-[14.5px] leading-[1.62] text-[#3F4441] dark:text-[#C9D1CA] sm:text-[15px]"
          >
            {description}
          </m.p>

          {/* 5. Layered Translucent Liquid-Glass Action Buttons */}
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }
            }
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <LiquidButton
              asChild
              variant="emerald"
              size="lg"
              className="group/call relative h-11 gap-2 overflow-hidden rounded-full border border-[#E6C98A]/70 bg-gradient-to-br from-[#063D2B]/80 via-[#087B4B]/75 to-[#063D2B]/85 px-6 text-[13px] font-semibold text-[#FAF9F5] shadow-[0_14px_28px_-10px_rgba(8,123,75,0.48),inset_0_1.5px_1px_rgba(255,255,255,0.5),inset_0_0_18px_rgba(24,168,106,0.24),inset_0_-1.5px_2px_rgba(0,0,0,0.22)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:scale-[1.02] hover:border-[#F2DAA6]/90 hover:brightness-110"
            >
              <a href={`tel:${contactPhone.replace(/\s+/g, '')}`}>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(125deg,rgba(255,255,255,0.24)_0%,transparent_44%,rgba(230,201,138,0.16)_84%,transparent_100%)]"
                />
                <Phone
                  className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover/call:-rotate-6"
                  aria-hidden="true"
                />
                <span className="relative z-10">Call Branch</span>
              </a>
            </LiquidButton>

            {directionsUrl ? (
              <LiquidButton
                asChild
                variant="glass"
                size="lg"
                className="group/dir relative h-11 gap-2 overflow-hidden rounded-full border border-[#C9A45C]/70 bg-gradient-to-br from-white/55 via-[#FAF9F5]/40 to-white/50 px-6 text-[13px] font-semibold text-[#063D2B] shadow-[0_12px_26px_-12px_rgba(11,59,40,0.20),inset_0_1.5px_1px_rgba(255,255,255,0.96),inset_0_-1.5px_2px_rgba(11,59,40,0.06)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 hover:scale-[1.02] hover:border-[#087B4B]/70 hover:bg-white/80 dark:border-[#C9A45C]/45 dark:from-white/[0.08] dark:via-[#0B2218]/45 dark:to-white/[0.06] dark:text-[#FAF9F5] dark:shadow-[0_14px_28px_-12px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.2)] dark:hover:border-[#E6C98A]"
              >
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(125deg,rgba(255,255,255,0.45)_0%,transparent_45%,rgba(201,164,92,0.12)_85%,transparent_100%)] dark:bg-[linear-gradient(125deg,rgba(255,255,255,0.12)_0%,transparent_45%,rgba(201,164,92,0.08)_85%,transparent_100%)]"
                  />
                  <Navigation
                    className="relative z-10 h-3.5 w-3.5 text-[#087B4B] transition-transform duration-300 group-hover/dir:translate-x-0.5 group-hover/dir:-translate-y-0.5 dark:text-[#E6C98A]"
                    aria-hidden="true"
                  />
                  <span className="relative z-10">Get Directions</span>
                </a>
              </LiquidButton>
            ) : null}
          </m.div>
        </div>

        {/* ================= MOBILE RESPONSIVE ARCHITECTURAL FRAME (< md) ================= */}
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0.99, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }
          }
          className="relative mt-8 md:hidden"
        >
          <div
            style={{ clipPath: 'url(#branchDetailHeroMobileClip)' }}
            className="relative aspect-[16/11] w-full overflow-hidden bg-[#E9E4D8] shadow-[0_18px_36px_-14px_rgba(11,59,40,0.28)] dark:bg-[#0B2017]"
          >
            <Image
              src={heroImage}
              alt={`Architectural exterior view representing Takhlees ${branch.name} Branch`}
              fill
              priority
              loading="eager"
              decoding="async"
              fetchPriority="high"
              sizes="100vw"
              style={{ objectPosition: heroPosition }}
              className="object-cover"
            />
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              d="M 0,8 C 30,-2 70,14 100,4"
              fill="none"
              stroke="#C9A45C"
              strokeOpacity="0.72"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M 0,96 C 28,86 72,102 100,90"
              fill="none"
              stroke="#C9A45C"
              strokeOpacity="0.72"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </m.div>
      </div>

      {/* ================= BOTTOM SCULPTED EMERALD & CHAMPAGNE WAVE ================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[1px] z-20 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="block h-[38px] w-full sm:h-[46px] md:h-[56px]"
        >
          <defs>
            <linearGradient
              id="detailHeroBottomWaveLight"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#062B1C" />
              <stop offset="48%" stopColor="#0D4F33" />
              <stop offset="100%" stopColor="#062B1C" />
            </linearGradient>
            <linearGradient
              id="detailHeroBottomWaveDark"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#041911" />
              <stop offset="50%" stopColor="#0A3B27" />
              <stop offset="100%" stopColor="#041911" />
            </linearGradient>
            <linearGradient
              id="detailHeroBottomChampagne"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.12" />
              <stop offset="35%" stopColor="#F0D8A4" stopOpacity="0.82" />
              <stop offset="72%" stopColor="#C9A45C" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          {/* Subtle Secondary Forest-Green Tonal Layer */}
          <path
            d="M0,30 C320,10 680,54 1060,22 C1250,8 1365,18 1440,28 L1440,72 L0,72 Z"
            className="fill-[#146736]/14 dark:fill-[#18A86A]/14"
          />
          {/* Main Deep-Emerald Asymmetric Wave Seamless Into Footer */}
          <path
            d="M0,44 C360,20 740,60 1130,32 C1295,20 1385,32 1440,38 L1440,72 L0,72 Z"
            fill="url(#detailHeroBottomWaveLight)"
            className="dark:hidden"
          />
          <path
            d="M0,44 C360,20 740,60 1130,32 C1295,20 1385,32 1440,38 L1440,72 L0,72 Z"
            fill="url(#detailHeroBottomWaveDark)"
            className="hidden dark:block"
          />
          {/* Restrained Champagne-Gold Highlight Following the Wave Crest */}
          <path
            d="M0,44 C360,20 740,60 1130,32 C1295,20 1385,32 1440,38"
            fill="none"
            stroke="url(#detailHeroBottomChampagne)"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </section>
  );
}

export default BranchDetailHero;
