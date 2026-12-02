'use client';

import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ArticleTocItem } from '@/features/blog/types';

export interface ArticleTableOfContentsProps {
  items: readonly ArticleTocItem[];
  heading?: string;
  variant?: 'desktop' | 'mobile' | 'inline' | 'responsive';
  targetSectionId?: string;
  onClose?: () => void;
}

function TocLinkList({
  items,
  activeId,
  onSelect,
}: {
  items: readonly ArticleTocItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ol className="relative space-y-1">
      {/* Subtle vertical rail connecting the dots */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 bottom-3 left-[13px] w-px bg-[#C9A45C]/35 dark:bg-[#C9A45C]/25"
      />

      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <li key={item.id} className="relative">
            <a
              href={`#${item.id}`}
              onClick={() => onSelect(item.id)}
              aria-current={isActive ? 'location' : undefined}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13.5px] leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]',
                isActive
                  ? 'bg-[#E3EFE6] font-semibold text-[#063D30] dark:bg-[#0F2A1D] dark:text-[#6EE7A8]'
                  : 'text-[#3F4541] hover:bg-[#F1EDE3] hover:text-[#063D30] dark:text-white/75 dark:hover:bg-white/5 dark:hover:text-white'
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 h-2 w-2 shrink-0 rounded-full border transition-colors',
                  isActive
                    ? 'border-[#063D30] bg-[#063D30] dark:border-[#6EE7A8] dark:bg-[#6EE7A8]'
                    : 'border-[#C9A45C]/70 bg-[#FCFBF7] group-hover:border-[#063D30] dark:border-[#C9A45C]/50 dark:bg-[#0C120F] dark:group-hover:border-[#6EE7A8]'
                )}
              />
              <span>{item.label}</span>
            </a>

            {item.children && item.children.length > 0 && (
              <ul className="mt-0.5 space-y-0.5 pl-7">
                {item.children.map((child) => {
                  const isChildActive = activeId === child.id;
                  return (
                    <li key={child.id}>
                      <a
                        href={`#${child.id}`}
                        onClick={() => onSelect(child.id)}
                        aria-current={isChildActive ? 'location' : undefined}
                        className={cn(
                          'block rounded-md px-2.5 py-1.5 text-[12.5px] leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]',
                          isChildActive
                            ? 'bg-[#E3EFE6] font-semibold text-[#063D30] dark:bg-[#0F2A1D] dark:text-[#6EE7A8]'
                            : 'text-[#525954] hover:text-[#063D30] dark:text-white/65 dark:hover:text-white'
                        )}
                      >
                        {child.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function ArticleTableOfContents({
  items,
  heading = 'IN THIS GUIDE',
  variant = 'responsive',
  targetSectionId = 'article-section-03',
  onClose,
}: ArticleTableOfContentsProps) {
  const flatIds = useMemo(() => {
    const ids: string[] = [];
    for (const item of items) {
      ids.push(item.id);
      if (item.children) {
        for (const child of item.children) {
          ids.push(child.id);
        }
      }
    }
    return ids;
  }, [items]);

  const [activeId, setActiveId] = useState<string>(flatIds[0] ?? '');
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [inTargetSection, setInTargetSection] = useState(false);

  useEffect(() => {
    if (variant === 'mobile') return;

    let rafId = 0;
    const updateVisibility = () => {
      const target = document.getElementById(targetSectionId);
      if (!target) {
        setInTargetSection(true);
        return;
      }
      const rect = target.getBoundingClientRect();
      const visible = rect.top <= window.innerHeight * 0.6 && rect.bottom >= 180;
      setInTargetSection(visible);
      if (!visible) {
        setDesktopOpen(false);
      }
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
  }, [targetSectionId, variant]);

  useEffect(() => {
    if (flatIds.length === 0) return;

    const elements = flatIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-110px 0px -55% 0px',
        threshold: [0, 0.25, 1],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [flatIds]);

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

  if (items.length === 0) {
    return null;
  }

  const showDesktop = variant === 'desktop' || variant === 'responsive';
  const showInline = variant === 'inline';
  const showMobile = variant === 'mobile' || variant === 'responsive';

  return (
    <nav aria-label="Table of contents">
      {/* Inline Sticky Liquid Glass Panel (for two-column desktop layout) */}
      {showInline && (
        <div
          id="desktop-article-toc-panel"
          className="relative overflow-hidden rounded-2xl border border-[#C9A45C]/35 bg-[linear-gradient(148deg,rgba(255,254,250,0.88)_0%,rgba(249,245,233,0.76)_56%,rgba(232,243,236,0.70)_100%)] p-5 ring-1 ring-inset ring-white/85 shadow-[0_14px_32px_-14px_rgba(12,38,24,0.14),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-150 dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.84)_0%,rgba(11,22,17,0.76)_60%,rgba(7,26,18,0.84)_100%)] dark:ring-white/10 dark:shadow-[0_18px_36px_-14px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.12)]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[radial-gradient(110%_70%_at_50%_0%,rgba(255,255,255,0.75)_0%,transparent_75%)] dark:bg-[radial-gradient(110%_70%_at_50%_0%,rgba(255,255,255,0.12)_0%,transparent_75%)]"
          />
          <div className="relative flex items-center justify-between gap-2 border-b border-[#C9A45C]/30 pb-3.5 dark:border-[#C9A45C]/20">
            <div className="flex items-center gap-2.5">
              <BookOpen
                className="h-4 w-4 shrink-0 text-[#063D30] dark:text-[#6EE7A8]"
                aria-hidden="true"
              />
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#063D30] dark:text-[#F5F5F2]">
                {heading}
              </h2>
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close table of contents"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#C9A45C]/35 bg-white/75 text-[#3F4541] transition-colors hover:border-[#063D30] hover:text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:border-white/15 dark:bg-white/5 dark:text-white/75 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative mt-3.5">
            <TocLinkList
              items={items}
              activeId={activeId}
              onSelect={setActiveId}
            />
          </div>
        </div>
      )}

      {/* Desktop: Vertical Right-Edge Trigger Button (only visible inside Section 03 when closed) */}
      {showDesktop && inTargetSection && !desktopOpen && (
        <button
          type="button"
          onClick={() => setDesktopOpen(true)}
          aria-expanded={false}
          aria-controls="desktop-article-toc-drawer"
          aria-label={`Open ${heading}`}
          className="fixed top-1/2 right-0 z-40 hidden -translate-y-1/2 cursor-pointer flex-col items-center gap-2.5 rounded-l-2xl border border-r-0 border-[#C9A45C]/45 bg-[linear-gradient(148deg,rgba(255,254,250,0.92)_0%,rgba(249,245,233,0.82)_56%,rgba(232,243,236,0.78)_100%)] px-2.5 py-4 text-[#063D30] ring-1 ring-inset ring-white/85 shadow-[-8px_10px_28px_-10px_rgba(6,61,48,0.22),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-150 transition-all duration-200 hover:pr-3.5 hover:text-[#146736] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:border-[#C9A45C]/30 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.88)_0%,rgba(11,22,17,0.82)_60%,rgba(7,26,18,0.88)_100%)] dark:text-[#6EE7A8] dark:ring-white/12 dark:shadow-[-8px_12px_28px_-10px_rgba(0,0,0,0.65)] lg:flex"
        >
          <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] [writing-mode:vertical-rl] rotate-180">
            {heading}
          </span>
        </button>
      )}

      {/* Desktop: Floating Liquid Glass TOC Drawer (when open inside Section 03) */}
      {showDesktop && inTargetSection && desktopOpen && (
        <div
          id="desktop-article-toc-drawer"
          className="fixed top-1/2 right-5 z-40 hidden max-h-[calc(100vh-140px)] w-[272px] -translate-y-1/2 overflow-y-auto rounded-2xl border border-[#C9A45C]/40 bg-[linear-gradient(148deg,rgba(255,254,250,0.94)_0%,rgba(249,245,233,0.86)_56%,rgba(232,243,236,0.82)_100%)] p-5 ring-1 ring-inset ring-white/90 shadow-[0_20px_48px_-14px_rgba(6,61,48,0.24),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-2xl backdrop-saturate-150 dark:border-[#C9A45C]/30 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.92)_0%,rgba(11,22,17,0.86)_60%,rgba(7,26,18,0.92)_100%)] dark:ring-white/12 dark:shadow-[0_24px_52px_-14px_rgba(0,0,0,0.75)] lg:block"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[radial-gradient(110%_70%_at_50%_0%,rgba(255,255,255,0.78)_0%,transparent_75%)] dark:bg-[radial-gradient(110%_70%_at_50%_0%,rgba(255,255,255,0.14)_0%,transparent_75%)]"
          />
          <div className="relative flex items-center justify-between gap-2 border-b border-[#C9A45C]/30 pb-3.5 dark:border-[#C9A45C]/20">
            <div className="flex items-center gap-2.5">
              <BookOpen
                className="h-4 w-4 shrink-0 text-[#063D30] dark:text-[#6EE7A8]"
                aria-hidden="true"
              />
              <h2 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#063D30] dark:text-[#F5F5F2]">
                {heading}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setDesktopOpen(false)}
              aria-label="Close table of contents"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#C9A45C]/35 bg-white/75 text-[#3F4541] transition-colors hover:border-[#063D30] hover:text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:border-white/15 dark:bg-white/5 dark:text-white/75 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative mt-3.5">
            <TocLinkList
              items={items}
              activeId={activeId}
              onSelect={setActiveId}
            />
          </div>
        </div>
      )}

      {/* Mobile & Tablet Compact Liquid Glass Collapsible TOC */}
      {showMobile && (
        <details className="group rounded-xl border border-[#C9A45C]/35 bg-[linear-gradient(148deg,rgba(255,254,250,0.88)_0%,rgba(249,245,233,0.76)_56%,rgba(232,243,236,0.70)_100%)] ring-1 ring-inset ring-white/85 shadow-[0_10px_24px_-12px_rgba(12,38,24,0.12)] backdrop-blur-xl backdrop-saturate-150 dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.84)_0%,rgba(11,22,17,0.76)_60%,rgba(7,26,18,0.84)_100%)] dark:ring-white/10 lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#063D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:text-[#F5F5F2]">
            <span className="inline-flex items-center gap-2.5">
              <BookOpen
                className="h-4 w-4 text-[#063D30] dark:text-[#6EE7A8]"
                aria-hidden="true"
              />
              <span>{heading}</span>
            </span>
            <ChevronDown
              className="h-4 w-4 text-[#9A7835] transition-transform duration-200 group-open:rotate-180 dark:text-[#C9A45C]"
              aria-hidden="true"
            />
          </summary>
          <div className="border-t border-[#C9A45C]/25 px-3 py-3 dark:border-[#C9A45C]/20">
            <TocLinkList
              items={items}
              activeId={activeId}
              onSelect={setActiveId}
            />
          </div>
        </details>
      )}
    </nav>
  );
}
