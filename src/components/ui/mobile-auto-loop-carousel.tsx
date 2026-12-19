'use client';

import * as React from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileAutoLoopCarouselProps<T> {
  items: readonly T[];
  getItemKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  ariaLabel: string;
  intervalMs?: number;
  slideClassName?: string;
  className?: string;
}

/**
 * Mobile-only infinite-loop carousel with touch swipe, Prev/Next controls,
 * and automatic advancement that pauses on user interaction and offscreen.
 */
export function MobileAutoLoopCarousel<T>({
  items,
  getItemKey,
  renderItem,
  ariaLabel,
  intervalMs = 3600,
  slideClassName = 'flex-[0_0_84%] max-w-[320px] pl-3',
  className,
}: MobileAutoLoopCarouselProps<T>) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const resumeTimerRef = React.useRef<number | null>(null);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [isVisible, setIsVisible] = React.useState(false);
  const [isPaused, setIsPaused] = React.useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  const canLoop = items.length > 1;
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: canLoop,
    align: 'center',
    skipSnaps: false,
  });

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi]);

  const pauseTemporarily = React.useCallback(() => {
    setIsPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
    }, 4500);
  }, []);

  React.useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (!emblaApi || !canLoop || !isVisible || isPaused || prefersReducedMotion) {
      return;
    }
    const id = window.setInterval(() => {
      emblaApi.scrollNext();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [emblaApi, canLoop, isVisible, isPaused, prefersReducedMotion, intervalMs]);

  const handlePrev = () => {
    pauseTemporarily();
    emblaApi?.scrollPrev();
  };

  const handleNext = () => {
    pauseTemporarily();
    emblaApi?.scrollNext();
  };

  const handleDotClick = (index: number) => {
    pauseTemporarily();
    emblaApi?.scrollTo(index);
  };

  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onPointerDown={pauseTemporarily}
      onTouchStart={pauseTemporarily}
      className={cn('w-full', className)}
    >
      <div ref={emblaRef} className="overflow-hidden">
        <div className="-ml-3 flex items-stretch">
          {items.map((item, index) => (
            <div
              key={getItemKey(item, index)}
              className={cn('min-w-0', slideClassName)}
            >
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      </div>

      {canLoop ? (
        <div className="mt-3.5 flex items-center justify-between gap-3 px-1">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={`Previous ${ariaLabel}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-white/80 text-[#063D29] shadow-xs transition active:scale-95 dark:border-[#C9A45C]/30 dark:bg-[#0D1E17]/90 dark:text-[#F4F0E8]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5">
            {items.map((item, idx) => {
              const active = idx === selectedIndex;
              return (
                <button
                  key={getItemKey(item, idx)}
                  type="button"
                  onClick={() => handleDotClick(idx)}
                  aria-label={`Go to item ${idx + 1}`}
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-200',
                    active
                      ? 'w-5 bg-[#063D29] dark:bg-[#C9A45C]'
                      : 'w-1.5 bg-[#063D29]/25 dark:bg-white/25'
                  )}
                />
              );
            })}
            <span className="ml-1.5 text-[11px] font-semibold tabular-nums text-[#55615A] dark:text-[#96A49B]">
              {selectedIndex + 1} / {items.length}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next ${ariaLabel}`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-white/80 text-[#063D29] shadow-xs transition active:scale-95 dark:border-[#C9A45C]/30 dark:bg-[#0D1E17]/90 dark:text-[#F4F0E8]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
