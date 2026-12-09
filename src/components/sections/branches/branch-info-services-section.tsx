'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  Building2,
  ChevronRight,
  Clock,
  FileText,
  Landmark,
  Layers,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import {
  AccentHeadingWord,
  renderHeadingWithUaeFlag,
} from '@/components/ui/heading-accent';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import { FramedBranchImage } from '@/components/sections/branches/framed-branch-image';
import { cn } from '@/lib/utils';
import { siteConfig } from '@/config/site';
import {
  DEFAULT_BRANCH_HERO_IMAGE,
  getBranchServices,
  type BranchItem,
  type BranchServiceIconKey,
} from '@/features/branches/branches-data';

interface BranchInfoServicesSectionProps {
  branch: BranchItem;
}

const SERVICE_ICONS: Record<BranchServiceIconKey, typeof Building2> = {
  building: Building2,
  'file-text': FileText,
  layers: Layers,
  landmark: Landmark,
};

const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

// Exact multi-layered convex glass rim & refraction shadow from LiquidButton
const LIQUID_GLASS_OVERLAY_SHADOW =
  'shadow-[0_0_6px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3px_rgba(0,0,0,0.9),inset_-3px_-3px_0.5px_-3px_rgba(0,0,0,0.85),inset_1px_1px_1px_-0.5px_rgba(0,0,0,0.6),inset_-1px_-1px_1px_-0.5px_rgba(0,0,0,0.6),inset_0_0_6px_6px_rgba(0,0,0,0.12),inset_0_0_2px_2px_rgba(0,0,0,0.06),0_0_12px_rgba(255,255,255,0.15)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12),inset_0_0_0_1px_rgba(205,170,104,0.22),inset_0_-2px_6px_rgba(0,0,0,0.6),inset_0_0_10px_2px_rgba(11,107,69,0.16)]';

