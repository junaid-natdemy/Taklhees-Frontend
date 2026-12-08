'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Navigation, Phone } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import { siteConfig } from '@/config/site';
import {
  AccentHeadingWord,
  renderHeadingWithUaeFlag,
} from '@/components/ui/heading-accent';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import { FramedBranchImage } from '@/components/sections/branches/framed-branch-image';
import {
  DEFAULT_BRANCH_HERO_IMAGE,
  getBranchHeroDescription,
  type BranchItem,
} from '@/features/branches/branches-data';

interface BranchDetailHeroProps {
  branch: BranchItem;
}

export function BranchDetailHero({ branch }: BranchDetailHeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const hero_image_path =
    branch.hero_image_path || branch.image || DEFAULT_BRANCH_HERO_IMAGE;
  const heroPosition =
    branch.image_framing?.hero?.position ||
    branch.hero_image_position ||
    '50% 35%';
  const heroScale = branch.image_framing?.hero?.scale ?? 1;
  const description = getBranchHeroDescription(branch);
  const contactPhone = branch.phone || siteConfig.contacts.ae.phone;
  const directionsUrl = branch.google_maps_url || undefined;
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

      {/* ================= SIGNATURE MOBILE CLIP PATH ================= */}
      <svg aria-hidden="true" className="absolute h-0 w-0 overflow-hidden">
        <defs>
          <clipPath
            id="branchDetailHeroMobileClip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0,0.08 C 0.30,-0.02 0.70,0.14 1,0.04 L 1,0.90 C 0.72,1.02 0.28,0.86 0,0.96 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* ================= DESKTOP & TABLET ARCHITECTURAL ARCH WINDOW FRAME (md+) ================= */}
      <m.div
        aria-hidden="true"
        initial={prefersReducedMotion ? false : { opacity: 0.99, scale: 1.008 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
        }
        className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[55%] select-none items-center justify-end pr-6 md:flex lg:w-[54%] lg:pr-[6%] xl:pr-[7%]"
      >
        <div className="relative aspect-[16/10] w-full max-w-[740px] translate-y-2">
          {/* Ambient Gold & Emerald Occlusion Shadow */}
          <div className="absolute -inset-2 rounded-tl-[36px] rounded-tr-[132px] rounded-br-[36px] rounded-bl-[92px] bg-[#8C6D32]/16 blur-2xl dark:bg-black/60" />

          {/* Champagne-Gold Liquid-Glass Architectural Bezel */}
          <div className="relative h-full w-full rounded-tl-[36px] rounded-tr-[132px] rounded-br-[36px] rounded-bl-[92px] border border-[#C9A45C]/65 bg-gradient-to-br from-white/85 via-[#FAF4E8]/70 to-[#C9A45C]/30 p-2.5 shadow-[0_26px_64px_-18px_rgba(11,59,40,0.22),inset_0_1.5px_1px_rgba(255,255,255,0.95)] backdrop-blur-xl dark:border-[#C9A45C]/45 dark:from-white/[0.12] dark:via-[#1B170F]/75 dark:to-[#C9A45C]/20 dark:shadow-[0_28px_72px_-16px_rgba(0,0,0,0.8)]">
            {/* Inner Photographic Window */}
            <div className="relative h-full w-full overflow-hidden rounded-tl-[26px] rounded-tr-[120px] rounded-br-[26px] rounded-bl-[82px] bg-[#E9E4D8] dark:bg-[#0B2017]">
              <FramedBranchImage
                src={hero_image_path}
                alt={`Architectural exterior view representing Takhlees ${branch.name} Branch`}
                priority
                sizes="(min-width: 1024px) 50vw, 55vw"
                position={heroPosition}
                scale={heroScale}
                className="transition-[filter] duration-300 dark:brightness-[0.92] dark:contrast-[1.03]"
              />
              {/* Subtle Inner Glass Specular Rim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(255,244,220,0.45)]"
              />
            </div>
          </div>
        </div>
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
            <span className="truncate text-[11px] font-semibold uppercase tracking-[0.23em] text-[#087B4B] dark:text-[#2EB04B]">
              {branch.location_label || 'Takhlees Branch'}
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
              'mt-3 break-words font-serif font-semibold leading-[1.03] tracking-[-0.02em] text-[#063D2B] [overflow-wrap:anywhere] dark:text-[#FAF9F5]',
              isLongName
                ? 'text-[clamp(2.1rem,3.6vw,3.35rem)]'
                : 'text-[clamp(2.4rem,4.3vw,3.9rem)]'
            )}
          >
            <span className="block">{renderHeadingWithUaeFlag(branch.name)}</span>
            <span className="mt-0.5 block">
              <AccentHeadingWord color="gold" className="font-medium">
                Branch
              </AccentHeadingWord>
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
            className="mt-4 max-w-[370px] break-words text-[14.5px] leading-[1.62] text-[#3F4441] [overflow-wrap:anywhere] dark:text-[#C9D1CA] sm:text-[15px]"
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
            <FramedBranchImage
              src={hero_image_path}
              alt={`Architectural exterior view representing Takhlees ${branch.name} Branch`}
              priority
              sizes="100vw"
              position={heroPosition}
              scale={heroScale}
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
