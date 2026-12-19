'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpDown,
  BarChart3,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Gem,
  Globe,
  Landmark,
  Layers,
  MapPin,
  Megaphone,
  RotateCcw,
  Search,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import {
  AccentHeadingWord,
  renderHeadingWithUaeFlag,
} from '@/components/ui/heading-accent';
import { fetchClientJobOpenings } from '@/lib/api/careers';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { cn } from '@/lib/utils';
import type {
  CareerJobsResponse,
  CareerSortOption,
} from '@/types/career.types';

const PAGE_SIZE = 4;
const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const WHY_WORK_BENEFITS = [
  { label: 'Professional Growth', icon: TrendingUp },
  { label: 'Collaborative Culture', icon: Users },
  { label: 'UAE Market Exposure', icon: Building2 },
  { label: 'Purposeful Work', icon: Gem },
] as const;

const JOB_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  layers: Layers,
  users: Users,
  'file-text': FileText,
  megaphone: Megaphone,
  briefcase: Briefcase,
  building: Building2,
  landmark: Landmark,
  shield: ShieldCheck,
  globe: Globe,
};

function resolveJobIcon(
  iconKey: string
): React.ComponentType<{ className?: string }> {
  return JOB_ICON_MAP[iconKey.toLowerCase()] ?? BriefcaseBusiness;
}

interface FilterOption {
  value: string;
  label: string;
}

interface CareerFilterSelectProps {
  id: string;
  ariaLabel: string;
  value: string;
  placeholder: string;
  options: readonly FilterOption[];
  icon: React.ComponentType<{ className?: string }>;
  onChange: (nextValue: string) => void;
  prefersReducedMotion: boolean | null;
  compact?: boolean;
}