export function BranchInfoServicesSection({
  branch,
}: BranchInfoServicesSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const imageSrc =
    branch.hero_image_path || branch.image || DEFAULT_BRANCH_HERO_IMAGE;
  const imagePosition =
    branch.image_framing?.info?.position ||
    branch.hero_image_position ||
    '50% 35%';
  const imageScale = branch.image_framing?.info?.scale ?? 1;

  const locationText =
    branch.address || `${branch.name}, ${siteConfig.contacts.ae.location}`;
  const phoneText = branch.phone || siteConfig.contacts.ae.phone;
  const emailText = branch.email || siteConfig.contacts.ae.email;
  const telHref = `tel:${phoneText.replace(/[^+\d]/g, '')}`;
  const services = getBranchServices(branch);

  const infoRows = [
    {
      key: 'location',
      label: 'Location',
      value: locationText,
      icon: MapPin,
      href: undefined as string | undefined,
    },
    {
      key: 'phone',
      label: 'Contact Number',
      value: phoneText,
      icon: Phone,
      href: telHref,
    },
    {
      key: 'email',
      label: 'Email Address',
      value: emailText,
      icon: Mail,
      href: `mailto:${emailText}`,
    },
    ...(branch.working_hours
      ? [
          {
            key: 'hours',
            label: 'Working Hours',
            value: branch.working_hours,
            icon: Clock,
            href: undefined as string | undefined,
          },
        ]
      : []),
  ];

  return (
    <section
      aria-labelledby="branch-info-services-heading"
      className="relative isolate overflow-hidden bg-[#F7F3EA] pt-16 pb-16 [contain:layout_style] sm:pt-20 sm:pb-20 dark:bg-[#05110B]"
    >
      {/* ================= ARCHITECTURAL LIMESTONE BACKDROP ================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 select-none overflow-hidden"
      >
        <Image
          src="/images/branches/branch-info-bg-light.webp"
          alt=""
          fill
          loading="eager"
          decoding="async"
          unoptimized
          sizes="100vw"
          className="object-cover object-center opacity-95 saturate-[0.90] dark:opacity-[0.18] dark:saturate-[0.45]"
        />
        {/* Gentle editorial atmospheric veil for foreground legibility */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,rgba(250,247,240,0.32)_0%,rgba(247,243,234,0.58)_74%,rgba(244,238,225,0.78)_100%)] dark:bg-[radial-gradient(ellipse_at_50%_42%,rgba(7,26,17,0.58)_0%,rgba(5,17,11,0.86)_68%,rgba(3,12,8,0.95)_100%)]" />
        {/* Restrained Dark-Mode Emerald Ambient Depth */}
        <div className="absolute inset-0 hidden bg-[radial-gradient(circle_at_78%_55%,rgba(16,92,50,0.22),transparent_58%)] dark:block" />
      </div>

      {/* ================= TOP MULTI-LAYER GREEN + IVORY + GOLD WAVE ================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-[44px] w-full sm:h-[56px] md:h-[68px]"
        >
          <defs>
            <linearGradient
              id="infoTopEmeraldMain"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#043A1F" />
              <stop offset="48%" stopColor="#086E3B" />
              <stop offset="100%" stopColor="#032E18" />
            </linearGradient>
            <linearGradient
              id="infoTopEmeraldMainDark"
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
              id="infoTopEmeraldAccent"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#0A7A42" stopOpacity="0.72" />
              <stop offset="55%" stopColor="#054726" stopOpacity="0.90" />
              <stop offset="100%" stopColor="#032C17" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient
              id="infoTopGoldEdge"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.18" />
              <stop offset="32%" stopColor="#E5C158" stopOpacity="0.82" />
              <stop offset="68%" stopColor="#F5D77F" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#C99726" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Layer 1: Translucent Sage/Emerald Mist Wave */}
          <path
            d="M0,0 L1440,0 L1440,56 C1180,104 860,34 490,82 C260,112 105,84 0,54 Z"
            fill="#087A42"
            fillOpacity="0.16"
          />
          {/* Layer 2: Primary Deep Emerald Flow */}
          <path
            d="M0,0 L1440,0 L1440,36 C1160,82 830,16 450,62 C225,88 95,62 0,34 Z"
            fill="url(#infoTopEmeraldMain)"
            className="dark:hidden"
          />
          <path
            d="M0,0 L1440,0 L1440,36 C1160,82 830,16 450,62 C225,88 95,62 0,34 Z"
            fill="url(#infoTopEmeraldMainDark)"
            className="hidden dark:block"
          />
          {/* Layer 3: Secondary Overlapping Emerald Contour */}
          <path
            d="M0,0 L1440,0 L1440,22 C1190,54 880,6 540,42 C310,66 130,48 0,20 Z"
            fill="url(#infoTopEmeraldAccent)"
            opacity="0.82"
          />
          {/* Layer 4: Soft Off-White / Ivory Whisper Ribbon */}
          <path
            d="M0,26 C180,68 420,76 680,46 C960,14 1220,58 1440,28 L1440,42 C1210,72 950,30 675,60 C415,88 185,80 0,38 Z"
            fill="#F7F6F1"
            fillOpacity="0.42"
            className="dark:fill-[#16A05A] dark:fill-opacity-[0.18]"
          />
          {/* Layer 5: Primary Champagne-Gold Illuminated Edge */}
          <path
            d="M0,34 C95,62 225,88 450,62 C830,16 1160,82 1440,36"
            fill="none"
            stroke="url(#infoTopGoldEdge)"
            strokeWidth="1.8"
          />
          {/* Layer 6: Secondary Champagne-Gold Contour Hairline */}
          <path
            d="M0,20 C130,48 310,66 540,42 C880,6 1190,54 1440,22"
            fill="none"
            stroke="#E5C158"
            strokeOpacity="0.48"
            strokeWidth="1.25"
          />
        </svg>
      </div>

      {/* ================= SCULPTURAL ASYMMETRICAL SVG CLIP PATHS ================= */}
      <svg aria-hidden="true" className="absolute h-0 w-0 overflow-hidden">
        <defs>
          {/* Outer Liquid-Glass Architectural Frame */}
          <clipPath
            id="branchInfoPhotoBezelClip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0.02,0.40 C 0.02,0.16 0.28,0.03 0.56,0.02 C 0.78,0.01 0.98,0.14 0.98,0.34 L 0.98,0.97 C 0.76,0.99 0.34,0.96 0.02,0.99 Z" />
          </clipPath>
          {/* Inner Replaceable Photograph Aperture */}
          <clipPath
            id="branchInfoPhotoInnerClip"
            clipPathUnits="objectBoundingBox"
          >
            <path d="M 0.036,0.406 C 0.036,0.175 0.288,0.048 0.558,0.038 C 0.77,0.03 0.964,0.154 0.964,0.346 L 0.964,0.958 C 0.75,0.976 0.34,0.948 0.036,0.976 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* ================= CENTERED EDITORIAL HEADING (Staggered Reveal) ================= */}
        <header className="mx-auto mb-7 max-w-2xl text-center sm:mb-9">
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.5, ease: EASE_LUXURY }
            }
            className="mb-2.5 inline-flex items-center gap-3.5"
          >
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-r from-transparent to-[#C89B4B]/75 sm:w-12"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#146736] dark:text-[#7CE09B]">
              Takhlees Branch
            </span>
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-l from-transparent to-[#C89B4B]/75 sm:w-12"
            />
          </m.div>

          <m.h2
            id="branch-info-services-heading"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.58, delay: 0.08, ease: EASE_LUXURY }
            }
            className="font-serif text-2xl font-semibold tracking-tight text-[#0D2318] sm:text-3xl lg:text-[38px] lg:leading-[1.15] dark:text-[#F6F1E5]"
          >
            Branch Information &amp;{' '}
            <AccentHeadingWord color="gold" className="font-semibold">
              Services
            </AccentHeadingWord>
          </m.h2>

          <m.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.58, delay: 0.16, ease: EASE_LUXURY }
            }
            className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#3E4C43] dark:text-[#C5D2C9]"
          >
            Everything you need to know about Takhlees {branch.name} Branch,
            from location and contact details to the services available at this
            branch.
          </m.p>
        </header>

        {/* ================= UNIFIED THREE-PART ARCHITECTURAL COMPOSITION ================= */}
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-[0.86fr_1.16fr_1.04fr] lg:gap-6">
          {/* 1. LEFT: SCULPTURAL LIQUID-GLASS ARCHITECTURAL PHOTOGRAPH */}
          <m.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, clipPath: 'inset(12% 0% 0% 0%)' }
            }
            whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            viewport={{ once: true, amount: 0.05 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.78, ease: EASE_LUXURY }
            }
            className="relative mx-auto w-full max-w-[310px] md:col-span-2 lg:col-span-1 lg:max-w-none"
          >
            <div className="relative h-full min-h-[300px] sm:min-h-[340px] lg:min-h-[370px]">
              {/* Layer A: Soft Warm Ambient Occlusion Shadow */}
              <div
                aria-hidden="true"
                style={{ clipPath: 'url(#branchInfoPhotoBezelClip)' }}
                className="pointer-events-none absolute inset-0 translate-y-2.5 bg-[#8C6D32]/20 blur-xl dark:bg-black/65"
              />

              {/* Layer B: Raised Shiny Golden Liquid-Glass Bezel (from LiquidButton) */}
              <div
                aria-hidden="true"
                style={{ clipPath: 'url(#branchInfoPhotoBezelClip)' }}
                className="liquid-glass-refract-button pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#B6842E]/50 via-[#FFF2CB]/75 to-[#D9AA4E]/55 dark:from-[#9E7328]/45 dark:via-[#F5D993]/35 dark:to-[#C89B4B]/45"
              />

              {/* Layer C: Clipped Replaceable Branch Photograph Inside Liquid Mirror */}
              <div
                style={{ clipPath: 'url(#branchInfoPhotoInnerClip)' }}
                className="relative h-full w-full overflow-hidden bg-[#EAE2D0] dark:bg-[#091A12]"
              >
                <FramedBranchImage
                  src={imageSrc}
                  alt={`Takhlees ${branch.name} Branch architectural exterior`}
                  priority
                  sizes="(max-width: 1024px) 90vw, 29vw"
                  position={imagePosition}
                  scale={imageScale}
                  className="transition-transform duration-700 hover:scale-[1.03] dark:brightness-[0.95] dark:contrast-[1.03]"
                />

                {/* Liquid-Mirror Specular Reflection & Convex Glass Sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(124deg,rgba(255,255,255,0.38)_0%,rgba(255,255,255,0.10)_22%,transparent_46%,rgba(255,245,214,0.16)_78%,rgba(255,255,255,0.04)_100%)]"
                />

                {/* Subtle Grounding Vignette Inside Bottom Glass Edge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-[#12100B]/30 via-transparent to-transparent"
                />
              </div>

              {/* Layer D: Full 360° 3D LiquidButton Convex Glass Rim + Shiny Gold Contours */}
              <div
                aria-hidden="true"
                style={{ clipPath: 'url(#branchInfoPhotoBezelClip)' }}
                className={cn(
                  'pointer-events-none absolute inset-0 z-20 transition-all duration-300',
                  LIQUID_GLASS_OVERLAY_SHADOW
                )}
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full drop-shadow-[0_0_8px_rgba(229,193,88,0.42)]"
              >
                <defs>
                  <linearGradient
                    id="branchInfoPhotoGoldRim"
                    x1="2%"
                    y1="98%"
                    x2="98%"
                    y2="2%"
                  >
                    <stop offset="0%" stopColor="#9E7124" stopOpacity="0.92" />
                    <stop offset="28%" stopColor="#FFF5CE" stopOpacity="0.98" />
                    <stop offset="56%" stopColor="#DFB153" stopOpacity="0.95" />
                    <stop offset="82%" stopColor="#FFF7DA" stopOpacity="1" />
                    <stop offset="100%" stopColor="#B88730" stopOpacity="0.92" />
                  </linearGradient>
                  <linearGradient
                    id="branchInfoPhotoInnerGold"
                    x1="98%"
                    y1="98%"
                    x2="2%"
                    y2="2%"
                  >
                    <stop offset="0%" stopColor="#FFF5D2" stopOpacity="0.88" />
                    <stop offset="50%" stopColor="#C99A44" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#FFF0BC" stopOpacity="0.92" />
                  </linearGradient>
                </defs>
                {/* Full Outer 3D Shiny Gold Bezel Contour */}
                <path
                  d="M 2,40 C 2,16 28,3 56,2 C 78,1 98,14 98,34 L 98,97 C 76,99 34,96 2,99 Z"
                  fill="none"
                  stroke="url(#branchInfoPhotoGoldRim)"
                  strokeWidth="2.1"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Crisp White Specular Glass Catch Along Top & Side */}
                <path
                  d="M 2.8,40.3 C 2.8,16.8 28.4,4 55.9,3 C 77.5,2.2 97.2,14.8 97.2,34.4 L 97.2,96.4"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.72"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Full Inner Aperture Champagne-Gold Bevel */}
                <path
                  d="M 3.6,40.6 C 3.6,17.5 28.8,4.8 55.8,3.8 C 77,3 96.4,15.4 96.4,34.6 L 96.4,95.8 C 75,97.6 34,94.8 3.6,97.6 Z"
                  fill="none"
                  stroke="url(#branchInfoPhotoInnerGold)"
                  strokeWidth="1.25"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </m.div>

          {/* 2. CENTER: LIQUID-GLASS BRANCH DETAILS (Exact LiquidButton Material) */}
          <m.article
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.65, delay: 0.08, ease: EASE_LUXURY }
            }
            className="relative isolate flex flex-col justify-between overflow-hidden rounded-[24px] border border-black/10 bg-[#FCF9F2]/45 p-5 shadow-[0_8px_28px_rgba(16,36,24,0.08)] sm:p-6 dark:border-[#C9A45C]/25 dark:bg-[#0B1D15]/60 dark:shadow-[0_18px_44px_rgba(0,0,0,0.55)]"
          >
            {/* Exact LiquidButton Inset Bevel & Refraction Layers */}
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-0 h-full w-full rounded-[24px] transition-all duration-300',
                LIQUID_GLASS_OVERLAY_SHADOW
              )}
            />
            <div
              aria-hidden="true"
              className="liquid-glass-refract-button pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-hidden rounded-[24px]"
            />
            {/* Delicate Diagonal Surface Reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-white/40 via-transparent to-[#C89B4B]/5 dark:from-white/[0.04] dark:via-transparent dark:to-[#146736]/10"
            />

            <div className="relative z-10">
              <div className="mb-2.5 flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#146736] dark:text-[#7CE09B]">
                  Branch Details
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-12 bg-gradient-to-r from-[#C89B4B]/70 to-transparent"
                />
              </div>

              <h3 className="break-words font-serif text-xl font-semibold tracking-tight text-[#0D2318] [overflow-wrap:anywhere] sm:text-[26px] sm:leading-tight dark:text-[#F6F1E5]">
                {renderHeadingWithUaeFlag(branch.name)}{' '}
                <AccentHeadingWord color="gold" className="font-semibold">
                  Branch
                </AccentHeadingWord>
              </h3>

              <dl className="mt-3.5 divide-y divide-[#C89B4B]/20 dark:divide-[#C89B4B]/15">
                {infoRows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div
                      key={row.key}
                      className="flex items-start gap-3 py-2.5 first:pt-1.5 last:pb-1.5"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C89B4B]/35 bg-white/65 text-[#146736] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-[#DFB86C]/25 dark:bg-[#0E281B]/75 dark:text-[#E2B96E] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <dt className="text-xs font-medium text-[#5B685F] dark:text-[#9CB0A3]">
                          {row.label}
                        </dt>
                        <dd className="mt-0.5 break-words text-sm font-semibold leading-snug text-[#102419] [overflow-wrap:anywhere] dark:text-[#F4EFE4]">
                          {row.href ? (
                            <a
                              href={row.href}
                              className="transition-colors hover:text-[#146736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:hover:text-[#7CE09B]"
                            >
                              {row.value}
                            </a>
                          ) : (
                            row.value
                          )}
                        </dd>
                      </div>
                    </div>
                  );
                })}
              </dl>
            </div>

            {/* Distinct Contextual CTA (No Hero Duplication + Internal SEO Link) */}
            <div className="relative z-10 mt-4 flex flex-wrap items-center gap-3 pt-1">
              <LiquidButton asChild variant="emerald" size="default" className="px-6">
                <a
                  href="#contact-form"
                  onClick={(e) => {
                    const target = document.getElementById('contact-form');
                    if (target) {
                      e.preventDefault();
                      target.scrollIntoView({
                        behavior: prefersReducedMotion ? 'auto' : 'smooth',
                        block: 'start',
                      });
                    }
                  }}
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>Enquire at {branch.name}</span>
                </a>
              </LiquidButton>
            </div>
          </m.article>

          {/* 3. RIGHT: DEEP EMERALD LIQUID-GLASS SERVICES PANEL (Exact LiquidButton Material) */}
          <m.aside
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.65, delay: 0.16, ease: EASE_LUXURY }
            }
            className="relative isolate flex flex-col justify-between overflow-hidden rounded-[24px] border border-[#C89B4B]/40 bg-[#08351F]/90 p-5 text-[#F7F3EA] shadow-[0_14px_38px_rgba(6,28,17,0.28)] sm:p-6 dark:border-[#DFB86C]/30 dark:bg-[#052617]/85 dark:shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
          >
            {/* Exact LiquidButton Inset Bevel & Refraction Layers */}
            <div
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute inset-0 z-0 h-full w-full rounded-[24px] transition-all duration-300',
                LIQUID_GLASS_OVERLAY_SHADOW
              )}
            />
            <div
              aria-hidden="true"
              className="liquid-glass-refract-button pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-hidden rounded-[24px]"
            />
            {/* Restrained Emerald Upper-Left Ambient Lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -left-10 -z-10 h-44 w-44 rounded-full bg-[#1C7D49]/25 blur-2xl"
            />

            {/* Signature Champagne-Gold & Forest-Emerald Lower Wave Accent */}
            <svg
              aria-hidden="true"
              viewBox="0 0 420 140"
              fill="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 w-full opacity-90"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient
                  id="branch-services-gold-wave-v2"
                  x1="0%"
                  y1="100%"
                  x2="100%"
                  y2="10%"
                >
                  <stop offset="0%" stopColor="#C89B4B" stopOpacity="0" />
                  <stop offset="55%" stopColor="#DFB86C" stopOpacity="0.45" />
                  <stop offset="82%" stopColor="#FFF0C2" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#C89B4B" stopOpacity="0.2" />
                </linearGradient>
              </defs>
              <path
                d="M0 112 C95 92, 195 130, 305 88 C356 68, 392 48, 420 34 L420 140 L0 140 Z"
                fill="rgba(20, 103, 54, 0.28)"
              />
              <path
                d="M40 132 C155 110, 245 124, 345 78 C382 61, 404 45, 420 32"
                stroke="url(#branch-services-gold-wave-v2)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>

            <div className="relative z-10 flex min-h-0 flex-1 flex-col">
              <div className="mb-3.5 flex shrink-0 items-center gap-3.5">
                <h3 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E8CA89]">
                  Services at This Branch
                </h3>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-gradient-to-r from-[#E8CA89]/55 to-transparent"
                />
              </div>

              <ul
                aria-label="Services available at this branch"
                tabIndex={services.length > 4 ? 0 : undefined}
                className="max-h-[268px] space-y-2 overflow-y-auto overscroll-contain py-0.5 pr-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CA89]/60 [scrollbar-color:rgba(232,202,137,0.38)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#E8CA89]/35 hover:[&::-webkit-scrollbar-thumb]:bg-[#E8CA89]/60 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5"
              >
                {services.map((service) => {
                  const Icon = SERVICE_ICONS[service.icon];
                  return (
                    <li key={service.id}>
                      <Link
                        href={service.href}
                        className="group flex items-center justify-between gap-3 rounded-full border border-[#E8CA89]/20 bg-white/[0.04] px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.10)] transition-all duration-250 hover:border-[#E8CA89]/50 hover:bg-white/[0.10] hover:shadow-[0_10px_24px_rgba(0,0,0,0.36),0_0_16px_rgba(232,202,137,0.18),inset_0_1px_0_rgba(255,255,255,0.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CA89]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E8CA89]/30 bg-white/10 text-[#E8CA89] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-all duration-250 group-hover:border-[#E8CA89]/60 group-hover:bg-white/15 group-hover:shadow-[0_0_14px_rgba(232,202,137,0.22)]"
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.75} />
                          </span>
                          <span className="font-serif text-[15px] font-medium leading-snug tracking-[0.01em] text-[#F9F6EE] transition-colors group-hover:text-[#F3DC9F]">
                            {service.title}
                          </span>
                        </div>
                        <ChevronRight
                          aria-hidden="true"
                          className="mr-1.5 h-4 w-4 shrink-0 text-[#E8CA89]/80 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#F3DC9F]"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative z-10 mt-4 border-t border-[#E8CA89]/15 pt-3">
              <Link
                href="/ae/services"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#E8CA89] transition-colors hover:text-[#FFF2CE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8CA89]"
              >
                <span>Explore all UAE corporate services</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </m.aside>
        </div>
      </div>

      {/* ================= BOTTOM MULTI-LAYER GREEN + IVORY + GOLD WAVE ================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="block h-[44px] w-full sm:h-[56px] md:h-[68px]"
        >
          <defs>
            <linearGradient
              id="infoBottomEmeraldMain"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#043A1F" />
              <stop offset="50%" stopColor="#086E3B" />
              <stop offset="100%" stopColor="#032E18" />
            </linearGradient>
            <linearGradient
              id="infoBottomEmeraldMainDark"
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
              id="infoBottomEmeraldAccent"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#0A7A42" stopOpacity="0.72" />
              <stop offset="55%" stopColor="#054726" stopOpacity="0.90" />
              <stop offset="100%" stopColor="#032C17" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient
              id="infoBottomGoldEdge"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.18" />
              <stop offset="35%" stopColor="#E5C158" stopOpacity="0.82" />
              <stop offset="72%" stopColor="#F5D77F" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#C99726" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Layer 1: Translucent Sage/Emerald Mist Wave */}
          <path
            d="M0,48 C310,16 680,86 1060,36 C1255,10 1370,26 1440,42 L1440,120 L0,120 Z"
            fill="#087A42"
            fillOpacity="0.16"
          />
          {/* Layer 2: Primary Deep Emerald Flow */}
          <path
            d="M0,72 C350,32 740,98 1130,52 C1295,32 1385,48 1440,58 L1440,120 L0,120 Z"
            fill="url(#infoBottomEmeraldMain)"
            className="dark:hidden"
          />
          <path
            d="M0,72 C350,32 740,98 1130,52 C1295,32 1385,48 1440,58 L1440,120 L0,120 Z"
            fill="url(#infoBottomEmeraldMainDark)"
            className="hidden dark:block"
          />
          {/* Layer 3: Secondary Overlapping Emerald Contour */}
          <path
            d="M0,92 C390,56 780,104 1160,72 C1310,60 1390,70 1440,78 L1440,120 L0,120 Z"
            fill="url(#infoBottomEmeraldAccent)"
            opacity="0.86"
          />
          {/* Layer 4: Soft Off-White / Ivory Whisper Ribbon Overlapping Emerald */}
          <path
            d="M0,84 C260,52 540,92 840,78 C1100,66 1300,36 1440,62 L1440,76 C1295,50 1095,80 835,92 C535,106 255,66 0,98 Z"
            fill="#F7F6F1"
            fillOpacity="0.42"
            className="dark:fill-[#16A05A] dark:fill-opacity-[0.18]"
          />
          {/* Layer 5: Primary Champagne-Gold Illuminated Crest */}
          <path
            d="M0,72 C350,32 740,98 1130,52 C1295,32 1385,48 1440,58"
            fill="none"
            stroke="url(#infoBottomGoldEdge)"
            strokeWidth="1.8"
          />
          {/* Layer 6: Secondary Champagne-Gold Contour Hairline */}
          <path
            d="M0,92 C390,56 780,104 1160,72 C1310,60 1390,70 1440,78"
            fill="none"
            stroke="#E5C158"
            strokeOpacity="0.48"
            strokeWidth="1.25"
          />
        </svg>
      </div>
    </section>
  );
}
