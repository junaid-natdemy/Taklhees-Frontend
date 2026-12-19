'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  FileCheck2,
  LayoutGrid,
  Plane,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type {
  FaqIconKey,
  PublicFaqCategoryDto,
  PublicFaqItemDto,
} from '@/lib/api/faqs';
import { cn } from '@/lib/utils';
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  FAQ_PAGE_SIZE,
  paginateFaqItems,
  type FaqItem,
} from './faq-data';

const LIQUID_GLASS_BEVEL =
  'shadow-[0_0_6px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3px_rgba(0,0,0,0.38),inset_-3px_-3px_0.5px_-3px_rgba(0,0,0,0.34),inset_1px_1px_1px_-0.5px_rgba(0,0,0,0.22),inset_-1px_-1px_1px_-0.5px_rgba(0,0,0,0.22),inset_0_0_6px_6px_rgba(0,0,0,0.04),inset_0_0_2px_2px_rgba(0,0,0,0.02),0_0_12px_rgba(255,255,255,0.22)] dark:shadow-[0_0_8px_rgba(0,0,0,0.06),0_2px_6px_rgba(0,0,0,0.14),inset_3px_3px_0.5px_-3.5px_rgba(255,255,255,0.09),inset_-3px_-3px_0.5px_-3.5px_rgba(255,255,255,0.48),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.32),inset_-1px_-1px_1px_-0.5px_rgba(255,255,255,0.32),inset_0_0_6px_6px_rgba(255,255,255,0.06),inset_0_0_2px_2px_rgba(255,255,255,0.04),0_0_12px_rgba(0,0,0,0.18)]';

const CATEGORY_ICONS: Record<FaqIconKey, LucideIcon> = {
  general: LayoutGrid,
  'company-setup': Building2,
  'pro-services': ShieldCheck,
  visas: Plane,
  documentation: FileCheck2,
};

/** Controlled horizontal stagger for collapsed cards so they read as layered sheets rather than uniform rows. */
const LAYER_STAGGER = [
  'sm:ml-0 sm:mr-3',
  'sm:ml-2.5 sm:mr-0.5',
  'sm:ml-1 sm:mr-2',
  'sm:ml-3 sm:mr-0',
  'sm:ml-1.5 sm:mr-1.5',
  'sm:ml-2 sm:mr-1',
] as const;

interface FaqInteractivePanelProps {
  categories?: PublicFaqCategoryDto[];
  items?: PublicFaqItemDto[];
}