function CareerFilterSelect({
  id,
  ariaLabel,
  value,
  placeholder,
  options,
  icon: Icon,
  onChange,
  prefersReducedMotion,
  compact = false,
}: CareerFilterSelectProps) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={rootRef} className={cn('relative', open && 'z-30')}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'service-item-liquid-glass flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#146736]/12 text-left font-medium transition-all duration-200 hover:border-[#146736]/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/40 dark:border-white/12 dark:hover:border-[#2EB04B]/40',
          compact ? 'h-9 px-3 text-[12px]' : 'h-10 px-3.5 text-[12.5px]',
          selectedOption
            ? 'text-[#18261E] dark:text-[#F4F1EA]'
            : 'text-[#44524A] dark:text-[#B8C4BC]'
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Icon
            className={cn(
              'shrink-0 text-[#146736] dark:text-[#6EE7A8]',
              compact ? 'h-3.5 w-3.5' : 'h-4 w-4'
            )}
            aria-hidden="true"
          />
          <span className="truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'h-4 w-4 shrink-0 text-[#5B6B61] transition-transform duration-200 dark:text-[#8DA095]',
            open && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <m.ul
            role="listbox"
            aria-labelledby={id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-56 min-w-[180px] overflow-y-auto rounded-xl border border-[#C9A45C]/35 bg-[#FBFDFC]/95 p-1.5 shadow-[0_18px_36px_-10px_rgba(10,40,22,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-sm md:backdrop-blur-xl dark:border-[#2EB04B]/30 dark:bg-[#0C2015]/95 dark:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.75)]"
          >
            <li role="option" aria-selected={!value}>
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors',
                  !value
                    ? 'bg-[#146736] text-white dark:bg-[#1E8A49]'
                    : 'text-[#18261E] hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#E2ECE6] dark:hover:bg-white/10 dark:hover:text-[#6EE7A8]'
                )}
              >
                <span className="truncate">{placeholder}</span>
                {!value ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            </li>
            {options.map((option) => {
              const selected = option.value === value;
              return (
                <li
                  key={option.value}
                  role="option"
                  aria-selected={selected}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors',
                      selected
                        ? 'bg-[#146736] text-white dark:bg-[#1E8A49]'
                        : 'text-[#18261E] hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#E2ECE6] dark:hover:bg-white/10 dark:hover:text-[#6EE7A8]'
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {selected ? (
                      <Check
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </m.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

interface CareerOpportunitiesProps {
  initialData: CareerJobsResponse;
  initialPage?: number;
  cmsSection?: PublicPageSectionPayload;
}

export function CareerOpportunities({
  initialData,
  initialPage = 1,
  cmsSection,
}: CareerOpportunitiesProps) {
  const prefersReducedMotion = useReducedMotion();

  const eyebrow = cmsText(cmsSection, 'eyebrow', 'CURRENT OPENINGS');
  const title = cmsText(
    cmsSection,
    'title',
    'Explore Career Opportunities'
  );
  const subtitle = cmsText(
    cmsSection,
    'subtitle',
    'Find the right role for you and be part of a team that drives business success across the UAE.'
  );
  const emptyTitle = cmsText(cmsSection, 'empty_title', 'No current openings');
  const emptySubtitle = cmsText(
    cmsSection,
    'empty_subtitle',
    'We do not have any active published vacancies at the moment. We are always glad to hear from talented UAE business setup, PRO, and advisory professionals for future opportunities.'
  );
  const emptyCtaLabel = cmsText(
    cmsSection,
    'empty_cta_label',
    'Connect for Future Opportunities'
  );

  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [department, setDepartment] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [employmentType, setEmploymentType] = React.useState('');
  const [sortBy, setSortBy] = React.useState<CareerSortOption>('latest');
  const [page, setPage] = React.useState(initialPage);

  React.useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const isInitialDefaultQuery =
    page === initialPage &&
    !debouncedSearch &&
    !department &&
    !location &&
    !employmentType &&
    sortBy === 'latest';

  const ordering =
    sortBy === 'latest'
      ? '-published_at,-id'
      : '-is_featured,display_order,-published_at,-id';

  const { data: queryData, isFetching } = useQuery<CareerJobsResponse>({
    queryKey: [
      'careers',
      'jobs',
      {
        search: debouncedSearch,
        department,
        location,
        employmentType,
        ordering,
        page,
        pageSize: PAGE_SIZE,
      },
    ],
    queryFn: async ({ signal }) => {
      const res = await fetchClientJobOpenings(
        {
          search: debouncedSearch,
          department,
          location,
          employment_type: employmentType,
          ordering,
          page,
          page_size: PAGE_SIZE,
        },
        signal
      );
      if (res.unavailable) {
        throw new Error('Unable to load career openings.');
      }
      return res.data;
    },
    initialData: isInitialDefaultQuery ? initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const jobsData = queryData ?? initialData;
  const isLoading = isFetching;

  const hasActiveFilters = Boolean(
    debouncedSearch || department || location || employmentType
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDepartment('');
    setLocation('');
    setEmploymentType('');
    setSortBy('latest');
    setPage(1);
  };

  const departmentOptions: FilterOption[] = jobsData.facets.departments.map(
    (dept) => ({ value: dept, label: dept })
  );
  const locationOptions: FilterOption[] = jobsData.facets.locations.map(
    (loc) => ({ value: loc, label: loc })
  );
  const employmentTypeOptions: FilterOption[] =
    jobsData.facets.employment_types.map((et) => ({
      value: et.value,
      label: et.label,
    }));

  const sortOptions: FilterOption[] = [
    { value: 'latest', label: 'Sort by: Latest' },
    { value: 'relevant', label: 'Sort by: Relevant' },
  ];

  const totalPages = Math.max(1, Math.ceil(jobsData.count / PAGE_SIZE));
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const buildPageHref = (targetPage: number) =>
    targetPage <= 1 ? '/ae/career' : `/ae/career?page=${targetPage}`;

  return (
    <section
      id="current-opportunities"
      aria-labelledby="career-opportunities-title"
      className="relative isolate overflow-hidden bg-[#F7F5F0] pt-14 pb-9 text-[#212121] transition-colors duration-300 [contain:layout_style] dark:bg-[#080909] dark:text-[#F4F1EA] sm:pt-16 sm:pb-10 lg:pt-18 lg:pb-12"
    >
      {/* Top Emerald-Gold Wave Transition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 select-none overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          fill="none"
          className="block h-[36px] w-full sm:h-[46px] lg:h-[54px]"
        >
          <defs>
            <linearGradient
              id="career-sec2-top-emerald"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#032617" />
              <stop offset="52%" stopColor="#085A38" />
              <stop offset="100%" stopColor="#04301E" />
            </linearGradient>
            <linearGradient
              id="career-sec2-top-gold"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.22" />
              <stop offset="38%" stopColor="#F5DDA0" stopOpacity="0.85" />
              <stop offset="72%" stopColor="#C9A45C" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <path
            d="M0 0 L1440 0 L1440 34 C 1220 56, 860 12, 460 44 C 240 60, 100 44, 0 28 Z"
            className="fill-[#146736]/14 dark:fill-[#18A86A]/14"
          />
          <path
            d="M0 0 L1440 0 L1440 24 C 1180 46, 820 4, 420 36 C 210 52, 90 36, 0 20 Z"
            fill="url(#career-sec2-top-emerald)"
          />
          <path
            d="M0 20 C 90 36, 210 52, 420 36 C 820 4, 1180 46, 1440 24"
            stroke="url(#career-sec2-top-gold)"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Subtle Architectural Backdrop Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
      >
        <div
          className="absolute right-0 top-0 h-[340px] w-[620px] opacity-[0.14] dark:opacity-[0.12]"
          style={{
            maskImage:
              'radial-gradient(ellipse 80% 75% at 72% 28%, #000 15%, rgba(0,0,0,0.45) 55%, transparent 92%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 75% at 72% 28%, #000 15%, rgba(0,0,0,0.45) 55%, transparent 92%)',
          }}
        >
          <Image
            src="/images/dubai-skyline-hero-light.webp"
            alt=""
            fill
            loading="eager"
            decoding="async"
            sizes="620px"
            className="object-cover object-right-top dark:hidden"
          />
          <Image
            src="/images/dubai-skyline-hero-dark.webp"
            alt=""
            fill
            loading="eager"
            decoding="async"
            sizes="620px"
            className="hidden object-cover object-right-top dark:block"
          />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <span className="category-control-liquid-glass inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/40 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#146736] dark:border-[#C9A45C]/30 dark:text-[#6EE7A8]">
            <BriefcaseBusiness
              className="h-3.5 w-3.5 shrink-0 text-[#146736] dark:text-[#D9BA73]"
              aria-hidden="true"
            />
            <span>{eyebrow}</span>
          </span>

          <h2
            id="career-opportunities-title"
            className="mt-2.5 font-serif text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.02em] text-[#1D2420] dark:text-[#F4F1EA] sm:text-[2.1rem] lg:text-[2.3rem]"
          >
            {(() => {
              const words = title.trim().split(/\s+/);
              if (words.length >= 2) {
                const lead = words.slice(0, -1).join(' ');
                const last = words[words.length - 1];
                return (
                  <>
                    <span>{renderHeadingWithUaeFlag(lead)}</span>{' '}
                    <AccentHeadingWord color="emerald">{last}</AccentHeadingWord>
                  </>
                );
              }
              return renderHeadingWithUaeFlag(title);
            })()}
          </h2>

          <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[#4A554E] dark:text-[#B4BEB7] sm:text-[14.5px]">
            {subtitle}
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div
          role="search"
          aria-label="Filter career opportunities"
          className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.85fr_0.85fr_0.8fr]"
        >
          {/* Search Input */}
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#146736] dark:text-[#6EE7A8]"
              aria-hidden="true"
            />
            <input
              type="text"
              role="searchbox"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search job title, department or keyword..."
              aria-label="Search job title, department or keyword"
              className="service-item-liquid-glass h-10 w-full rounded-xl border border-[#146736]/12 pl-10 pr-9 text-[12.5px] font-medium text-[#18261E] placeholder:text-[#68766E] transition-all duration-200 hover:border-[#146736]/30 focus:border-[#146736]/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/35 dark:border-white/12 dark:text-[#F4F1EA] dark:placeholder:text-[#8DA095] dark:hover:border-[#2EB04B]/40"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#5B6B61] transition-colors hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#8DA095] dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <CareerFilterSelect
            id="career-filter-department"
            ariaLabel="Filter by department"
            value={department}
            placeholder="All Departments"
            options={departmentOptions}
            icon={Users}
            onChange={(val) => {
              setDepartment(val);
              setPage(1);
            }}
            prefersReducedMotion={prefersReducedMotion}
          />

          <CareerFilterSelect
            id="career-filter-location"
            ariaLabel="Filter by location"
            value={location}
            placeholder="All Locations"
            options={locationOptions}
            icon={MapPin}
            onChange={(val) => {
              setLocation(val);
              setPage(1);
            }}
            prefersReducedMotion={prefersReducedMotion}
          />

          <CareerFilterSelect
            id="career-filter-employment-type"
            ariaLabel="Filter by employment type"
            value={employmentType}
            placeholder="Job Type"
            options={employmentTypeOptions}
            icon={Briefcase}
            onChange={(val) => {
              setEmploymentType(val);
              setPage(1);
            }}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>

        {/* Two-Column Composition (Equal Height on Desktop) */}
        <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[290px_1fr] xl:grid-cols-[305px_1fr] xl:gap-6">
          {/* LEFT COLUMN — Why Work at Takhlees? */}
          <aside
            aria-labelledby="why-work-takhlees-heading"
            className="order-2 relative isolate flex h-full flex-col overflow-hidden rounded-[20px] border border-[#146736]/20 shadow-[0_18px_42px_-16px_rgba(12,55,30,0.3),inset_0_1px_0_rgba(255,255,255,0.28)] dark:border-[#2EB04B]/25 dark:shadow-[0_20px_48px_-16px_rgba(0,0,0,0.7)] lg:order-1"
          >
            {/* Blended Dubai Architectural Image */}
            <div className="relative h-24 w-full shrink-0 overflow-hidden sm:h-28">
              <Image
                src="/images/about/dubai-arch-golden-hour.webp"
                alt="Dubai skyline framed through warm architectural arches"
                fill
                loading="eager"
                decoding="async"
                sizes="(max-width: 1024px) 100vw, 305px"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0E3E22]/15 via-[#0F4927]/45 to-[#0D4323]"
              />
            </div>

            {/* Deep Emerald Glass Body */}
            <div className="relative flex flex-1 flex-col justify-between bg-gradient-to-b from-[#0D4323] via-[#114F2B] to-[#0B361D] px-4 pb-4 pt-0.5 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[radial-gradient(ellipse_90%_80%_at_50%_0%,rgba(201,164,92,0.16),transparent_70%)]"
              />

              <div>
                <h3
                  id="why-work-takhlees-heading"
                  className="relative font-serif text-[1.25rem] font-semibold leading-[1.15] tracking-[-0.01em] text-white"
                >
                  Why Work at Takhlees?
                </h3>

                <p className="relative mt-1 text-[12px] leading-[1.45] text-white/82">
                  More than a job — a place to grow, learn and make an impact in
                  the UAE.
                </p>
              </div>

              <ul className="relative mt-2.5 space-y-1.5">
                {WHY_WORK_BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <li
                      key={benefit.label}
                      className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.09] px-3 py-1.5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/10 text-[#E5C98B]">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-[12px] font-medium text-white/95">
                        {benefit.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* RIGHT COLUMN — Open Positions */}
          <div className="order-1 flex min-w-0 flex-col lg:order-2">
            {/* Listings Header + Sort */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <h3 className="text-[1.2rem] font-bold tracking-[-0.015em] text-[#146736] dark:text-[#6EE7A8] sm:text-[1.3rem]">
                  Open Positions
                </h3>
                <span className="text-[1.1rem] font-semibold text-[#1D2420] dark:text-[#F4F1EA]">
                  ({jobsData.count})
                </span>
                {isLoading ? (
                  <span className="ml-1 text-[12px] font-medium text-[#5B6B61] dark:text-[#8DA095]">
                    Updating...
                  </span>
                ) : null}
              </div>

              <div className="w-[175px]">
                <CareerFilterSelect
                  id="career-sort-select"
                  ariaLabel="Sort open positions"
                  value={sortBy}
                  placeholder="Sort by: Latest"
                  options={sortOptions}
                  icon={ArrowUpDown}
                  onChange={(val) => {
                    setSortBy((val as CareerSortOption) || 'latest');
                    setPage(1);
                  }}
                  prefersReducedMotion={prefersReducedMotion}
                  compact
                />
              </div>
            </div>

            {/* Job Cards / Empty States */}
            <div
              className={cn(
                'mt-3 space-y-2.5 [overflow-anchor:none] transition-opacity duration-200',
                isLoading && 'opacity-70'
              )}
            >
              {jobsData.results.length > 0 ? (
                jobsData.results.map((job) => {
                  const Icon = resolveJobIcon(job.icon);

                  return (
                    <article
                      key={job.id}
                      className="service-item-liquid-glass group relative overflow-hidden rounded-[14px] border border-[#146736]/12 px-4 py-2.5 transition-all duration-200 hover:border-[#146736]/30 dark:border-white/10 dark:hover:border-[#2EB04B]/35 sm:px-4 sm:py-3"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent opacity-80 dark:via-white/25"
                      />

                      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                        {/* Left Icon + Job Info */}
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#146736]/12 bg-[#146736]/[0.07] text-[#146736] dark:border-[#2EB04B]/25 dark:bg-[#146736]/25 dark:text-[#6EE7A8]">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>

                          <div className="min-w-0">
                            <h4 className="truncate text-[14.5px] font-semibold leading-snug text-[#18261E] dark:text-[#F4F1EA]">
                              <Link
                                href={`/ae/career/${encodeURIComponent(job.slug)}`}
                                className="transition-colors hover:text-[#146736] focus:outline-none focus-visible:underline dark:hover:text-[#6EE7A8]"
                              >
                                {job.title}
                              </Link>
                            </h4>

                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[#4E5C54] dark:text-[#A4B3AA]">
                              <span className="inline-flex items-center gap-1">
                                <MapPin
                                  className="h-3 w-3 shrink-0 text-[#146736]/75 dark:text-[#6EE7A8]/80"
                                  aria-hidden="true"
                                />
                                <span>{job.location}</span>
                              </span>

                              <span aria-hidden="true" className="opacity-45">
                                •
                              </span>

                              <span className="inline-flex items-center gap-1">
                                <Briefcase
                                  className="h-3 w-3 shrink-0 text-[#146736]/75 dark:text-[#6EE7A8]/80"
                                  aria-hidden="true"
                                />
                                <span>
                                  {job.employment_type_label ||
                                    job.employment_type}
                                </span>
                              </span>

                              <span aria-hidden="true" className="opacity-45">
                                •
                              </span>

                              <span className="inline-flex items-center gap-1">
                                <BarChart3
                                  className="h-3 w-3 shrink-0 text-[#146736]/75 dark:text-[#6EE7A8]/80"
                                  aria-hidden="true"
                                />
                                <span>{job.department}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right Badges + Compact Single Primary CTA */}
                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
                          <div className="flex items-center gap-1.5">
                            {job.is_new ? (
                              <span className="inline-flex items-center rounded-full border border-[#146736]/20 bg-[#146736]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#146736]/30 dark:text-[#6EE7A8]">
                                New
                              </span>
                            ) : null}
                            {job.is_featured ? (
                              <span className="inline-flex items-center rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/15 px-2 py-0.5 text-[10.5px] font-semibold text-[#8A6924] dark:border-[#C9A45C]/35 dark:bg-[#C9A45C]/20 dark:text-[#E5C98B]">
                                Featured
                              </span>
                            ) : null}
                          </div>

                          <LiquidButton
                            variant="emerald"
                            size="sm"
                            asChild
                            className="h-8 px-3 text-[11.5px] font-semibold"
                          >
                            <Link href={`/ae/career/${encodeURIComponent(job.slug)}`}>
                              <span>View Role &amp; Apply</span>
                              <ArrowRight
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </Link>
                          </LiquidButton>
                        </div>
                      </div>
                    </article>
                  );
                })
              ) : hasActiveFilters ? (
                /* Filtered Empty State */
                <div className="service-item-liquid-glass rounded-[18px] border border-[#146736]/12 px-5 py-7 text-center dark:border-white/10">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#146736]/15 bg-[#146736]/[0.08] text-[#146736] dark:border-[#2EB04B]/25 dark:bg-[#146736]/25 dark:text-[#6EE7A8]">
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h4 className="mt-3 font-serif text-[1.15rem] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    No matching positions found
                  </h4>
                  <p className="mx-auto mt-1 max-w-md text-[13px] leading-relaxed text-[#4E5C54] dark:text-[#A4B3AA]">
                    Try adjusting your search keywords or clearing your active
                    department, location, and job type filters.
                  </p>
                  <div className="mt-4">
                    <LiquidButton
                      type="button"
                      variant="glass"
                      size="sm"
                      onClick={handleResetFilters}
                      className="category-control-liquid-glass h-9 border-[#146736]/20 px-4 text-[12px] font-semibold text-[#146736] dark:border-white/15 dark:text-[#6EE7A8]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset Filters</span>
                    </LiquidButton>
                  </div>
                </div>
              ) : (
                /* Real Zero-Openings CMS State */
                <div className="service-item-liquid-glass rounded-[18px] border border-[#146736]/12 px-5 py-7 text-center dark:border-white/10">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A45C]/30 bg-[#146736]/[0.08] text-[#146736] dark:border-[#C9A45C]/25 dark:bg-[#146736]/25 dark:text-[#6EE7A8]">
                    <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h4 className="mt-3 font-serif text-[1.2rem] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    {emptyTitle}
                  </h4>
                  <p className="mx-auto mt-1.5 max-w-lg text-[13px] leading-relaxed text-[#4E5C54] dark:text-[#A4B3AA]">
                    {emptySubtitle}
                  </p>
                  <div className="mt-4">
                    <LiquidButton
                      variant="emerald"
                      size="sm"
                      asChild
                      className="h-9 px-5 text-[12px] font-semibold"
                    >
                      <Link href="/ae/contact?subject=Future%20Career%20Opportunities">
                        <span>{emptyCtaLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </LiquidButton>
                  </div>
                </div>
              )}
            </div>

            {/* SEO-Friendly Link Pagination Controls */}
            {totalPages > 1 ? (
              <nav
                aria-label="Career opportunities pagination"
                className="mt-4 flex items-center justify-center gap-2 [overflow-anchor:none]"
              >
                <Link
                  href={buildPageHref(Math.max(1, page - 1))}
                  scroll={false}
                  rel="prev"
                  aria-disabled={page <= 1}
                  tabIndex={page <= 1 ? -1 : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page > 1) setPage((p) => Math.max(1, p - 1));
                  }}
                  aria-label="Previous page"
                  className={cn(
                    'service-item-liquid-glass flex h-8 w-8 items-center justify-center rounded-full border border-[#146736]/12 text-[#1D2420] transition-colors dark:border-white/12 dark:text-[#F4F1EA]',
                    page <= 1
                      ? 'pointer-events-none cursor-not-allowed opacity-40'
                      : 'hover:border-[#146736]/35'
                  )}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Link>

                {pageNumbers.map((num) => {
                  const active = num === page;
                  return (
                    <Link
                      key={num}
                      href={buildPageHref(num)}
                      scroll={false}
                      onClick={(e) => {
                        e.preventDefault();
                        setPage(num);
                      }}
                      aria-label={`Page ${num}`}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex h-8 w-8 items-center justify-center rounded-full text-[12.5px] font-semibold transition-all',
                        active
                          ? 'bg-[#146736] text-white shadow-[0_6px_16px_-4px_rgba(20,103,54,0.45)] dark:bg-[#20B765]'
                          : 'service-item-liquid-glass border border-[#146736]/12 text-[#334038] hover:border-[#146736]/35 dark:border-white/12 dark:text-[#D5DFD9]'
                      )}
                    >
                      {num}
                    </Link>
                  );
                })}

                <Link
                  href={buildPageHref(Math.min(totalPages, page + 1))}
                  scroll={false}
                  rel="next"
                  aria-disabled={page >= totalPages}
                  tabIndex={page >= totalPages ? -1 : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (page < totalPages) setPage((p) => Math.min(totalPages, p + 1));
                  }}
                  aria-label="Next page"
                  className={cn(
                    'service-item-liquid-glass flex h-8 w-8 items-center justify-center rounded-full border border-[#146736]/12 text-[#1D2420] transition-colors dark:border-white/12 dark:text-[#F4F1EA]',
                    page >= totalPages
                      ? 'pointer-events-none cursor-not-allowed opacity-40'
                      : 'hover:border-[#146736]/35'
                  )}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
