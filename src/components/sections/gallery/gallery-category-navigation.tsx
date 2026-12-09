'use client';

import {
  CalendarDays,
  Handshake,
  Images,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  ALL_GALLERY_CATEGORY,
  type GalleryCategoryId,
  type GalleryCategoryMeta,
} from '@/features/gallery/data';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  all: Images,
  team: Users,
  events: CalendarDays,
  achievements: Trophy,
  clients: Handshake,
};

export interface GalleryCategoryNavigationProps {
  categories?: readonly GalleryCategoryMeta[];
  activeCategory: GalleryCategoryId;
  onSelectCategory: (category: GalleryCategoryId) => void;
}

/**
 * Liquid-glass category filter bar with subtle emerald active glow,
 * champagne-gold detailing, matching icons, and horizontal scroll on mobile.
 */
export function GalleryCategoryNavigation({
  categories = [ALL_GALLERY_CATEGORY],
  activeCategory,
  onSelectCategory,
}: GalleryCategoryNavigationProps) {
  return (
    <nav
      aria-label="Gallery Categories"
      className="relative z-20 mx-auto w-full max-w-[1320px] px-4 pb-3 sm:px-6 lg:pb-4"
    >
      <div
        role="tablist"
        aria-label="Filter gallery by category"
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-2 scrollbar-none sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0"
      >
        {categories.map((category) => {
          const Icon = CATEGORY_ICONS[category.id] ?? Images;
          const isActive = activeCategory === category.id;

          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category.id)}
              className={cn(
                'group relative inline-flex shrink-0 snap-start items-center gap-2.5 rounded-full px-4 py-2.5 text-[13px] font-semibold tracking-[0.01em] backdrop-blur-md transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99726] sm:px-5',
                isActive
                  ? 'bg-[#063D29] text-[#FBF8F1] shadow-[0_8px_22px_-6px_rgba(6,61,41,0.48),0_0_16px_rgba(20,103,54,0.22)] ring-1 ring-[#C99726]/70 dark:bg-[#0B5A3A] dark:text-[#F4F0E8] dark:ring-[#E5C158]/65'
                  : 'bg-white/75 text-[#223229] shadow-[0_4px_14px_rgba(16,28,20,0.06)] ring-1 ring-[#C99726]/25 hover:-translate-y-0.5 hover:bg-white/95 hover:ring-[#C99726]/55 dark:bg-[#0E1914]/80 dark:text-[#DCE3DD] dark:ring-[#C99726]/25 dark:hover:bg-[#14241C]'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 transition-colors',
                  isActive
                    ? 'text-[#E5C158]'
                    : 'text-[#146736] group-hover:text-[#C99726] dark:text-[#E5C158]'
                )}
                strokeWidth={1.85}
              />
              <span>{category.title}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
