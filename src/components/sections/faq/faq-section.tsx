import { HelpCircle } from 'lucide-react';
import { renderHeadingWithLastAccent } from '@/components/ui/heading-accent';
import { ThemeImage } from '@/components/ui/theme-image';
import type { PublicFaqResponse } from '@/lib/api/faqs';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { FaqInteractivePanel } from './faq-interactive-panel';

export function FaqSection({
  cmsSection,
  faqData,
}: {
  cmsSection?: PublicPageSectionPayload;
  faqData?: PublicFaqResponse | null;
} = {}) {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative overflow-hidden bg-[#F7F5F0] py-7 transition-colors duration-300 [contain:layout_style] dark:bg-[#080909] sm:py-9 lg:py-11"
    >
      {/* ================= GALLERY-HERO MATCHING WARM OFF-WHITE BACKDROP & LOWER-LEFT DUBAI SKYLINE ================= */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      >
        {/* Base Architectural Texture matching GalleryHero */}
        <ThemeImage
          lightSrc="/images/gallery/gallery-hero-bg-light.webp"
          darkSrc="/images/gallery/gallery-hero-bg-dark.webp"
          alt=""
          width={1920}
          height={1080}
          loading="eager"
          unoptimized
          className="h-full w-full object-cover object-center opacity-[0.42] dark:opacity-[0.48]"
        />

        {/* Warm Off-White / Deep Obsidian Atmospheric Veil */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_25%,rgba(255,255,255,0.45)_0%,rgba(247,245,240,0.72)_60%,rgba(247,245,240,0.92)_100%)] dark:bg-[radial-gradient(ellipse_at_70%_25%,rgba(8,14,11,0.52)_0%,rgba(8,9,9,0.8)_62%,rgba(8,9,9,0.96)_100%)]" />

        {/* Subtle Top Dissolve from Previous Section */}
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#ECE4D3]/80 via-[#F7F5F0]/50 to-transparent dark:from-[#050907]/90 dark:via-[#080909]/60" />

        {/* Subtle Dubai Skyline Integrated into Lower-Left Background */}
        <div
          className="absolute bottom-0 left-0 h-[210px] w-full sm:h-[260px] lg:h-[320px] lg:w-[54%]"
          style={{
            maskImage:
              'radial-gradient(ellipse 95% 90% at 24% 88%, #000 38%, rgba(0,0,0,0.62) 66%, transparent 95%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 95% 90% at 24% 88%, #000 38%, rgba(0,0,0,0.62) 66%, transparent 95%)',
          }}
        >
          <ThemeImage
            lightSrc="/images/faq/dubai-skyline-faq-light.webp"
            darkSrc="/images/faq/dubai-skyline-faq-dark.webp"
            alt=""
            width={1600}
            height={900}
            loading="eager"
            unoptimized
            className="h-full w-full object-cover object-left-bottom opacity-[0.72] contrast-[1.06] dark:opacity-[0.55]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#ECE4D3]/75 via-transparent to-[#F7F5F0]/72 dark:from-[#050807]/85 dark:to-[#080909]/82" />
        </div>

        {/* Seamless Bottom Dissolve into ContactSection (#ECE4D3 / #050807) */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#ECE4D3] via-[#ECE4D3]/55 to-transparent dark:from-[#050807] dark:via-[#050807]/55" />

        {/* Soft Champagne-Gold Ambient Glow Behind Editorial Stack */}
        <div className="absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(201,164,92,0.12)_0%,rgba(8,122,66,0.06)_48%,transparent_75%)] blur-2xl dark:bg-[radial-gradient(circle,rgba(201,164,92,0.1)_0%,rgba(22,160,90,0.08)_48%,transparent_75%)]" />
      </div>

      {/* ================= MAIN TWO-COLUMN EDITORIAL COMPOSITION ================= */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
          {/* ---------- LEFT COLUMN: EDITORIAL INTRODUCTION ---------- */}
          <div className="flex flex-col lg:col-span-5 lg:-translate-y-6">
            {/* Eyebrow */}
            <div className="mb-3 flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#C9A45C]/18 text-[#9E782B] ring-1 ring-[#C9A45C]/40 dark:bg-[#E5C158]/15 dark:text-[#E5C158] dark:ring-[#E5C158]/35"
              >
                <HelpCircle className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3A3E3B] dark:text-white/80">
                {cmsText(cmsSection, 'eyebrow', 'FREQUENTLY ASKED QUESTIONS')}
              </span>
              <span
                aria-hidden="true"
                className="h-[1px] w-10 bg-gradient-to-r from-[#C9A45C]/75 to-transparent dark:from-[#E5C158]/70"
              />
            </div>

            {/* Large Editorial Serif H2 with Champagne-Gold Accent */}
            <h2
              id="faq-heading"
              className="font-serif text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0D2E1D] dark:text-[#F5F5F2] sm:text-[34px] lg:text-[38px]"
            >
              {renderHeadingWithLastAccent(
                cmsText(
                  cmsSection,
                  'title',
                  'Your Questions About Doing Business in the UAE.'
                ),
                'gold'
              )}
            </h2>

            {/* Supporting Description */}
            <p className="mt-3.5 max-w-[370px] text-[13.5px] leading-[1.62] text-[#424643] dark:text-white/75 sm:text-[14px]">
              {cmsText(
                cmsSection,
                'subtitle',
                'Clear answers to common questions about company formation, PRO services, visas and government documentation.'
              )}
            </p>

            {/* Subtle Editorial Divider Anchoring Above Skyline */}
            <div
              aria-hidden="true"
              className="mt-5 hidden h-[1px] w-20 bg-gradient-to-r from-[#C9A45C]/65 via-[#087A42]/35 to-transparent dark:from-[#E5C158]/55 lg:block"
            />
          </div>

          {/* ---------- RIGHT COLUMN: LAYERED LIQUID-GLASS FAQ EXPERIENCE ---------- */}
          <div className="lg:col-span-7">
            <FaqInteractivePanel
              categories={faqData?.categories}
              items={faqData?.items}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
