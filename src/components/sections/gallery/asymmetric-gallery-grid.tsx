'use client';

import { GalleryImageItem } from '@/components/sections/gallery/gallery-image-item';
import type { GalleryPhotoItem } from '@/features/gallery/data';
import { cn } from '@/lib/utils';

export interface AsymmetricGalleryGridProps {
  photos: readonly GalleryPhotoItem[];
  currentPage: number;
  onSelectPhoto: (photo: GalleryPhotoItem) => void;
}

/**
 * Centered luxury 4:3 exhibition grid displaying up to 10 equal-sized
 * double-matted photographs per page (5x2 on desktop), keeping consistent
 * section height and gracefully scaling & vertically centering single-row
 * categories so there is never an awkward empty gap.
 */
export function AsymmetricGalleryGrid({
  photos,
  currentPage,
  onSelectPhoto,
}: AsymmetricGalleryGridProps) {
  const isSingleRow = photos.length <= 5;

  return (
    <div className="relative z-20 mx-auto w-full max-w-[1320px] px-4 sm:px-6">
      <div
        className={cn(
          'flex min-h-[320px] flex-wrap justify-center gap-3 sm:min-h-[365px] sm:gap-3.5 lg:min-h-[395px] lg:gap-4',
          isSingleRow ? 'content-center' : 'content-start'
        )}
      >
        {photos.map((photo, index) => (
          <div
            key={`${currentPage}-${photo.id}`}
            className={cn(
              isSingleRow
                ? 'w-[calc(50%-6px)] sm:w-[calc(33.333%-10px)] lg:w-[calc(24%-12px)]'
                : 'w-[calc(50%-6px)] sm:w-[calc(33.333%-10px)] lg:w-[calc(20%-13px)]'
            )}
          >
            <GalleryImageItem
              photo={photo}
              spanClassName="w-full"
              onSelect={onSelectPhoto}
              priority={currentPage === 1 && index < 5}
              sizes={
                isSingleRow
                  ? '(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 310px'
                  : '(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 248px'
              }
              index={index}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
