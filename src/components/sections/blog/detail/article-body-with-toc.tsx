'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { BookOpen } from 'lucide-react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { cn } from '@/lib/utils';
import type { ArticleTocItem } from '@/features/blog/types';
import { ArticleTableOfContents } from './article-table-of-contents';

export interface ArticleBodyWithTocProps {
  tocItems: readonly ArticleTocItem[];
  heading?: string;
  children: ReactNode;
}

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function ArticleBodyWithToc({
  tocItems,
  heading = 'IN THIS GUIDE',
  children,
}: ArticleBodyWithTocProps) {
  const hasToc = tocItems.length > 0;
  const prefersReduced = useReducedMotion();
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [inSection03, setInSection03] = useState(false);

  useEffect(() => {
    if (!hasToc) return;

    let rafId = 0;
    const updateVisibility = () => {
      const target = document.getElementById('article-section-03');
      const section04 = document.getElementById('article-section-04');
      if (!target) {
        setInSection03(false);
        return;
      }
      const rect = target.getBoundingClientRect();
      const s04Top = section04?.getBoundingClientRect().top ?? Infinity;
      const inBody =
        rect.top <= window.innerHeight * 0.6 &&
        rect.bottom >= window.innerHeight * 0.45;
      const beforeConclusion = s04Top > window.innerHeight * 0.72;
      setInSection03(inBody && beforeConclusion);
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateVisibility);
    };

    updateVisibility();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [hasToc]);

  useEffect(() => {
    if (!desktopOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDesktopOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [desktopOpen]);

  const showTrigger = hasToc && !desktopOpen && inSection03;
  const isOpen = hasToc && desktopOpen;

  return (
    <div className="mx-auto w-full max-w-[1220px] px-5 pt-8 sm:px-6 sm:pt-10 lg:px-8">
      <div className="relative">
        {/* Main Reading Column: wide 1040px centered when closed, smoothly glides to 840px left-aligned when open */}
        <div
          className={cn(
            'min-w-0 w-full transition-[margin-left,max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            isOpen
              ? 'max-w-[840px] lg:ml-0'
              : 'mx-auto max-w-[1040px] lg:mr-0 lg:ml-[max(0px,calc((100%-1040px)/2))]'
          )}
        >
          {children}
        </div>

        {/* Right-Column Sticky Track: overlays only the empty right margin when open, never reflowing text */}
        {hasToc && (
          <aside
            aria-hidden={!isOpen}
            className="pointer-events-none hidden lg:absolute lg:inset-y-0 lg:right-0 lg:block lg:w-[260px]"
          >
            <div className="sticky top-28">
              <AnimatePresence>
                {isOpen && (
                  <m.div
                    key="toc-panel"
                    initial={
                      prefersReduced
                        ? false
                        : { opacity: 0, x: 32, scale: 0.96 }
                    }
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: 28, scale: 0.96 }
                    }
                    transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                    className="pointer-events-auto w-[260px]"
                  >
                    <ArticleTableOfContents
                      items={tocItems}
                      heading={heading}
                      variant="inline"
                      onClose={() => setDesktopOpen(false)}
                    />
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </aside>
        )}
      </div>

      {/* Closed Desktop State: Smooth Right-Edge Vertical Trigger Button (only inside Section 03) */}
      <AnimatePresence>
        {showTrigger && (
          <m.button
            key="toc-trigger"
            type="button"
            onClick={() => setDesktopOpen(true)}
            aria-expanded={false}
            aria-controls="desktop-article-toc-panel"
            aria-label={`Open ${heading}`}
            initial={prefersReduced ? false : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 28 }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            className="fixed top-1/2 right-0 z-40 hidden -translate-y-1/2 cursor-pointer flex-col items-center gap-2.5 rounded-l-2xl border border-r-0 border-[#C9A45C]/45 bg-[linear-gradient(148deg,rgba(255,254,250,0.92)_0%,rgba(249,245,233,0.82)_56%,rgba(232,243,236,0.78)_100%)] px-2.5 py-4 text-[#063D30] ring-1 ring-inset ring-white/85 shadow-[-8px_10px_28px_-10px_rgba(6,61,48,0.22),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-sm md:backdrop-blur-xl backdrop-saturate-150 transition-[padding-right,color,box-shadow] duration-200 hover:pr-3.5 hover:text-[#146736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:border-[#C9A45C]/30 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.88)_0%,rgba(11,22,17,0.82)_60%,rgba(7,26,18,0.88)_100%)] dark:text-[#6EE7A8] dark:ring-white/12 dark:shadow-[-8px_12px_28px_-10px_rgba(0,0,0,0.65)] lg:flex"
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] [writing-mode:vertical-rl] rotate-180">
              {heading}
            </span>
          </m.button>
        )}
      </AnimatePresence>
    </div>
  );
}
