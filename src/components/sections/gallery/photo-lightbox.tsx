'use client';

import { useEffect, useRef, type TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhotoItem } from '@/features/gallery/data';

export interface PhotoLightboxProps {
  photos: readonly GalleryPhotoItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

/**
 * Fullscreen luxury photograph lightbox preserving original photo colors and
 * supporting keyboard navigation, Escape to close, and mobile touch swipe.
 */
export function PhotoLightbox({
  photos,
  activeIndex,
  onChangeIndex,
  onClose,
}: PhotoLightboxProps) {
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

  if (!isOpen || activePhoto === null || activeIndex === null || typeof document === 'undefined') {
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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photograph ${activeIndex + 1} of ${photos.length}: ${activePhoto.title}`}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#040A07]/92 p-4 backdrop-blur-md sm:p-8"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar: Counter & Close */}
      <div
        className="mb-4 flex w-full max-w-5xl items-center justify-between text-[#FBF8F1]"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="rounded-full border border-[#C99726]/35 bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-[0.12em]">
          {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(photos.length).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph lightbox"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#FBF8F1] transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C158]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Unfiltered Photograph Stage */}
      <div
        className="relative flex w-full max-w-5xl flex-1 items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => hasPrev && onChangeIndex(activeIndex - 1)}
          disabled={!hasPrev}
          aria-label="Previous photograph"
          className="absolute left-1 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70 disabled:pointer-events-none disabled:opacity-30 sm:left-3"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="relative h-[64vh] w-full overflow-hidden rounded-xl border border-[#C99726]/25 bg-black/40 shadow-2xl sm:h-[72vh]">
          <Image
            src={activePhoto.src}
            alt={activePhoto.alt}
            fill
            priority
            sizes="(max-width: 1280px) 94vw, 1024px"
            className="object-contain"
          />
        </div>

        <button
          type="button"
          onClick={() => hasNext && onChangeIndex(activeIndex + 1)}
          disabled={!hasNext}
          aria-label="Next photograph"
          className="absolute right-1 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/70 disabled:pointer-events-none disabled:opacity-30 sm:right-3"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Real Caption / Title */}
      {activePhoto.title && (
        <p
          className="mt-4 max-w-2xl text-center font-serif text-base font-medium text-[#F4F0E8] sm:text-lg"
          onClick={(e) => e.stopPropagation()}
        >
          {activePhoto.title}
        </p>
      )}
    </div>,
    document.body
  );
}
