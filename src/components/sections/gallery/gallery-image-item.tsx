'use client';

import Image from 'next/image';
import { Expand } from 'lucide-react';
import { m } from 'motion/react';
import type { GalleryPhotoItem } from '@/features/gallery/data';
import { cn } from '@/lib/utils';

export interface GalleryImageItemProps {
  photo: GalleryPhotoItem;
  spanClassName: string;
  onSelect: (photo: GalleryPhotoItem) => void;
  priority?: boolean;
  sizes?: string;
  index?: number;
}

/**
 * Art-directed exhibition photograph frame with focal-point preservation,
 * subtle emerald/gold hover reveal, and minimal view-image indicator.
 */
export function GalleryImageItem({
  photo,
  spanClassName,
  onSelect,
  priority = false,
  sizes = '(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 28vw',
  index = 0,
}: GalleryImageItemProps) {
  return (
    <m.button
      type="button"
      onClick={() => onSelect(photo)}
      aria-label={`View photograph: ${photo.title}`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.36,
        delay: Math.min(index * 0.025, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        'group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-[18px] border border-[#C99726]/30 bg-[#EAE2D0] p-[3px] text-left shadow-[0_14px_32px_-14px_rgba(6,38,24,0.22),0_2px_8px_rgba(201,151,38,0.1)] ring-1 ring-inset ring-white/50 transition-all duration-300 [contain:layout_style] hover:-translate-y-1 hover:border-[#C99726]/75 hover:shadow-[0_22px_42px_-14px_rgba(6,61,41,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C99726] dark:border-[#C99726]/25 dark:bg-[#0D1812] dark:ring-white/10 dark:hover:border-[#E5C158]/65',
        spanClassName
      )}
    >
      <span className="relative block h-full w-full overflow-hidden rounded-[14px]">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          loading="eager"
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          sizes={sizes}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          style={{ objectPosition: photo.objectPosition ?? '50% 45%' }}
        />

        {/* Restrained Emerald & Champagne-Gold Hover Overlay */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#042416]/80 via-[#063D29]/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        />

        {/* Minimal View-Image Indicator */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-3.5 pb-3 pt-7 opacity-0 transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <span className="text-[11.5px] font-medium leading-snug tracking-[0.02em] text-[#FBF8F1] sm:text-[12px]">
            {photo.title}
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E5C158]/55 bg-[#063D29]/85 text-[#F5DDA0] shadow-sm backdrop-blur-sm">
            <Expand className="h-3.5 w-3.5" />
          </span>
        </span>
      </span>
    </m.button>
  );
}