export function FaqInteractivePanel({
  categories: dbCategories,
  items: dbItems,
}: FaqInteractivePanelProps = {}) {
  const resolvedCategories = useMemo(() => {
    if (dbCategories && dbCategories.length > 0) {
      return dbCategories.map((c) => ({
        id: c.id,
        label: c.label,
        iconKey: c.icon_key,
      }));
    }
    return FAQ_CATEGORIES.map((c) => ({
      id: c.id as string,
      label: c.label,
      iconKey: c.id as FaqIconKey,
    }));
  }, [dbCategories]);

  const resolvedItems = useMemo<FaqItem[]>(() => {
    if (dbItems && dbItems.length > 0) {
      return dbItems.map((item) => ({
        id: item.id,
        category: item.category as FaqItem['category'],
        question: item.question,
        answer: item.answer,
      }));
    }
    return [...FAQ_ITEMS];
  }, [dbItems]);

  const baseId = useId();
  const [activeCategory, setActiveCategory] = useState<string>(
    resolvedCategories[0]?.id ?? 'general'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [isBlurring, setIsBlurring] = useState(false);
  const transitionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const firstItemInActive = resolvedItems.find(
    (item) => item.category === activeCategory
  );
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    firstItemInActive?.id ?? resolvedItems[0]?.id ?? null
  );

  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const runBlurTransition = (applyChange: () => void) => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      applyChange();
      return;
    }

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
    }

    setIsBlurring(true);
    transitionTimerRef.current = setTimeout(() => {
      applyChange();
      requestAnimationFrame(() => {
        setIsBlurring(false);
      });
    }, 150);
  };

  const categoryItems = resolvedItems.filter(
    (item) => item.category === activeCategory
  );
  const pagination = paginateFaqItems(categoryItems, currentPage);

  const selectCategory = (category: string) => {
    if (category === activeCategory) return;
    runBlurTransition(() => {
      setActiveCategory(category);
      setCurrentPage(1);
      const firstInCat = resolvedItems.find((item) => item.category === category);
      setSelectedItemId(firstInCat?.id ?? null);
    });
  };

  const handlePageChange = (page: number) => {
    const nextPagination = paginateFaqItems(categoryItems, page);
    if (nextPagination.currentPage === currentPage) return;
    runBlurTransition(() => {
      setCurrentPage(nextPagination.currentPage);
      if (nextPagination.items[0]) {
        setSelectedItemId(nextPagination.items[0].id);
      }
    });
  };

  const handleToggleItem = (item: FaqItem) => {
    setSelectedItemId((prev) => (prev === item.id ? null : item.id));
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const count = resolvedCategories.length;
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = resolvedCategories[nextIndex];
      if (target) {
        selectCategory(target.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  const activeTabId = `${baseId}-tab-${activeCategory}`;
  const activePanelId = `${baseId}-panel-${activeCategory}`;
  const activeCategoryLabel =
    resolvedCategories.find((c) => c.id === activeCategory)?.label ?? 'General';

  const startIndex = (pagination.currentPage - 1) * FAQ_PAGE_SIZE + 1;
  const endIndex = startIndex + pagination.items.length - 1;

  return (
    <div className="w-full">
      {/* ================= HORIZONTAL CATEGORY NAVIGATION ================= */}
      <div
        role="tablist"
        aria-label="FAQ categories"
        className="flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        {resolvedCategories.map((category, index) => {
          const Icon = CATEGORY_ICONS[category.iconKey] ?? LayoutGrid;
          const isActive = activeCategory === category.id;
          const tabId = `${baseId}-tab-${category.id}`;
          const panelId = `${baseId}-panel-${category.id}`;

          return (
            <button
              key={category.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabId}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectCategory(category.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={cn(
                'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087A42] motion-reduce:transition-none dark:focus-visible:ring-[#2EB04B] sm:px-3.5 sm:text-[12px]',
                isActive
                  ? cn(
                      'border-white/35 bg-[linear-gradient(135deg,rgba(11,106,58,0.88)_0%,rgba(5,61,33,0.92)_100%)] text-white backdrop-blur-sm md:backdrop-blur-xl md:backdrop-saturate-150 shadow-[0_10px_24px_-6px_rgba(5,61,33,0.45)] dark:border-[#E5C158]/40 dark:bg-[linear-gradient(135deg,rgba(18,134,75,0.88)_0%,rgba(8,77,42,0.92)_100%)]',
                      LIQUID_GLASS_BEVEL
                    )
                  : cn(
                      'border-white/60 bg-white/50 text-[#282D2A] backdrop-blur-sm md:backdrop-blur-xl md:backdrop-saturate-150 hover:border-[#087A42]/35 hover:bg-white/75 hover:text-[#065E32] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#D5E0D9] dark:hover:border-[#2EB04B]/40 dark:hover:bg-white/[0.11] dark:hover:text-white',
                      LIQUID_GLASS_BEVEL
                    )
              )}
            >
              <Icon
                className={cn(
                  'h-3.5 w-3.5 shrink-0',
                  isActive
                    ? 'text-[#F5DDA0]'
                    : 'text-[#087A42] dark:text-[#2EB04B]'
                )}
                strokeWidth={2}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{category.label}</span>
            </button>
          );
        })}
      </div>

      {/* ================= LAYERED EDITORIAL FAQ STACK (BORDERLESS, FIXED HEIGHT ON DESKTOP) ================= */}
      <div
        id={activePanelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        className="relative mt-4 flex flex-col sm:mt-5 sm:h-[505px]"
      >
        {/* Single Group Context Marker (Replaces Repeated Per-Card Labels) */}
        <div className="mb-2.5 flex items-center justify-between px-1">
          <div className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#C9A45C] dark:bg-[#E5C158]"
            />
            <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#6E592C] dark:text-[#DEC37B]">
              {activeCategoryLabel}
            </span>
          </div>
          <span className="font-mono text-[10.5px] tracking-wider text-[#6A716C] tabular-nums dark:text-[#8FA296]">
            {String(startIndex).padStart(2, '0')}–
            {String(endIndex).padStart(2, '0')} /{' '}
            {String(categoryItems.length).padStart(2, '0')}
          </span>
        </div>

        {/* Layered Glass Panels (Two-Phase Zero-Blink Blur Morph on Category / Page Change) */}
        <div
          className={cn(
            'relative flex flex-col gap-2.5 transition-[filter,opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:gap-0',
            isBlurring
              ? 'scale-[0.992] opacity-40 blur-[7px]'
              : 'scale-100 opacity-100 blur-0'
          )}
        >
          {pagination.items.map((item, index) => {
            const isExpanded = selectedItemId === item.id;
            const globalNumber =
              (pagination.currentPage - 1) * FAQ_PAGE_SIZE + index + 1;
            const formattedNumber = `Q.${String(globalNumber).padStart(2, '0')}`;
            const triggerId = `${baseId}-q-${item.id}`;
            const contentId = `${baseId}-a-${item.id}`;
            const staggerClass = LAYER_STAGGER[index % LAYER_STAGGER.length];

            return (
              <div
                key={item.id}
                className={cn(
                  'relative transition-[margin,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                  index > 0 && 'sm:-mt-2.5',
                  isExpanded
                    ? 'z-30 sm:-mx-2.5 sm:my-2.5'
                    : cn(
                        'z-10 hover:z-20',
                        staggerClass
                      )
                )}
              >
                <div
                  className={cn(
                    'relative overflow-hidden rounded-[18px] border transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                    LIQUID_GLASS_BEVEL,
                    isExpanded
                      ? 'border-white/35 bg-[linear-gradient(142deg,rgba(20,103,54,0.92)_0%,rgba(10,82,43,0.94)_52%,rgba(5,48,25,0.96)_100%)] text-white ring-1 ring-inset ring-white/35 backdrop-blur-sm md:backdrop-blur-xl md:backdrop-saturate-150 shadow-[0_22px_46px_-14px_rgba(12,72,38,0.48),0_8px_20px_-6px_rgba(20,103,54,0.28)] dark:border-[#2EB04B]/45 dark:bg-[linear-gradient(142deg,rgba(14,88,46,0.92)_0%,rgba(7,56,30,0.95)_52%,rgba(4,34,18,0.97)_100%)]'
                      : 'border-white/65 bg-[linear-gradient(155deg,rgba(255,255,255,0.56)_0%,rgba(247,243,234,0.42)_100%)] text-[#16211B] ring-1 ring-inset ring-white/75 backdrop-blur-sm md:backdrop-blur-xl md:backdrop-saturate-150 hover:border-[#C9A45C]/45 hover:bg-[linear-gradient(155deg,rgba(255,255,255,0.72)_0%,rgba(247,243,234,0.58)_100%)] dark:border-white/15 dark:bg-[linear-gradient(155deg,rgba(16,29,22,0.58)_0%,rgba(10,19,14,0.50)_100%)] dark:text-[#EDF2EE] dark:ring-white/12 dark:hover:border-[#2EB04B]/40 dark:hover:bg-[linear-gradient(155deg,rgba(20,38,28,0.72)_0%,rgba(12,24,18,0.65)_100%)]'
                  )}
                >
                  {/* Liquid-Glass Specular Sheen & Rim Reflections */}
                  {isExpanded ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(118deg,rgba(255,255,255,0.16)_0%,transparent_38%,rgba(229,193,88,0.10)_100%)]"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#F5DDA0]/85 to-transparent"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-10 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      />
                    </>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/95 to-transparent dark:via-white/25"
                    />
                  )}

                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={contentId}
                    onClick={() => handleToggleItem(item)}
                    className={cn(
                      'relative z-10 flex w-full cursor-pointer items-center justify-between gap-3 text-left transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E5C158] motion-reduce:transition-none',
                      isExpanded
                        ? 'px-4 pb-3 pt-4 sm:px-6 sm:pb-3.5 sm:pt-4.5'
                        : 'px-4 py-3 sm:px-5 sm:py-3.5'
                    )}
                  >
                    <span className="flex min-w-0 flex-1 items-baseline gap-3">
                      <span
                        className={cn(
                          'shrink-0 font-mono text-[11px] font-semibold tracking-wider tabular-nums transition-colors duration-300 sm:text-[11.5px]',
                          isExpanded
                            ? 'text-[#E8C76A]'
                            : 'text-[#6A716C] dark:text-[#8FA296]'
                        )}
                      >
                        {formattedNumber}
                      </span>

                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-3.5 w-[1px] shrink-0 self-center transition-colors duration-300',
                          isExpanded
                            ? 'bg-white/25'
                            : 'bg-[#C9A45C]/30 dark:bg-white/15'
                        )}
                      />

                      <span
                        className={cn(
                          'min-w-0 flex-1 text-[13.5px] font-semibold leading-snug transition-colors duration-300 sm:text-[14.5px]',
                          isExpanded
                            ? 'text-white'
                            : 'text-[#18221D] dark:text-[#EDF2EE]'
                        )}
                      >
                        {item.question}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={cn(
                        'relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-300',
                        isExpanded
                          ? 'border-white/25 bg-white/10 text-[#F5DDA0]'
                          : 'border-[#C9A45C]/25 bg-white/60 text-[#3B423D] dark:border-white/12 dark:bg-white/[0.06] dark:text-white/80'
                      )}
                    >
                      <span className="h-[1.5px] w-2.5 rounded-full bg-current" />
                      <span
                        className={cn(
                          'absolute h-2.5 w-[1.5px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                          isExpanded ? 'rotate-90 scale-y-0 opacity-0' : 'rotate-0 scale-y-100 opacity-100'
                        )}
                      />
                    </span>
                  </button>

                  {/* Smooth Collapsible Answer Area */}
                  <div
                    id={contentId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={cn(
                      'relative z-10 grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                      isExpanded
                        ? 'grid-rows-[1fr] opacity-100'
                        : 'grid-rows-[0fr] opacity-0'
                    )}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={cn(
                          'px-4 pb-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:px-6 sm:pb-5',
                          isExpanded ? 'translate-y-0' : '-translate-y-1.5'
                        )}
                      >
                        <div className="mb-3 h-[1px] w-full bg-gradient-to-r from-[#E5C158]/45 via-white/20 to-transparent" />
                        <p className="max-w-[60ch] text-[13px] leading-[1.62] text-[#F7F6F1]/90 sm:pl-[50px] sm:text-[13.5px]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ================= DATA-DRIVEN PAGINATION ================= */}
        {pagination.totalPages > 1 && (
          <nav
            aria-label={`${activeCategoryLabel} FAQ pagination`}
            className="mt-4 flex items-center justify-center gap-2.5 pt-1 sm:mt-auto"
          >
            <button
              type="button"
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrevious}
              aria-label="Previous FAQ page"
              className={cn(
                'group/prev inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#C9A45C]/35 bg-white/82 px-3.5 text-[12px] font-semibold text-[#065E32] transition-all duration-200 hover:border-[#087A42]/55 hover:bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:bg-[#101C16]/85 dark:text-[#6EE7A8] dark:hover:border-[#2EB04B]/60',
                LIQUID_GLASS_BEVEL
              )}
            >
              <ArrowLeft
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover/prev:-translate-x-0.5 group-disabled/prev:translate-x-0"
                aria-hidden="true"
              />
              <span>Previous</span>
            </button>

            <span
              aria-live="polite"
              className="inline-flex h-8 min-w-[64px] items-center justify-center rounded-full border border-[#087A42]/20 bg-white/75 px-3 text-center text-[12px] font-semibold tabular-nums text-[#1C1C1C] ring-1 ring-inset ring-white/75 dark:border-[#2EB04B]/25 dark:bg-[#101C16]/75 dark:text-white/90 dark:ring-white/10"
            >
              {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              type="button"
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNext}
              aria-label="Next FAQ page"
              className={cn(
                'group/next inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[#087A42]/40 bg-[linear-gradient(135deg,rgba(255,255,255,0.92)_0%,rgba(232,245,237,0.88)_100%)] px-3.5 text-[12px] font-semibold text-[#065E32] transition-all duration-200 hover:border-[#087A42] hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2EB04B]/45 dark:bg-[linear-gradient(135deg,rgba(16,32,24,0.9)_0%,rgba(11,26,18,0.85)_100%)] dark:text-[#6EE7A8] dark:hover:border-[#2EB04B]',
                LIQUID_GLASS_BEVEL
              )}
            >
              <span>Next</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover/next:translate-x-0.5 group-disabled/next:translate-x-0"
                aria-hidden="true"
              />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
