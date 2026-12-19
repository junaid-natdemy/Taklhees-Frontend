'use client';

import { useEffect, useRef, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhotoItem } from '@/features/gallery/data';
import { cn } from '@/lib/utils';

export interface GalleryLightboxProps {
  photos: readonly GalleryPhotoItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

/**
 * Fullscreen luxury exhibition lightbox preserving original photograph colors,
 * tight edge-hugging framing (no sidebars), high-contrast controls, keyboard
 * navigation, Escape to close, touch swipe, and quick thumbnail dock.
 */
export function GalleryLightbox({
  photos,
  activeIndex,
  onChangeIndex,
  onClose,
}: GalleryLightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;
  const activePhoto = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && activeIndex < photos.length - 1) {
        onChangeIndex(activeIndex + 1);
      } else if (event.key === 'ArrowLeft' && activeIndex > 0) {
        onChangeIndex(activeIndex - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, activeIndex, photos.length, onChangeIndex, onClose]);

  if (
    !isOpen ||
    activePhoto === null ||
    activeIndex === null ||
    typeof document === 'undefined'
  ) {
    return null;
  }

  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < photos.length - 1;

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0 && hasNext) onChangeIndex(activeIndex + 1);
    if (delta > 0 && hasPrev) onChangeIndex(activeIndex - 1);
  };

  // Show up to 9 nearby thumbnails in the bottom dock
  const dockStart = Math.max(0, Math.min(photos.length - 9, activeIndex - 4));
  const dockSlice = photos.slice(dockStart, dockStart + 9);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photograph ${activeIndex + 1} of ${photos.length}: ${activePhoto.title}`}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#F7F5F0]/90 p-4 backdrop-blur-sm dark:bg-[#060D0A]/92 sm:p-6 md:bg-[#F7F5F0]/55 md:backdrop-blur-2xl md:dark:bg-[#060D0A]/60"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar: High-Contrast Counter, Title & Close */}
      <div
        className="flex w-full max-w-6xl items-center justify-between gap-3 text-[#FBF8F1]"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="rounded-full border border-[#E5C158]/45 bg-[#08150F]/85 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-[#FBF8F1] shadow-md">
          {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(photos.length).padStart(2, '0')}
        </span>

        {activePhoto.title && (
          <p className="hidden rounded-full border border-white/15 bg-[#08150F]/80 px-5 py-1.5 font-serif text-sm font-medium text-[#FBF8F1] shadow-md sm:block sm:text-base">
            {activePhoto.title}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph lightbox"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#08150F]/85 text-[#FBF8F1] shadow-md transition hover:border-[#E5C158] hover:bg-[#0D2419] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Unfiltered Photograph (Tight Framing — Zero Sidebars) */}
      <div
        className="relative my-3 flex w-full max-w-6xl flex-1 items-center justify-center px-12 sm:px-16"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => hasPrev && onChangeIndex(activeIndex - 1)}
          disabled={!hasPrev}
          aria-label="Previous photograph"
          className="absolute left-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#08150F]/85 text-white shadow-lg backdrop-blur-sm transition hover:border-[#E5C158] hover:bg-[#0D2419] disabled:pointer-events-none disabled:opacity-30 sm:left-2"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <Image
          src={activePhoto.src}
          alt={activePhoto.alt}
          width={1600}
          height={1067}
          priority
          decoding="async"
          sizes="(max-width: 1280px) 88vw, 1080px"
          className="h-auto max-h-[68vh] w-auto max-w-full rounded-xl border border-[#C99726]/35 object-contain shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        />

        <button
          type="button"
          onClick={() => hasNext && onChangeIndex(activeIndex + 1)}
          disabled={!hasNext}
          aria-label="Next photograph"
          className="absolute right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#08150F]/85 text-white shadow-lg backdrop-blur-sm transition hover:border-[#E5C158] hover:bg-[#0D2419] disabled:pointer-events-none disabled:opacity-30 sm:right-2"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Bottom Thumbnail Dock */}
      <div
        className="flex items-center gap-1.5 rounded-2xl border border-[#C99726]/35 bg-[#08150F]/90 px-3 py-2 shadow-xl backdrop-blur-sm md:backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {dockSlice.map((thumb, offset) => {
          const globalIdx = dockStart + offset;
          const isCurrent = globalIdx === activeIndex;
          return (
            <button
              key={thumb.id}
              type="button"
              onClick={() => onChangeIndex(globalIdx)}
              aria-label={`Jump to photograph ${globalIdx + 1}`}
              className={cn(
                'relative h-10 w-12 overflow-hidden rounded-lg transition-all duration-200 sm:h-11 sm:w-14',
                isCurrent
                  ? 'scale-105 ring-2 ring-[#E5C158]'
                  : 'opacity-60 hover:opacity-100'
              )}
            >
              <Image
                src={thumb.src}
                alt=""
                fill
                loading="eager"
                decoding="async"
                sizes="60px"
                className="object-cover"
                style={{ objectPosition: thumb.objectPosition ?? '50% 45%' }}
              />
            </button>
          );
        })}
      </div>
    </div>,
    document.body
  );
}
