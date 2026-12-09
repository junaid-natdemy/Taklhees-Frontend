'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { AsymmetricGalleryGrid } from '@/components/sections/gallery/asymmetric-gallery-grid';
import { GalleryCategoryNavigation } from '@/components/sections/gallery/gallery-category-navigation';
import { GalleryLightbox } from '@/components/sections/gallery/gallery-lightbox';
import { GalleryPagination } from '@/components/sections/gallery/gallery-pagination';
import { GallerySectionHeading } from '@/components/sections/gallery/gallery-section-heading';
import { renderHeadingWithLastAccent } from '@/components/ui/heading-accent';
import { ThemeImage } from '@/components/ui/theme-image';
import { useWarmImages } from '@/hooks/use-warm-images';
import {
  ALL_GALLERY_CATEGORY,
  GALLERY_PAGE_SIZE,
  paginateGallery,
  type GalleryCategoryId,
  type GalleryCategoryMeta,
  type GalleryPhotoItem,
} from '@/features/gallery/data';

function ExhibitionBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_20%,rgba(255,253,248,0.92)_0%,rgba(247,245,240,0.96)_60%,rgba(240,234,221,0.9)_100%)] dark:bg-[radial-gradient(ellipse_80%_55%_at_50%_18%,rgba(11,38,26,0.42)_0%,rgba(8,9,9,0.96)_62%,#060807_100%)]" />

      {/* Subtle Dubai Skyline Horizon */}
      <div
        className="absolute left-0 top-6 h-[220px] w-[420px] opacity-[0.18] dark:opacity-[0.18] sm:h-[260px] sm:w-[540px]"
        style={{
          maskImage:
            'radial-gradient(ellipse 88% 82% at 22% 48%, black 30%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 88% 82% at 22% 48%, black 30%, transparent 80%)',
        }}
      >
        <ThemeImage
          lightSrc="/images/about/dubai-skyline-about-light.webp"
          darkSrc="/images/testimonials/dubai-skyline-dark.webp"
          alt=""
          fill
          unoptimized
          sizes="(max-width: 640px) 420px, 540px"
          className="object-cover object-left-bottom"
        />
      </div>

      {/* Restrained Champagne-Gold Curves */}
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-55 dark:opacity-35"
      >
        <defs>
          <linearGradient id="exhibition-arch-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C99726" stopOpacity="0.1" />
            <stop offset="48%" stopColor="#C99726" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#146736" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <path
          d="M -60 150 C 180 260, 420 210, 680 120"
          stroke="url(#exhibition-arch-gold)"
          strokeWidth="1.2"
        />
        <path
          d="M 860 160 C 1100 240, 1290 210, 1500 95"
          stroke="url(#exhibition-arch-gold)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

function ExhibitionTopWave() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative z-20 -mt-[2px] w-full overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 58"
        preserveAspectRatio="none"
        fill="none"
        className="block h-[34px] w-full sm:h-[44px] lg:h-[52px]"
      >
        <defs>
          <linearGradient id="exhibition-top-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#04301E" />
            <stop offset="48%" stopColor="#085A38" />
            <stop offset="100%" stopColor="#032617" />
          </linearGradient>
          <linearGradient id="exhibition-top-gold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.2" />
            <stop offset="38%" stopColor="#F5DDA0" stopOpacity="0.85" />
            <stop offset="72%" stopColor="#C9A45C" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <path
          d="M0 0 L1440 0 L1440 28 C 1180 54, 820 12, 460 40 C 230 56, 90 36, 0 22 Z"
          className="fill-[#146736]/14 dark:fill-[#18A86A]/14"
        />
        <path
          d="M0 0 L1440 0 L1440 16 C 1190 42, 830 4, 460 30 C 230 46, 90 24, 0 14 Z"
          fill="url(#exhibition-top-emerald)"
        />
        <path
          d="M0 14 C 90 24, 230 46, 460 30 C 830 4, 1190 42, 1440 16"
          stroke="url(#exhibition-top-gold)"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}

import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';

/**
 * Section 2 of /ae/gallery (below GalleryHero):
 * Centered double-matted 4:3 exhibition with 5 liquid-glass categories,
 * 10-photo pages, independent pagination, and frosted-blur lightbox.
 */
export function GalleryExhibitionSection({
  cmsSection,
  categories = [ALL_GALLERY_CATEGORY],
  items = [],
}: {
  cmsSection?: PublicPageSectionPayload;
  categories?: readonly GalleryCategoryMeta[];
  items?: readonly GalleryPhotoItem[];
} = {}) {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] =
    useState<GalleryCategoryId>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categoryMeta = useMemo(
    () =>
      categories.find((item) => item.id === activeCategory) ??
      categories[0] ??
      ALL_GALLERY_CATEGORY,
    [categories, activeCategory]
  );

  const categoryPhotos = useMemo(
    () =>
      activeCategory === 'all'
        ? items
        : items.filter((item) => item.category === activeCategory),
    [items, activeCategory]
  );

  const pagination = useMemo(
    () => paginateGallery(categoryPhotos, currentPage, GALLERY_PAGE_SIZE),
    [categoryPhotos, currentPage]
  );

  const handleSelectCategory = useCallback((category: GalleryCategoryId) => {
    setActiveCategory(category);
    setCurrentPage(1);
    setLightboxIndex(null);
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    setLightboxIndex(null);
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectPhoto = useCallback(
    (photo: GalleryPhotoItem) => {
      const idx = categoryPhotos.findIndex((item) => item.id === photo.id);
      if (idx >= 0) {
        setLightboxIndex(idx);
      }
    },
    [categoryPhotos]
  );

  // Pre-decode next exhibition page thumbnails and adjacent lightbox frames at device DPR
  const warmExhibitionTargets = useMemo(() => {
    const targets: { src: string; sizes: string }[] = [];

    if (pagination.totalPages > 1) {
      const nextPage =
        pagination.currentPage < pagination.totalPages
          ? pagination.currentPage + 1
          : 1;
      const nextPagination = paginateGallery(
        categoryPhotos,
        nextPage,
        GALLERY_PAGE_SIZE
      );
      for (const item of nextPagination.pageItems) {
        targets.push({
          src: item.src,
          sizes: '(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 28vw',
        });
      }
    }

    if (lightboxIndex !== null && categoryPhotos.length > 1) {
      const adjacentIndices = [lightboxIndex - 1, lightboxIndex + 1];
      for (const idx of adjacentIndices) {
        const photo = categoryPhotos[idx];
        if (photo) {
          targets.push({
            src: photo.src,
            sizes: '(max-width: 1280px) 88vw, 1080px',
          });
        }
      }
    }

    return targets;
  }, [categoryPhotos, pagination.currentPage, pagination.totalPages, lightboxIndex]);

  useWarmImages(warmExhibitionTargets, 220);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="gallery-exhibition-heading"
      className="relative w-full overflow-x-clip bg-[#F7F5F0] pb-6 pt-0 transition-colors duration-300 [contain:layout_style] dark:bg-[#080909] sm:pb-8"
    >
      <ExhibitionTopWave />
      <ExhibitionBackdrop />

      <div className="relative z-10 flex flex-col pt-3 sm:pt-4">
        {/* Editorial Section Header */}
        <div className="mx-auto max-w-3xl px-4 pb-3 text-center sm:px-6 sm:pb-4">
          <m.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-1.5 flex items-center justify-center gap-3">
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-r from-transparent to-[#C99726] dark:to-[#E5C158] sm:w-10"
              />
              <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#454846] dark:text-[#C1C8C1]">
                {cmsText(cmsSection, 'eyebrow', 'THE TAKHLEES GALLERY')}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-l from-transparent to-[#C99726] dark:to-[#E5C158] sm:w-10"
              />
            </div>

            <h2
              id="gallery-exhibition-heading"
              className="font-serif text-[26px] font-bold leading-[1.08] tracking-[-0.02em] text-[#063D29] dark:text-[#F4F0E8] sm:text-[32px] lg:text-[36px]"
            >
              {renderHeadingWithLastAccent(
                cmsText(cmsSection, 'title', 'Our Journey in Pictures'),
                'gold'
              )}
            </h2>

            <p className="mx-auto mt-1.5 max-w-lg text-[12.5px] font-normal leading-relaxed text-[#454846] dark:text-[#C1C8C1] sm:text-[13.5px]">
              {cmsText(
                cmsSection,
                'subtitle',
                'People, events, achievements and the moments that define Takhlees.'
              )}
            </p>
          </m.div>
        </div>

        <GalleryCategoryNavigation
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
        />

        <GallerySectionHeading
          categoryMeta={categoryMeta}
          totalCount={pagination.totalItems}
        />

        {pagination.pageItems.length > 0 ? (
          <>
            <AsymmetricGalleryGrid
              photos={pagination.pageItems}
              currentPage={pagination.currentPage}
              onSelectPhoto={handleSelectPhoto}
            />

            <GalleryPagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              startIndex={pagination.startIndex}
              endIndex={pagination.endIndex}
              totalItems={pagination.totalItems}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="mx-auto my-8 max-w-md rounded-2xl border border-[#C99726]/25 bg-white/75 px-6 py-10 text-center dark:border-white/10 dark:bg-[#0D1A13]/80">
            <p className="font-serif text-lg font-semibold text-[#063D29] dark:text-[#F4F0E8]">
              No Photographs Published Yet
            </p>
            <p className="mt-1.5 text-xs text-[#454846] dark:text-[#C1C8C1]">
              Photos added in the Takhlees Admin Gallery will appear here.
            </p>
          </div>
        )}
      </div>

      <GalleryLightbox
        photos={categoryPhotos}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </section>
  );
}

export default GalleryExhibitionSection;
