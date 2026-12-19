'use client';

import * as React from 'react';
import Link from 'next/link';
import { AccentHeadingWord } from '@/components/ui/heading-accent';
import { m, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Car,
  Check,
  ChevronDown,
  FileCheck2,
  FileHeart,
  FileText,
  Globe,
  GraduationCap,
  Headset,
  HeartPulse,
  Home,
  IdCard,
  Landmark,
  Megaphone,
  Percent,
  Receipt,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Stamp,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import type { ServiceCategoryDetail, ServiceItemRecord } from '@/lib/api/services';
import { TAKHLEES_COMPANY } from '@/lib/seo/company-profile';
import { cn } from '@/lib/utils';

type SortOption = 'default' | 'az' | 'recent';

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'default', label: 'Sort: Default Order' },
  { value: 'az', label: 'Sort: A–Z' },
  { value: 'recent', label: 'Sort: Recently Updated' },
];

const SERVICES_PAGE_SIZE = 9;
const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CATEGORY_ICON_FALLBACK: Record<
  string,
  React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>
> = {
  'building-2': Building2,
  landmark: Landmark,
  'id-card': IdCard,
  'briefcase-business': BriefcaseBusiness,
  briefcase: BriefcaseBusiness,
  percent: Percent,
  'graduation-cap': GraduationCap,
  scale: Scale,
  'file-heart': FileHeart,
  car: Car,
  'shield-check': ShieldCheck,
  receipt: Receipt,
  'heart-pulse': HeartPulse,
  home: Home,
  stethoscope: Stethoscope,
  globe: Globe,
  megaphone: Megaphone,
};

function resolveServiceIcon(
  service: ServiceItemRecord,
  categoryIconName: string
): React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }> {
  const hay = `${service.title} ${service.slug} ${service.authority}`.toLowerCase();
  if (hay.includes('company') || hay.includes('formation') || hay.includes('llc')) {
    return Building2;
  }
  if (hay.includes('trade') || hay.includes('licence') || hay.includes('license')) {
    return FileText;
  }
  if (hay.includes('employment') || hay.includes('partner') || hay.includes('green visa')) {
    return BriefcaseBusiness;
  }
  if (hay.includes('visit') || hay.includes('tourist') || hay.includes('transit')) {
    return Globe;
  }
  if (hay.includes('pro') || hay.includes('labour') || hay.includes('tasheel') || hay.includes('family')) {
    return Users;
  }
  if (hay.includes('bank') || hay.includes('tax') || hay.includes('vat')) {
    return Landmark;
  }
  if (
    hay.includes('trademark') ||
    hay.includes('certif') ||
    hay.includes('iso') ||
    hay.includes('icv') ||
    hay.includes('security') ||
    hay.includes('police')
  ) {
    return ShieldCheck;
  }
  if (hay.includes('attest') || hay.includes('mofa') || hay.includes('translation') || hay.includes('notary')) {
    return Stamp;
  }
  if (hay.includes('court') || hay.includes('legal') || hay.includes('will') || hay.includes('marriage')) {
    return Scale;
  }
  if (hay.includes('visa') || hay.includes('emirates id') || hay.includes('passport')) {
    return IdCard;
  }
  if (hay.includes('medical') || hay.includes('health') || hay.includes('doh') || hay.includes('dha')) {
    return Stethoscope;
  }
  if (hay.includes('traffic') || hay.includes('vehicle') || hay.includes('rta') || hay.includes('driving')) {
    return Car;
  }
  if (hay.includes('approval') || hay.includes('noc') || hay.includes('permit')) {
    return FileCheck2;
  }
  return CATEGORY_ICON_FALLBACK[categoryIconName] ?? BriefcaseBusiness;
}

function buildCategoryPageHref(slug: string, pageNum: number): string {
  if (pageNum <= 1) return `/ae/services/${slug}#category-services`;
  return `/ae/services/${slug}?page=${pageNum}#category-services`;
}

const TAG_MAX_ROWS = 3;
const TAG_GAP_PX = 6;
const TAG_PILL_CLASS =
  'inline-flex max-w-full truncate rounded-full border border-white/80 bg-white/45 px-2 py-0.5 text-[10px] font-medium text-[#213329] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] md:backdrop-blur-sm dark:border-white/15 dark:bg-white/10 dark:text-[#DAE5DF]';
