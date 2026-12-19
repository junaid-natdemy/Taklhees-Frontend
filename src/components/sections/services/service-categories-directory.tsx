'use client';

import * as React from 'react';
import Link from 'next/link';
import { m, useReducedMotion } from 'motion/react';
import { Search, X } from 'lucide-react';
import {
  AccentHeadingWord,
  renderHeadingWithUaeFlag,
} from '@/components/ui/heading-accent';
import { ThemeImage } from '@/components/ui/theme-image';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import type { ServiceCategoryItem } from '@/lib/api/services';
import { cmsText } from '@/lib/cms/section-helpers';
import { cn } from '@/lib/utils';
import { ServiceCategoryCard } from './service-category-card';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ServiceCategoriesDirectoryProps {
  categories: ServiceCategoryItem[];
  unavailable?: boolean;
  cmsSection?: PublicPageSectionPayload;
}

export function ServiceCategoriesDirectory({
  categories,
  unavailable = false,
  cmsSection,
}: ServiceCategoriesDirectoryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = React.useState('');
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        event.key === 'Escape' &&
        document.activeElement === searchInputRef.current &&
        query
      ) {
        setQuery('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [query]);

  const eyebrow = cmsText(cmsSection, 'eyebrow', 'OUR SERVICE CATEGORIES');
  const title = cmsText(cmsSection, 'title', 'Explore Our Business Services');
  const subtitle = cmsText(
    cmsSection,
    'subtitle',
    'From company formation and government approvals to visas, documentation and corporate support, explore the services available through Takhlees.'
  );

  const normalizedQuery = query.trim().toLowerCase();
  const filteredCategories = React.useMemo(() => {
    if (!normalizedQuery) return categories;
    return categories.filter((category) => {
      const haystack = [
        category.name,
        category.short_tab_label,
        category.description,
        category.search_keywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [categories, normalizedQuery]);

  // Split title cleanly so "Business Services" carries refined serif emphasis
  const splitMatch = title.match(/^(.*?)(Business Services)$/i);
  const titleLead = splitMatch ? splitMatch[1] : title;
  const titleAccent = splitMatch ? splitMatch[2] : '';

  return (
    <section
      id="service-categories"
      aria-labelledby="service-categories-heading"
      className="relative isolate overflow-hidden bg-[#F7F5F0] py-14 text-[#212121] transition-colors duration-300 [contain:layout_style] dark:bg-[#080909] dark:text-[#F4F1EA] sm:py-16 lg:py-20"
    >
      {/* ------------------------------------------------------------------ */}
      {/* Reused Home / Gallery Atmosphere & Masked Dubai Skyline Watermarks  */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
      >
        {/* Seamless blend from Section 01 Hero bottom horizon */}
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F7F5F0] to-transparent dark:from-[#080909]" />

        {/* Ambient emerald & warm ivory depth glow behind translucent cards */}
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background: [
              'radial-gradient(74% 48% at 50% 24%, rgba(20, 103, 54, 0.09) 0%, rgba(247, 245, 240, 0) 76%)',
              'radial-gradient(64% 46% at 18% 58%, rgba(201, 164, 92, 0.09) 0%, rgba(247, 245, 240, 0) 74%)',
              'radial-gradient(58% 48% at 86% 74%, rgba(20, 103, 54, 0.08) 0%, rgba(247, 245, 240, 0) 76%)',
            ].join(', '),
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background: [
              'radial-gradient(72% 48% at 50% 24%, rgba(46, 176, 75, 0.16) 0%, rgba(8, 9, 9, 0) 76%)',
              'radial-gradient(58% 44% at 16% 60%, rgba(201, 164, 92, 0.08) 0%, rgba(8, 9, 9, 0) 74%)',
              'radial-gradient(54% 46% at 86% 76%, rgba(46, 176, 75, 0.12) 0%, rgba(8, 9, 9, 0) 76%)',
            ].join(', '),
          }}
        />

        {/* Top-Right Reused Dubai Skyline Edge Blend (from Home ServicesSection) */}
        <div
          className="absolute right-0 top-0 h-[240px] w-[620px] opacity-35 dark:opacity-40 sm:h-[300px] sm:w-[820px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 78% 72% at 72% 46%, #000 22%, rgba(0,0,0,0.48) 56%, transparent 90%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 78% 72% at 72% 46%, #000 22%, rgba(0,0,0,0.48) 56%, transparent 90%)',
          }}
        >
          <ThemeImage
            lightSrc="/images/testimonials/dubai-skyline-light.webp"
            darkSrc="/images/testimonials/dubai-skyline-dark.webp"
            alt=""
            width={1920}
            height={320}
            unoptimized
            className="block h-full w-full object-cover object-right-bottom"
          />
        </div>

        {/* Panoramic Mid-Grid Masked Dubai Skyline Glimpse for Glass Refraction */}
        <div
          className="absolute inset-x-0 top-[28%] mx-auto h-[340px] max-w-[1440px] opacity-25 dark:opacity-30 sm:h-[400px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 84% 72% at 50% 50%, #000 26%, rgba(0,0,0,0.45) 60%, transparent 90%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 84% 72% at 50% 50%, #000 26%, rgba(0,0,0,0.45) 60%, transparent 90%)',
          }}
        >
          <ThemeImage
            lightSrc="/images/testimonials/dubai-skyline-light.webp"
            darkSrc="/images/testimonials/dubai-skyline-dark.webp"
            alt=""
            fill
            unoptimized
            sizes="1440px"
            className="object-cover object-center"
          />
        </div>

        {/* Lower-Left Subtle Skyline Blend (Reused from GalleryExhibitionSection) */}
        <div
          className="absolute bottom-20 left-0 h-[260px] w-[540px] opacity-20 dark:opacity-25 sm:h-[320px] sm:w-[700px]"
          style={{
            maskImage:
              'radial-gradient(ellipse 86% 80% at 24% 52%, black 30%, transparent 82%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 86% 80% at 24% 52%, black 30%, transparent 82%)',
          }}
        >
          <ThemeImage
            lightSrc="/images/about/dubai-skyline-about-light.webp"
            darkSrc="/images/testimonials/dubai-skyline-dark.webp"
            alt=""
            fill
            unoptimized
            sizes="(max-width: 640px) 540px, 700px"
            className="object-cover object-left-bottom"
          />
        </div>

        {/* Fine Champagne-Gold Architectural Contour Curves */}
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 h-full w-full opacity-55 dark:opacity-35"
        >
          <defs>
            <linearGradient
              id="categories-gold-contour"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.08" />
              <stop offset="50%" stopColor="#C9A45C" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#146736" stopOpacity="0.14" />
            </linearGradient>
          </defs>
          <path
            d="M -60 180 C 210 280, 460 210, 740 120"
            stroke="url(#categories-gold-contour)"
            strokeWidth="1.15"
          />
          <path
            d="M 880 180 C 1110 250, 1300 210, 1500 95"
            stroke="url(#categories-gold-contour)"
            strokeWidth="1.15"
          />
        </svg>

        {/* Bottom Emerald & Champagne-Gold Transition Waves */}
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-x-0 bottom-0 h-[56px] w-full sm:h-[76px] dark:hidden"
        >
          <defs>
            <linearGradient
              id="categories-bottom-wave-light"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="20%"
            >
              <stop offset="0%" stopColor="#DCE8DF" stopOpacity="0.7" />
              <stop offset="55%" stopColor="#146736" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#0B4725" />
            </linearGradient>
          </defs>
          <path
            d="M-20 82 C340 112 720 44 1080 56 C1260 62 1375 34 1460 12 L1460 120 L-20 120 Z"
            fill="url(#categories-bottom-wave-light)"
          />
          <path
            d="M-20 82 C340 112 720 44 1080 56 C1260 62 1375 34 1460 12"
            stroke="#C9A45C"
            strokeOpacity="0.72"
            strokeWidth="1.35"
          />
        </svg>
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-x-0 bottom-0 hidden h-[56px] w-full sm:h-[76px] dark:block"
        >
          <defs>
            <linearGradient
              id="categories-bottom-wave-dark"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="20%"
            >
              <stop offset="0%" stopColor="#0E2618" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#114C2C" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#082414" />
            </linearGradient>
          </defs>
          <path
            d="M-20 82 C340 112 720 44 1080 56 C1260 62 1375 34 1460 12 L1460 120 L-20 120 Z"
            fill="url(#categories-bottom-wave-dark)"
          />
          <path
            d="M-20 82 C340 112 720 44 1080 56 C1260 62 1375 34 1460 12"
            stroke="#C9A45C"
            strokeOpacity="0.55"
            strokeWidth="1.25"
          />
        </svg>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Main Content Container                                             */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        {/* Compact Editorial Section Header + Liquid Glass Category Filter */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <m.div
            initial={prefersReducedMotion ? false : { opacity: 0.99, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
            className="max-w-2xl"
          >
            <div className="mb-2.5 flex items-center gap-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#146736] dark:text-[#2EB04B]">
                {eyebrow}
              </span>
              <span
                aria-hidden="true"
                className="h-[1.5px] w-14 rounded-full bg-gradient-to-r from-[#146736]/80 via-[#C9A45C]/65 to-transparent dark:from-[#2EB04B]/80"
              />
            </div>

            <h2
              id="service-categories-heading"
              className="font-serif text-[2rem] font-semibold leading-[1.12] tracking-[-0.02em] text-[#212121] dark:text-[#F4F1EA] sm:text-[2.45rem] lg:text-[2.75rem]"
            >
              <span>{renderHeadingWithUaeFlag(titleLead)}</span>
              {titleAccent ? (
                <AccentHeadingWord color="emerald">
                  {titleAccent}
                </AccentHeadingWord>
              ) : null}
            </h2>

            <p className="mt-3 text-[15px] leading-[1.62] text-[#4E5952] dark:text-[#AAB7AF] sm:text-[15.5px]">
              {subtitle}
            </p>
          </m.div>

          {/* Liquid Glass Filter Capsule */}
          {!unavailable && categories.length > 0 ? (
            <div className="w-full lg:w-[340px] lg:shrink-0">
              <label htmlFor="service-category-search" className="sr-only">
                Search service categories or services
              </label>
              <div
                className={cn(
                  'relative flex items-center rounded-full border px-4 py-2.5 transition-all',
                  'border-white/85 bg-white/60 shadow-[0_10px_28px_-10px_rgba(16,42,26,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-lg',
                  'focus-within:border-[#146736]/55 focus-within:bg-white/75 focus-within:ring-2 focus-within:ring-[#146736]/20',
                  'dark:border-white/15 dark:bg-[#0D1E15]/60 dark:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)]',
                  'dark:focus-within:border-[#2EB04B]/60 dark:focus-within:bg-[#10261A]/75 dark:focus-within:ring-[#2EB04B]/20'
                )}
              >
                <Search
                  aria-hidden="true"
                  className="mr-2.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#2EB04B]"
                />
                <input
                  id="service-category-search"
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search services or categories..."
                  className="w-full bg-transparent text-[13.5px] text-[#212121] placeholder:text-[#6D7971] focus:outline-none dark:text-[#F4F1EA] dark:placeholder:text-[#86968D]"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear category search"
                    className="ml-1.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#146736]/10 text-[#146736] transition hover:bg-[#146736]/20 dark:bg-white/10 dark:text-[#F4F1EA]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="ml-2 hidden shrink-0 rounded-md border border-black/10 bg-[#F4F1EA]/90 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-[#5B665F] dark:border-white/15 dark:bg-white/10 dark:text-[#A3B1A8] sm:inline-block"
                  >
                    ⌘K
                  </kbd>
                )}
              </div>
              {normalizedQuery ? (
                <p
                  aria-live="polite"
                  className="mt-2 pl-2 text-[11.5px] font-medium text-[#54635A] dark:text-[#9AA9A0]"
                >
                  Showing {filteredCategories.length} of {categories.length}{' '}
                  categories
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Directory States: Unavailable / Empty Filter / 16-Category Grid */}
        {unavailable ? (
          <div className="mt-10 rounded-3xl border border-[#C9A45C]/30 bg-white/80 p-8 text-center shadow-sm backdrop-blur-md dark:border-[#C9A45C]/25 dark:bg-[#0C1D15]/80">
            <p className="font-serif text-lg font-semibold text-[#212121] dark:text-[#F4F1EA]">
              Service Directory Temporarily Unavailable
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#54635A] dark:text-[#9AA9A0]">
              We are refreshing our service directory connection. Please try again
              shortly or speak directly with a Takhlees consultant.
            </p>
            <Link
              href="/ae/contact"
              className="mt-5 inline-flex items-center rounded-full bg-[#146736] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0E512A]"
            >
              Talk to a Consultant
            </Link>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#C9A45C]/30 bg-white/80 p-10 text-center shadow-sm backdrop-blur-md dark:border-[#C9A45C]/25 dark:bg-[#0C1D15]/80">
            <p className="font-serif text-lg font-semibold text-[#212121] dark:text-[#F4F1EA]">
              No matching service categories found
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#54635A] dark:text-[#9AA9A0]">
              Try searching for a service keyword such as Golden Visa, Tasheel,
              Corporate Tax, Attestation, or Business Setup.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-5 inline-flex items-center rounded-full bg-[#146736] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0E512A]"
            >
              Show All {categories.length} Categories
            </button>
          </div>
        ) : (
          <div className="mt-7 md:mt-9">
            {filteredCategories.length > 1 ? (
              <p className="mb-2.5 flex items-center justify-end gap-1.5 text-[11px] font-medium text-[#55615A] dark:text-[#96A49B] md:hidden">
                <span>Swipe categories</span>
                <span aria-hidden="true">→</span>
              </p>
            ) : null}
            <div className="flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-3 xl:grid-cols-4">
              {filteredCategories.map((category, index) => (
                <div
                  key={category.slug}
                  className="w-[84vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none"
                >
                  <ServiceCategoryCard category={category} index={index} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
