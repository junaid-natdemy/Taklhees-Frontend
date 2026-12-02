'use client';

import type { GalleryCategoryMeta } from '@/features/gallery/data';

export interface GallerySectionHeadingProps {
  categoryMeta: GalleryCategoryMeta;
  totalCount: number;
}

/**
 * Compact editorial header above the asymmetrical exhibition grid displaying
 * the active category title, description, and total photograph count.
 */
export function GallerySectionHeading({
  categoryMeta,
  totalCount,
}: GallerySectionHeadingProps) {
  return (
    <div className="mx-auto mb-3 flex w-full max-w-[1320px] flex-wrap items-end justify-between gap-2 border-b border-[#C99726]/20 px-4 pb-2.5 sm:mb-3.5 sm:px-6">
      <div>
        <span className="text-[10.5px] font-bold uppercase tracking-[0.24em] text-[#9A7422] dark:text-[#E5C158]">
          {categoryMeta.title}
        </span>
        <p className="mt-1 max-w-2xl text-[13.5px] font-normal leading-relaxed text-[#454846] dark:text-[#B9C2BC] sm:text-[14.5px]">
          {categoryMeta.description}
        </p>
      </div>

      <span className="inline-flex items-center rounded-full border border-[#C99726]/30 bg-white/65 px-3.5 py-1 text-[11.5px] font-semibold tracking-[0.06em] text-[#063D29] backdrop-blur-sm dark:border-[#E5C158]/25 dark:bg-[#0E1914]/75 dark:text-[#E5C158]">
        {totalCount} {totalCount === 1 ? 'Photo' : 'Photos'}
      </span>
    </div>
  );
}