const MORE_PILL_CLASS =
  'inline-flex shrink-0 rounded-full border border-[#C9A45C]/35 bg-[#FDFBF5]/60 px-2 py-0.5 text-[10px] font-semibold text-[#7A5E23] md:backdrop-blur-sm dark:border-[#C9A45C]/30 dark:bg-white/5 dark:text-[#E5C982]';

function packDeliverableTags(
  tagWidths: number[],
  moreWidth: number,
  containerWidth: number
): number {
  if (containerWidth <= 0 || tagWidths.length === 0) return tagWidths.length;

  const fits = (count: number, includeMore: boolean): boolean => {
    let row = 1;
    let used = 0;
    const widths = includeMore
      ? [...tagWidths.slice(0, count), moreWidth]
      : tagWidths.slice(0, count);

    for (const rawWidth of widths) {
      const w = Math.min(rawWidth, containerWidth);
      if (used === 0) {
        used = w;
      } else if (used + TAG_GAP_PX + w <= containerWidth) {
        used += TAG_GAP_PX + w;
      } else {
        row += 1;
        if (row > TAG_MAX_ROWS) return false;
        used = w;
      }
    }
    return true;
  };

  if (fits(tagWidths.length, false)) {
    return tagWidths.length;
  }

  for (let k = tagWidths.length - 1; k >= 1; k -= 1) {
    if (fits(k, true)) {
      return k;
    }
  }
  return Math.min(1, tagWidths.length);
}

function ServiceDeliverableTags({
  deliverables,
  authority,
}: {
  deliverables: string[];
  authority?: string;
}) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const measureRowRef = React.useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = React.useState<number>(() =>
    Math.min(deliverables.length, 6)
  );

  React.useLayoutEffect(() => {
    const container = containerRef.current;
    const measureRow = measureRowRef.current;
    if (!container || !measureRow || deliverables.length === 0) return;

    const recalc = () => {
      const containerWidth = container.clientWidth;
      if (containerWidth <= 0) return;
      const children = Array.from(measureRow.children) as HTMLElement[];
      if (children.length < deliverables.length + 1) return;

      const tagWidths = children
        .slice(0, deliverables.length)
        .map((el) => Math.ceil(el.getBoundingClientRect().width));
      const moreWidth = Math.ceil(
        children[deliverables.length].getBoundingClientRect().width
      );

      const nextCount = packDeliverableTags(
        tagWidths,
        moreWidth,
        containerWidth
      );
      setVisibleCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    recalc();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(recalc);
    observer.observe(container);
    return () => observer.disconnect();
  }, [deliverables]);

  if (deliverables.length === 0) {
    return (
      <div className="flex flex-wrap items-center gap-1.5 md:min-h-[66px] md:content-start">
        {authority ? <span className={TAG_PILL_CLASS}>{authority}</span> : null}
      </div>
    );
  }

  const visibleTags = deliverables.slice(0, visibleCount);
  const remainingTagsCount = Math.max(0, deliverables.length - visibleTags.length);

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Off-flow width measurement pass for exact flex-wrap packing */}
      <div
        ref={measureRowRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 -z-10 flex flex-nowrap gap-1.5 whitespace-nowrap"
      >
        {deliverables.map((tag) => (
          <span key={tag} className={TAG_PILL_CLASS}>
            {tag}
          </span>
        ))}
        <span className={MORE_PILL_CLASS}>+{deliverables.length} more</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 md:min-h-[66px] md:content-start">
        {visibleTags.map((tag) => (
          <span key={tag} className={TAG_PILL_CLASS}>
            {tag}
          </span>
        ))}
        {remainingTagsCount > 0 ? (
          <span className={MORE_PILL_CLASS}>+{remainingTagsCount} more</span>
        ) : null}
      </div>
    </div>
  );
}

interface CategoryServicesDirectoryProps {
  category: ServiceCategoryDetail;
  initialPage?: number;
}

