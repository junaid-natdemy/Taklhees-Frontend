'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';

export interface GalleryPaginationProps {
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

/**
 * Clean liquid-glass pagination controls displaying item range,
 * Previous / Next navigation buttons, and Page X / Y indicator.
 */
export function GalleryPagination({
  currentPage,
  totalPages,
  startIndex,
  endIndex,
  totalItems,
  onPageChange,
}: GalleryPaginationProps) {
  if (totalItems === 0) return null;

  return (
    <div className="relative z-20 mx-auto mt-4 flex w-full max-w-[1320px] flex-col items-center gap-3 px-4 sm:mt-5 sm:grid sm:grid-cols-3 sm:items-center sm:px-6">
      <p className="text-[12.5px] font-medium text-[#555E59] dark:text-[#A4B0A8] sm:justify-self-start">
        Showing{' '}
        <span className="font-semibold text-[#063D29] dark:text-[#F4F0E8]">
          {startIndex}–{endIndex}
        </span>{' '}
        of{' '}
        <span className="font-semibold text-[#063D29] dark:text-[#F4F0E8]">
          {totalItems}
        </span>{' '}
        {totalItems === 1 ? 'photograph' : 'photographs'}
      </p>

      <div className="flex items-center justify-center gap-3 sm:justify-self-center">
        <LiquidButton
          type="button"
          variant="glass"
          size="md"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className="h-10 px-5 text-xs sm:text-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Previous</span>
        </LiquidButton>

        <LiquidButton
          type="button"
          variant="emerald"
          size="md"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className="h-10 px-5 text-xs sm:text-sm"
        >
          <span>Next</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </LiquidButton>
      </div>

      <span className="text-[12px] font-semibold tracking-[0.06em] text-[#063D29] dark:text-[#E5C158] sm:justify-self-end">
        Page {currentPage} / {totalPages}
      </span>
    </div>
  );
}
