'use client';

import { useCallback, useRef } from 'react';
import { BlogArchiveClient } from '@/components/sections/blog/blog-archive-client';
import { BlogEditorialHero } from '@/components/sections/blog/blog-editorial-hero';
import type { BlogArticle } from '@/features/blog/types';
import type { PublicPageSectionPayload } from '@/lib/api/pages';

function JournalSectionWave({ position }: { position: 'top' | 'bottom' }) {
  const isTop = position === 'top';

  if (isTop) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 -mt-[2px] w-full overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          fill="none"
          className="block h-[28px] w-full sm:h-[38px]"
        >
          <defs>
            <linearGradient id="journal-wave-top-ribbon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#052B23" />
              <stop offset="45%" stopColor="#073D30" />
              <stop offset="78%" stopColor="#146736" />
              <stop offset="100%" stopColor="#8A1A20" />
            </linearGradient>
            <linearGradient id="journal-wave-top-rim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2EB04B" stopOpacity="0.55" />
              <stop offset="42%" stopColor="#F5DDA0" stopOpacity="0.92" />
              <stop offset="76%" stopColor="#E5C158" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#E0313A" stopOpacity="0.78" />
            </linearGradient>
          </defs>
          {/* Seamless continuation of BlogHeroBottomWave's front ribbon */}
          <rect x="0" y="0" width="1440" height="48" fill="url(#journal-wave-top-ribbon)" />
          {/* Lower cutout matching Business Journal surface (#F7F5F0 light / #080909 dark) */}
          <path
            d="M0 20 C 340 42, 720 6, 1120 30 C 1290 40, 1385 26, 1440 18 L1440 48 L0 48 Z"
            className="fill-[#F7F5F0] dark:fill-[#080909]"
          />
          {/* Gold-Emerald-Crimson hairline along the merged lower contour */}
          <path
            d="M0 20 C 340 42, 720 6, 1120 30 C 1290 40, 1385 26, 1440 18"
            stroke="url(#journal-wave-top-rim)"
            strokeWidth="1.4"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-10 -mb-[2px] w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 44"
        preserveAspectRatio="none"
        fill="none"
        className="block h-[26px] w-full sm:h-[34px]"
      >
        <defs>
          <linearGradient id="journal-wave-back-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#146736" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#C5A36A" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#C2242B" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="journal-wave-front-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#052B23" />
            <stop offset="46%" stopColor="#073D30" />
            <stop offset="78%" stopColor="#146736" />
            <stop offset="100%" stopColor="#8A1A20" />
          </linearGradient>
          <linearGradient id="journal-wave-rim-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2EB04B" stopOpacity="0.5" />
            <stop offset="44%" stopColor="#F5DDA0" stopOpacity="0.9" />
            <stop offset="76%" stopColor="#E5C158" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#E0313A" stopOpacity="0.75" />
          </linearGradient>
        </defs>
        <path
          d="M0 16 C 320 2, 700 32, 1100 10 C 1280 2, 1380 12, 1440 18 L1440 44 L0 44 Z"
          fill="url(#journal-wave-back-bottom)"
        />
        <path
          d="M0 24 C 360 10, 740 36, 1140 18 C 1300 10, 1390 20, 1440 26 L1440 44 L0 44 Z"
          fill="url(#journal-wave-front-bottom)"
        />
        <path
          d="M0 24 C 360 10, 740 36, 1140 18 C 1300 10, 1390 20, 1440 26"
          stroke="url(#journal-wave-rim-bottom)"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}

export function BlogPageClient({
  articles,
  initialPage = 1,
  heroSection,
  featuredSection,
  archiveSection,
}: {
  articles: readonly BlogArticle[];
  initialPage?: number;
  heroSection?: PublicPageSectionPayload;
  featuredSection?: PublicPageSectionPayload;
  archiveSection?: PublicPageSectionPayload;
}) {
  const archiveRef = useRef<HTMLDivElement>(null);

  const scrollToArchive = useCallback(() => {
    archiveRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <>
      <BlogEditorialHero
        articles={articles}
        onBrowseAll={scrollToArchive}
        cmsSection={heroSection}
        featuredSection={featuredSection}
      />

      <div
        id="blog-archive"
        ref={archiveRef}
        className="relative scroll-mt-24 bg-[#F7F5F0] transition-colors duration-300 dark:bg-[#080909]"
      >
        <JournalSectionWave position="top" />

        <div className="mx-auto max-w-[1160px] px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <BlogArchiveClient
            articles={articles}
            initialPage={initialPage}
            cmsSection={archiveSection}
          />
        </div>

        <JournalSectionWave position="bottom" />
      </div>
    </>
  );
}