export function CategoryServicesDirectory({
  category,
  initialPage = 1,
}: CategoryServicesDirectoryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = React.useState('');
  const [sortBy, setSortBy] = React.useState<SortOption>('default');
  const [sortOpen, setSortOpen] = React.useState(false);
  const [filteredPage, setFilteredPage] = React.useState(1);
  const sortRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!sortOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [sortOpen]);

  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label ??
    'Sort: Default Order';

  const normalizedQuery = query.trim().toLowerCase();
  const isCustomFilterOrSort = normalizedQuery.length > 0 || sortBy !== 'default';

  const processedServices = React.useMemo(() => {
    let list = [...category.services];

    if (normalizedQuery) {
      list = list.filter((item) => {
        const haystack = [
          item.title,
          item.summary,
          item.authority,
          ...item.deliverables,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      });
    }

    if (sortBy === 'az') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'recent') {
      list.sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    }

    return list;
  }, [category.services, normalizedQuery, sortBy]);

  React.useEffect(() => {
    setFilteredPage(1);
  }, [normalizedQuery, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(processedServices.length / SERVICES_PAGE_SIZE)
  );
  const rawPage = isCustomFilterOrSort ? filteredPage : initialPage;
  const currentPage = Math.min(Math.max(1, rawPage), totalPages);
  const startIdx = (currentPage - 1) * SERVICES_PAGE_SIZE;
  const pagedServices = processedServices.slice(
    startIdx,
    startIdx + SERVICES_PAGE_SIZE
  );

  return (
    <section
      id="category-services"
      aria-labelledby="category-services-heading"
      className="relative isolate overflow-hidden border-b border-b-[#146736]/10 bg-[#F7F5F0] pt-6 pb-16 text-[#212121] transition-colors duration-300 [contain:layout_style] dark:border-b-white/10 dark:bg-[#080909] dark:text-[#F4F1EA] sm:pt-8 lg:pb-20"
    >
      {/* ------------------------------------------------------------------ */}
      {/* Clean Takhlees Warm Ivory / Obsidian Ambient Atmospheric Backdrop  */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
      >
        {/* Soft Emerald & Warm Champagne Atmospheric Lighting */}
        <div
          className="absolute inset-0 dark:hidden"
          style={{
            background: [
              'radial-gradient(64% 48% at 18% 24%, rgba(20, 103, 54, 0.08) 0%, rgba(247, 245, 240, 0) 74%)',
              'radial-gradient(62% 50% at 84% 38%, rgba(201, 164, 92, 0.11) 0%, rgba(247, 245, 240, 0) 76%)',
              'radial-gradient(68% 52% at 52% 82%, rgba(20, 103, 54, 0.09) 0%, rgba(247, 245, 240, 0) 76%)',
            ].join(', '),
          }}
        />
        <div
          className="absolute inset-0 hidden dark:block"
          style={{
            background: [
              'radial-gradient(64% 48% at 18% 24%, rgba(46, 176, 75, 0.14) 0%, rgba(8, 9, 9, 0) 74%)',
              'radial-gradient(62% 50% at 84% 38%, rgba(201, 164, 92, 0.08) 0%, rgba(8, 9, 9, 0) 76%)',
              'radial-gradient(68% 52% at 52% 82%, rgba(46, 176, 75, 0.12) 0%, rgba(8, 9, 9, 0) 76%)',
            ].join(', '),
          }}
        />

        {/* Subtle Champagne-Gold Architectural Horizon Contours */}
        <svg
          viewBox="0 0 1440 720"
          preserveAspectRatio="none"
          fill="none"
          className="absolute inset-0 h-full w-full opacity-45 dark:opacity-28"
        >
          <defs>
            <linearGradient
              id="catDirGoldArc"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#C9A45C" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#146736" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <path
            d="M -40 165 C 240 265, 520 185, 820 110"
            stroke="url(#catDirGoldArc)"
            strokeWidth="1.15"
          />
          <path
            d="M 860 220 C 1100 280, 1300 230, 1480 120"
            stroke="url(#catDirGoldArc)"
            strokeWidth="1.15"
          />
        </svg>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Main Full-Width Content Container (Zero Left Sidebar)              */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Heading + Liquid-Glass Search & Sort Controls */}
        <div className="flex flex-col gap-5 border-b border-[#146736]/10 pb-6 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2
              id="category-services-heading"
              className="font-serif text-[1.65rem] font-semibold leading-tight tracking-[-0.015em] text-[#212121] dark:text-[#F4F1EA] sm:text-[1.95rem]"
            >
              Services in This{' '}
              <AccentHeadingWord color="emerald">Category</AccentHeadingWord> (
              {processedServices.length})
            </h2>
            <div
              aria-hidden="true"
              className="mt-2.5 h-[2px] w-28 rounded-full bg-gradient-to-r from-[#146736] via-[#C9A45C] to-transparent dark:from-[#2EB04B]"
            />
          </div>

          {category.services.length > 0 ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Liquid-Glass Search Capsule */}
              <div className="w-full sm:w-[280px] lg:w-[300px]">
                <label htmlFor="category-service-search" className="sr-only">
                  Search services in this category
                </label>
                <div
                  className={cn(
                    'category-control-liquid-glass flex h-11 items-center rounded-full border px-4 transition-all duration-200',
                    'border-white/85',
                    'hover:border-[#146736]/35',
                    'focus-within:border-[#146736]/60 focus-within:ring-2 focus-within:ring-[#146736]/20',
                    'dark:border-white/15 dark:hover:border-[#2EB04B]/45 dark:focus-within:border-[#2EB04B]/65 dark:focus-within:ring-[#2EB04B]/20'
                  )}
                >
                  <Search
                    aria-hidden="true"
                    className="mr-2.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#2EB04B]"
                  />
                  <input
                    id="category-service-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search services in this category..."
                    className="w-full bg-transparent text-[13px] text-[#17211B] placeholder:text-[#5F6C64] focus:outline-none dark:text-[#F4F1EA] dark:placeholder:text-[#8A9A91]"
                  />
                  {query ? (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear service search"
                      className="ml-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#146736]/10 text-[#146736] transition hover:bg-[#146736]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:bg-white/10 dark:text-[#F4F1EA]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Custom Takhlees Liquid-Glass Sort Dropdown (100% Data-Backed Sorts) */}
              <div ref={sortRef} className="relative w-full sm:w-auto">
                <button
                  type="button"
                  id="category-service-sort"
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                  aria-label={activeSortLabel}
                  onClick={() => setSortOpen((prev) => !prev)}
                  className={cn(
                    'flex h-11 w-full items-center justify-between gap-2.5 whitespace-nowrap rounded-full border px-4 text-[13px] font-semibold backdrop-blur-sm md:backdrop-blur-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/35 sm:w-auto',
                    sortOpen || sortBy !== 'default'
                      ? 'border-[#C9A45C]/65 bg-gradient-to-r from-[#0B4A2A]/95 via-[#146736]/90 to-[#0B4A2A]/95 text-[#FAF9F5] shadow-[0_12px_26px_-8px_rgba(20,103,54,0.42),inset_0_1px_0_rgba(255,255,255,0.34)]'
                      : 'category-control-liquid-glass border-white/85 text-[#17211B] hover:border-[#146736]/35 dark:border-white/15 dark:text-[#F4F1EA] dark:hover:border-[#2EB04B]/45'
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal
                      aria-hidden="true"
                      className={cn(
                        'h-3.5 w-3.5 shrink-0',
                        sortOpen || sortBy !== 'default'
                          ? 'text-[#E6C98A]'
                          : 'text-[#146736] dark:text-[#2EB04B]'
                      )}
                    />
                    <span>{activeSortLabel}</span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      'h-4 w-4 shrink-0 transition-transform duration-200',
                      sortOpen && 'rotate-180',
                      sortOpen || sortBy !== 'default'
                        ? 'text-[#E6C98A]'
                        : 'text-[#4B5850] dark:text-[#9AA9A0]'
                    )}
                  />
                </button>

                {sortOpen ? (
                  <div
                    role="listbox"
                    aria-labelledby="category-service-sort"
                    className="absolute right-0 top-12 z-40 min-w-[210px] overflow-hidden rounded-2xl border border-[#C9A45C]/50 bg-[#FAF9F5]/95 p-1.5 shadow-[0_20px_44px_-12px_rgba(11,59,40,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-sm md:backdrop-blur-xl md:backdrop-saturate-150 dark:border-[#C9A45C]/35 dark:bg-[#091D14]/95 dark:shadow-[0_22px_46px_-12px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)]"
                  >
                    {SORT_OPTIONS.map((option) => {
                      const isSelected = sortBy === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            setSortBy(option.value);
                            setSortOpen(false);
                          }}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-[12.5px] font-semibold transition-all duration-200',
                            isSelected
                              ? 'bg-gradient-to-r from-[#0B4A2A] to-[#146736] text-[#FAF9F5] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                              : 'text-[#17211B] hover:bg-[#146736]/10 dark:text-[#E5EAE6] dark:hover:bg-white/10'
                          )}
                        >
                          <span>{option.label}</span>
                          {isSelected ? (
                            <Check
                              className="h-3.5 w-3.5 shrink-0 text-[#E6C98A]"
                              aria-hidden="true"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        {/* Service Cards Grid / Empty / No-Match States */}
        {category.services.length === 0 ? (
          <div className="service-item-liquid-glass mt-8 rounded-[24px] p-10 text-center">
            <p className="font-serif text-xl font-semibold text-[#212121] dark:text-[#F4F1EA]">
              No Published Services Listed Here Yet
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#54635A] dark:text-[#9AA9A0]">
              Service specifications for{' '}
              <span className="font-semibold text-[#146736] dark:text-[#6EE7A8]">
                {category.name}
              </span>{' '}
              are being updated. Contact our Abu Dhabi desk directly at{' '}
              <span className="font-semibold">{TAKHLEES_COMPANY.hq.phone}</span>{' '}
              for immediate assistance.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <LiquidButton variant="emerald" size="default" asChild className="h-10 px-5 text-[13.5px]">
                <Link href="/ae/contact">
                  <span>Get Assistance</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </LiquidButton>
            </div>
          </div>
        ) : pagedServices.length === 0 ? (
          <div className="service-item-liquid-glass mt-8 rounded-[24px] p-10 text-center">
            <p className="font-serif text-lg font-semibold text-[#212121] dark:text-[#F4F1EA]">
              No matching services found in {category.short_tab_label || category.name}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#54635A] dark:text-[#9AA9A0]">
              Try clearing your search term or browsing all {category.services.length} services in this category.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSortBy('default');
              }}
              className="mt-5 inline-flex items-center rounded-full bg-[#146736] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0E512A]"
            >
              Show All {category.services.length} Services
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {pagedServices.map((service, idx) => {
              const ServiceIcon = resolveServiceIcon(service, category.icon_name);

              return (
                <m.div
                  key={service.slug}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0.96, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.42,
                    delay: Math.min(idx * 0.04, 0.24),
                    ease: EDITORIAL_EASE,
                  }}
                  className="h-full"
                >
                  <Link
                    href={`/ae/services/${category.slug}/${service.slug}`}
                    aria-label={`${service.title} — Open service details`}
                    className={cn(
                      'service-item-liquid-glass group relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] p-4 text-left sm:p-[18px]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3F0E8]',
                      'dark:focus-visible:ring-[#2EB04B] dark:focus-visible:ring-offset-[#0B0F0D]'
                    )}
                  >
                    {/* Top Optical Water Meniscus & Hover Specular Reflection */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-5 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100 dark:via-white/40"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-10 -top-10 z-10 h-28 w-28 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(201,164,92,0.22) 0%, rgba(20,103,54,0.10) 48%, transparent 72%)',
                      }}
                    />

                    {/* TOP AREA: Glass Icon Container + Title + Description */}
                    <div className="relative z-20 flex items-start gap-3">
                      <div
                        className={cn(
                          'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] transition-all duration-300 group-hover:scale-105',
                          'border border-white/85 bg-gradient-to-br from-white/70 via-[#EBF6EF]/55 to-[#CEE8D7]/45 text-[#146736] backdrop-blur-md',
                          'shadow-[0_4px_12px_rgba(20,103,54,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]',
                          'group-hover:border-[#C9A45C]/55 group-hover:shadow-[0_6px_14px_rgba(20,103,54,0.16)]',
                          'dark:border-white/15 dark:from-[#183A28]/70 dark:via-[#112A1C]/60 dark:to-[#0C1D13]/65 dark:text-[#34C759]',
                          'dark:shadow-[0_6px_14px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]',
                          'dark:group-hover:border-[#2EB04B]/50'
                        )}
                      >
                        <ServiceIcon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-[15px] font-bold leading-[1.28] tracking-[-0.01em] text-[#15201A] transition-colors duration-200 group-hover:text-[#146736] dark:text-[#F4F1EA] dark:group-hover:text-[#6EE7A8]">
                          {service.title}
                        </h3>
                        {service.summary ? (
                          <p className="mt-1 line-clamp-2 text-[12px] leading-[1.48] text-[#415048] dark:text-[#AEC0B5] md:min-h-[35px]">
                            {service.summary}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {/* MIDDLE AREA: Subtle Metallic Divider + Deliverable Glass Tags */}
                    <div className="relative z-20 mt-2.5 pt-2.5">
                      <div
                        aria-hidden="true"
                        className="mb-2 h-px w-full bg-gradient-to-r from-[#C9A45C]/40 via-[#146736]/20 to-transparent dark:from-[#C9A45C]/30 dark:via-[#2EB04B]/20"
                      />

                      <ServiceDeliverableTags
                        deliverables={service.deliverables}
                        authority={service.authority}
                      />
                    </div>

                    {/* BOTTOM AREA: Authority Context + Consistent Circular Emerald Arrow Button */}
                    <div className="relative z-20 mt-2.5 flex items-center justify-between gap-3 pt-0.5">
                      <span className="truncate text-[10.5px] font-semibold tracking-tight text-[#3E4F45] dark:text-[#A4B5AC]">
                        {service.authority || 'Verified UAE Service'}
                      </span>

                      <span
                        className={cn(
                          'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-all duration-300',
                          'bg-gradient-to-br from-[#197C42] to-[#0E4F29]',
                          'border border-white/25 shadow-[0_5px_12px_rgba(20,103,54,0.26),inset_0_1px_0_rgba(255,255,255,0.4)]',
                          'group-hover:from-[#156E3A] group-hover:to-[#0A3E1F] group-hover:shadow-[0_6px_14px_rgba(20,103,54,0.38),0_0_0_2px_rgba(201,164,92,0.25)]',
                          'dark:from-[#1F9550] dark:to-[#136235] dark:group-hover:from-[#26AD5F] dark:group-hover:to-[#177842]'
                        )}
                      >
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                        />
                      </span>
                    </div>
                  </Link>
                </m.div>
              );
            })}
          </div>
        )}

        {/* URL-Based Pagination When Category Exceeds 9 Published Services */}
        {totalPages > 1 ? (
          <nav
            aria-label="Category services pagination"
            className="mt-8 flex items-center justify-center gap-2"
          >
            {!isCustomFilterOrSort && currentPage > 1 ? (
              <Link
                href={buildCategoryPageHref(category.slug, currentPage - 1)}
                scroll={false}
                rel="prev"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C9A45C]/40 bg-white/60 px-4 text-xs font-semibold text-[#17211B] backdrop-blur-md transition hover:border-[#146736] dark:bg-[#0D1E15]/70 dark:text-[#F4F1EA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setFilteredPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C9A45C]/40 bg-white/60 px-4 text-xs font-semibold text-[#17211B] backdrop-blur-md transition hover:border-[#146736] disabled:opacity-45 dark:bg-[#0D1E15]/70 dark:text-[#F4F1EA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
            )}

            <span className="px-3 text-xs font-semibold text-[#45534B] dark:text-[#AEC0B5]">
              Page {currentPage} of {totalPages}
            </span>

            {!isCustomFilterOrSort && currentPage < totalPages ? (
              <Link
                href={buildCategoryPageHref(category.slug, currentPage + 1)}
                scroll={false}
                rel="next"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#146736] px-4 text-xs font-semibold text-white transition hover:bg-[#0E512A]"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setFilteredPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#146736] px-4 text-xs font-semibold text-white transition hover:bg-[#0E512A] disabled:opacity-45"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </nav>
        ) : null}

        {/* Subtle Advisory Assistance Bar */}
        <div className="service-item-liquid-glass mt-10 flex flex-col items-center justify-between gap-4 rounded-[22px] px-6 py-4 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-[13.5px] font-semibold text-[#17211B] dark:text-[#F4F1EA]">
              Need guidance with{' '}
              <span className="text-[#146736] dark:text-[#6EE7A8]">
                {category.short_tab_label || category.name}
              </span>
              ?
            </p>
            <p className="text-[12px] text-[#4C5B52] dark:text-[#A4B2AA]">
              Speak directly with a Takhlees UAE specialist or return to browse all categories.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <LiquidButton
              variant="glass"
              size="default"
              asChild
              className="h-9 border-[#146736]/15 bg-white/75 px-4 text-[12.5px] font-semibold text-[#212121] hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-[#F4F1EA]"
            >
              <Link href="/ae/services#service-categories">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Categories</span>
              </Link>
            </LiquidButton>

            <LiquidButton
              variant="emerald"
              size="default"
              asChild
              className="h-9 px-5 text-[12.5px] font-semibold"
            >
              <Link
                href={`/ae/contact?category=${encodeURIComponent(category.name)}`}
              >
                <Headset className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Get Assistance</span>
              </Link>
            </LiquidButton>
          </div>
        </div>
      </div>
    </section>
  );
}
