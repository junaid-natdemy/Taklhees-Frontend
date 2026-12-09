'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { renderHeadingWithLastAccent } from '@/components/ui/heading-accent';
import { ThemeImage } from '@/components/ui/theme-image';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { m, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Layers,
  Percent,
  Stethoscope,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWarmImages } from '@/hooks/use-warm-images';
import {
  UAE_SERVICES,
  type ServiceIconName,
  type ServiceItem,
} from './services-data';
import type { ServiceItemRecord } from '@/lib/api/services';

const SERVICE_ICONS: Record<
  ServiceIconName,
  React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  stethoscope: Stethoscope,
  layers: Layers,
  users: Users,
  percent: Percent,
};

function ServiceCard({
  service,
  index,
  reducedMotion,
}: {
  service: ServiceItem;
  index: number;
  reducedMotion: boolean | null;
}) {
  const Icon = SERVICE_ICONS[service.icon];

  return (
    <m.article
      data-testid={`service-card-${service.id}`}
      initial={reducedMotion ? false : { opacity: 0.99, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        'service-liquid-glass group relative flex flex-col justify-between overflow-hidden rounded-[24px] transition-all duration-300',
        'hover:-translate-y-1 hover:shadow-[0_24px_48px_-14px_rgba(0,90,45,0.22)] dark:hover:shadow-[0_24px_50px_-14px_rgba(0,168,90,0.24)]',
        'sm:h-[206px] lg:h-[212px]'
      )}
    >
      {/* Upper Domed Water-Glass Specular Reflection Band */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0.5 z-20 h-[36%] rounded-t-[22px] bg-gradient-to-b from-white/65 via-white/15 to-transparent dark:from-white/[0.11] dark:via-white/[0.02] dark:to-transparent"
      />

      {/* Top Water Meniscus Crisp Highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 z-20 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white to-transparent dark:via-white/40"
      />

      {/* Right-Side Blended Service Photography */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-40 w-full shrink-0 overflow-hidden sm:absolute sm:inset-y-0 sm:right-0 sm:h-full sm:w-[39%] lg:w-[41%]"
      >
        <div
          className="relative h-full w-full"
          style={{
            maskImage:
              'radial-gradient(ellipse 95% 96% at 68% 50%, #000 52%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 95% 96% at 68% 50%, #000 52%, transparent 100%)',
          }}
        >
          <Image
            src={service.image}
            alt={service.imageAlt}
            width={service.imageWidth}
            height={service.imageHeight}
            sizes="(max-width: 639px) 100vw, 320px"
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04] dark:brightness-[0.88] dark:contrast-[1.05]"
          />
        </div>

        {/* Soft Gradient Blend into Liquid Glass Surface */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/85 via-white/25 to-transparent sm:bg-gradient-to-r sm:from-white/85 sm:via-white/25 sm:to-transparent dark:from-[#0B110E]/90 dark:via-[#0B110E]/35 dark:sm:from-[#0B110E]/90 dark:sm:via-[#0B110E]/40" />

        {/* Bottom-Right Emerald Corner Ribbon */}
        <svg
          viewBox="0 0 140 90"
          fill="none"
          className="pointer-events-none absolute -bottom-1 -right-1 h-16 w-24 opacity-90 transition-transform duration-300 group-hover:translate-x-0.5 sm:h-[68px] sm:w-[102px]"
        >
          <path
            d="M140 16 C 95 45, 55 72, 14 90 L140 90 Z"
            className="fill-[#087A42] dark:fill-[#16A05A]"
          />
        </svg>
      </div>

      {/* Left Content Area */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-5 sm:w-[64%] sm:p-5 lg:w-[63%] lg:p-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A45C]/30 bg-[#087A42]/10 text-[#087A42] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9),0_4px_12px_rgba(8,122,66,0.12)] backdrop-blur-sm transition-colors duration-300 group-hover:bg-[#087A42]/16 dark:border-[#E5C158]/25 dark:bg-[#16A05A]/15 dark:text-[#2EB04B] dark:shadow-none">
            <Icon className="h-4.5 w-4.5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h3 className="font-serif text-[18px] font-semibold leading-snug tracking-[-0.01em] text-[#0D2E1D] dark:text-white sm:text-[19px]">
              {service.title}
            </h3>
            <p className="mt-2 line-clamp-3 text-[13px] leading-[1.52] text-[#3F4642] dark:text-white/75">
              {service.description}
            </p>
          </div>
        </div>

        {/* Bottom Learn More Link */}
        <div className="mt-4 border-t border-[#C9A45C]/18 pt-2.5 dark:border-white/10">
          <Link
            href={service.href}
            aria-label={`Learn more about ${service.title}`}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#087A42] transition-colors hover:text-[#065F33] focus-visible:outline-none focus-visible:underline dark:text-[#16A05A] dark:hover:text-[#2EB04B]"
          >
            <span>Learn More</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </m.article>
  );
}

function mapCategoryIconToServiceIcon(iconName?: string): ServiceIconName {
  if (iconName === 'heart-pulse') return 'stethoscope';
  if (iconName === 'id-card') return 'users';
  if (iconName === 'landmark' || iconName === 'shield') return 'percent';
  return 'layers';
}

export function ServicesSection({
  cmsSection,
  featuredServices,
}: {
  cmsSection?: PublicPageSectionPayload;
  featuredServices?: ServiceItemRecord[];
} = {}) {
  const prefersReducedMotion = useReducedMotion();
  const [mobileIndex, setMobileIndex] = useState(0);

  const items: ServiceItem[] =
    featuredServices && featuredServices.length > 0
      ? featuredServices.slice(0, 4).map((svc, idx) => {
          const fallback = UAE_SERVICES[idx % UAE_SERVICES.length];
          const tags =
            svc.deliverables && svc.deliverables.length > 0
              ? svc.deliverables
              : svc.authority
                ? [svc.authority]
                : fallback.tags;
          return {
            id: svc.slug || String(svc.id),
            title: svc.title,
            description: svc.summary || fallback.description,
            tags,
            href: svc.category_slug
              ? `/ae/services/${svc.category_slug}/${svc.slug}`
              : '/ae/services',
            image: svc.image || svc.thumbnail || fallback.image,
            imageAlt: `${svc.title} — Takhlees UAE Corporate Services`,
            imageWidth: 800,
            imageHeight: 500,
            icon: mapCategoryIconToServiceIcon(svc.category_icon),
          };
        })
      : [...UAE_SERVICES];

  const totalServices = items.length;
  const activeMobileService = items[mobileIndex] ?? items[0];

  useWarmImages(
    items.map((s) => ({
      src: s.image,
      sizes: '(max-width: 639px) 100vw, 320px',
    }))
  );

  const handleMobilePrev = () => {
    setMobileIndex((prev) => (prev - 1 + totalServices) % totalServices);
  };

  const handleMobileNext = () => {
    setMobileIndex((prev) => (prev + 1) % totalServices);
  };

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden bg-[linear-gradient(180deg,#F7F6F1_0%,#F8F7F2_16%,#F8F7F2_100%)] py-8 transition-colors duration-300 dark:bg-[#050807] dark:bg-none sm:py-10 lg:py-12"
    >
      {/* Richer Ambient Emerald Lighting Behind Liquid Glass Cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_55%,rgba(8,122,66,0.09),transparent_72%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_55%,rgba(0,168,90,0.14),transparent_72%)]"
      />

      {/* Left Sweeping Emerald Ribbon (softly blended at top edge) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 280"
        fill="none"
        className="pointer-events-none absolute -left-8 top-0 z-0 h-[190px] w-[250px] opacity-85 sm:h-[240px] sm:w-[320px]"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 18%, #000 42%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 18%, #000 42%)',
        }}
      >
        <defs>
          <linearGradient id="services-left-arc" x1="0" y1="0.8" x2="1" y2="0">
            <stop offset="0%" stopColor="#087A42" stopOpacity="0.95" />
            <stop offset="58%" stopColor="#16A05A" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#16A05A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M-20 230 C 80 155, 195 95, 340 20 C 205 110, 90 175, -20 260 Z"
          fill="url(#services-left-arc)"
        />
      </svg>

      {/* Top-Right Subtle Dubai Skyline Edge Blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-0 h-[195px] w-[540px] select-none opacity-40 sm:h-[235px] sm:w-[700px] lg:opacity-50"
        style={{
          maskImage:
            'radial-gradient(ellipse 76% 68% at 74% 46%, #000 20%, rgba(0,0,0,0.45) 52%, transparent 88%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 76% 68% at 74% 46%, #000 20%, rgba(0,0,0,0.45) 52%, transparent 88%)',
        }}
      >
        <ThemeImage
          lightSrc="/images/testimonials/dubai-skyline-light.webp"
          darkSrc="/images/testimonials/dubai-skyline-dark.webp"
          alt=""
          width={1920}
          height={320}
          loading="eager"
          unoptimized
          className="block h-full w-full object-cover object-right-bottom"
        />
        {/* Seamless 4-Side Merge into Section Background */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F8F7F2] via-[#F8F7F2]/80 to-transparent dark:from-[#050807] dark:via-[#050807]/80" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#F8F7F2] to-transparent dark:from-[#050807]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-[#F8F7F2] via-[#F8F7F2]/60 to-transparent dark:from-[#050807] dark:via-[#050807]/60" />
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header */}
        <m.div
          initial={prefersReducedMotion ? false : { opacity: 0.99, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          {/* Eyebrow Pill Flanked by Thin Green Lines */}
          <div className="mb-3 flex items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="h-[1.5px] w-8 rounded-full bg-[#087A42] dark:bg-[#16A05A]"
            />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#087A42]/30 bg-white/80 px-3.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#087A42] shadow-xs backdrop-blur-sm dark:border-[#16A05A]/35 dark:bg-[#0D1310]/85 dark:text-[#16A05A]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{cmsText(cmsSection, 'eyebrow', 'OUR SERVICES')}</span>
            </span>
            <span
              aria-hidden="true"
              className="h-[1.5px] w-8 rounded-full bg-[#087A42] dark:bg-[#16A05A]"
            />
          </div>

          <h2
            id="services-heading"
            className="text-2xl font-bold leading-[1.13] tracking-tight text-[#171717] dark:text-white sm:text-3xl lg:text-[36px]"
          >
            {renderHeadingWithLastAccent(
              cmsText(
                cmsSection,
                'title',
                'Providing Comprehensive Solutions for Our Clients'
              ),
              'emerald'
            )}
          </h2>

          <p className="mx-auto mt-2.5 max-w-xl text-xs leading-relaxed text-[#525252] dark:text-white/70 sm:text-sm">
            {cmsText(
              cmsSection,
              'subtitle',
              'Takhlees Transactions and Typing SPC - LLC offers licenses, approvals, and documentation for seamless company setup and regulatory support in the UAE.'
            )}
          </p>
        </m.div>

        {/* Mobile-Only Single Service Card + Prev/Next Controls */}
        <div className="mt-6 md:hidden">
          {activeMobileService && (
            <ServiceCard
              key={`mobile-${activeMobileService.id}`}
              service={activeMobileService}
              index={0}
              reducedMotion={prefersReducedMotion}
            />
          )}

          {totalServices > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleMobilePrev}
                aria-label="Previous service"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#087A42]/25 bg-white/85 px-4 text-[13px] font-semibold text-[#171717] shadow-xs transition-all active:scale-95 dark:border-[#16A05A]/30 dark:bg-[#0D1310]/85 dark:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <span
                aria-live="polite"
                className="inline-flex h-9 min-w-[70px] items-center justify-center rounded-full border border-[#087A42]/20 bg-white/75 px-3 text-[12.5px] font-semibold tabular-nums text-[#171717] dark:border-[#16A05A]/25 dark:bg-[#0D1310]/75 dark:text-white/90"
              >
                {mobileIndex + 1} of {totalServices}
              </span>

              <button
                type="button"
                onClick={handleMobileNext}
                aria-label="Next service"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#087A42]/40 bg-[#087A42]/10 px-4 text-[13px] font-semibold text-[#087A42] shadow-xs transition-all active:scale-95 dark:border-[#16A05A]/45 dark:bg-[#16A05A]/15 dark:text-[#6EE7A8]"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Tablet & Desktop 2x2 Services Grid */}
        <div className="mt-6 hidden gap-4 sm:mt-7 md:grid md:grid-cols-2 lg:gap-5">
          {items.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              index={index}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* Explore All Services CTA */}
        <div className="mt-6 flex justify-center sm:mt-7">
          <LiquidButton
            variant="emerald"
            size="sm"
            asChild
            className="h-9 px-4 text-xs"
          >
            <Link
              href={cmsText(cmsSection, 'cta_href', '/ae/services')}
              className="group"
            >
              <span>
                {cmsText(cmsSection, 'cta_label', 'Explore All Services')}
              </span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </LiquidButton>
        </div>
      </div>
    </section>
  );
}
