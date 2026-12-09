'use client';

import { AccentHeadingWord } from '@/components/ui/heading-accent';
import {
  StackSpreadStage,
  type StackSpreadCard,
} from '@/components/ui/stack-spread-stage';
import { ThemeImage } from '@/components/ui/theme-image';
import type { GalleryPhotoItem } from '@/features/gallery/data';
import type { PublicPageSectionPayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';

interface CardGeometry {
  linearOffset: { x: number; y: number };
  linearRotate: number;
  target: {
    x: number;
    y: number;
    rotate: number;
    scale: number;
    w: number;
    h: number;
  };
  targetSm: { x: number; y: number };
  z: number;
}

/*
 * Art-directed spatial constellation around the centered "Moments That Shape Our Story"
 * headline: generous center negative space prevents text collision on all viewports.
 */
const SPATIAL_CONSTELLATION: readonly CardGeometry[] = [
  {
    linearOffset: { x: -21, y: 0 },
    linearRotate: -5,
    target: { x: -26, y: -26, rotate: -4, scale: 0.96, w: 18, h: 21 },
    targetSm: { x: -23.5, y: -33 },
    z: 2,
  },
  {
    linearOffset: { x: -15, y: -1 },
    linearRotate: -3,
    target: { x: 1, y: -31, rotate: 1.5, scale: 0.92, w: 18, h: 20 },
    targetSm: { x: 23.5, y: -33 },
    z: 3,
  },
  {
    linearOffset: { x: -9, y: 0.5 },
    linearRotate: -1.5,
    target: { x: 29, y: -25, rotate: 4, scale: 0.95, w: 18, h: 21 },
    targetSm: { x: -23.5, y: -17.5 },
    z: 4,
  },
  {
    linearOffset: { x: -3, y: -0.5 },
    linearRotate: 1,
    target: { x: -35, y: 2, rotate: -3, scale: 0.92, w: 16, h: 22 },
    targetSm: { x: 23.5, y: -17.5 },
    z: 5,
  },
  {
    linearOffset: { x: 3, y: 0.5 },
    linearRotate: 2,
    target: { x: 35, y: 1, rotate: 3.5, scale: 0.96, w: 17, h: 22 },
    targetSm: { x: -23.5, y: 18.5 },
    z: 6,
  },
  {
    linearOffset: { x: 9, y: -0.5 },
    linearRotate: 3,
    target: { x: -26, y: 27, rotate: 2.5, scale: 0.96, w: 19, h: 20 },
    targetSm: { x: 23.5, y: 18.5 },
    z: 7,
  },
  {
    linearOffset: { x: 15, y: 1 },
    linearRotate: 4,
    target: { x: 1, y: 29, rotate: -1.5, scale: 0.9, w: 17, h: 19 },
    targetSm: { x: -23.5, y: 34 },
    z: 8,
  },
  {
    linearOffset: { x: 21, y: 0 },
    linearRotate: 5,
    target: { x: 29, y: 25, rotate: -3.5, scale: 0.94, w: 18, h: 20 },
    targetSm: { x: 23.5, y: 34 },
    z: 9,
  },
] as const;

function buildHeroCards(
  items: readonly GalleryPhotoItem[]
): readonly StackSpreadCard[] {
  if (items.length === 0) return [];
  const featured = items.filter((item) => item.isFeatured);
  // Always supply 8 cards for the 8-card constellation: featured first, pad if needed
  const pool =
    featured.length >= SPATIAL_CONSTELLATION.length
      ? featured
      : [...featured, ...items.filter((item) => !item.isFeatured)];
  return pool.slice(0, SPATIAL_CONSTELLATION.length).map((item, idx) => {
    const geom = SPATIAL_CONSTELLATION[idx % SPATIAL_CONSTELLATION.length];
    return {
      item: {
        src: item.src,
        alt: item.alt,
        objectPosition: item.objectPosition,
      },
      linearOffset: geom.linearOffset,
      linearRotate: geom.linearRotate,
      target: geom.target,
      targetSm: geom.targetSm,
      z: geom.z,
    };
  });
}

function GalleryHeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      {/* Bespoke Architectural Gallery Backdrop (Light & Dark Pre-Compressed WebP) */}
      <ThemeImage
        lightSrc="/images/gallery/gallery-hero-bg-light.webp"
        darkSrc="/images/gallery/gallery-hero-bg-dark.webp"
        alt=""
        fill
        priority
        unoptimized
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Subtle Center Radial Scrim for Editorial Typography Legibility */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_64%_58%_at_50%_48%,rgba(255,253,248,0.42)_0%,rgba(247,245,240,0.12)_60%,transparent_100%)] dark:bg-[radial-gradient(ellipse_64%_58%_at_50%_48%,rgba(6,13,10,0.35)_0%,rgba(6,13,10,0.1)_60%,transparent_100%)]" />

      {/* Seamless Top-Edge Blend into UAELayout / Navbar Background (#F7F5F0 / #080909) */}
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/75 to-transparent dark:from-[#080909] dark:via-[#080909]/80 dark:to-transparent sm:h-44" />

      {/* Subtle Champagne-Gold Architectural Curve Accent */}
      <svg
        viewBox="0 0 1440 820"
        preserveAspectRatio="none"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-55 dark:opacity-35"
      >
        <defs>
          <linearGradient id="gallery-arch-arc" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#146736" stopOpacity="0.16" />
            <stop offset="45%" stopColor="#C9A45C" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          d="M -60 720 C 160 440, 260 120, 620 -20"
          stroke="url(#gallery-arch-arc)"
          strokeWidth="1.25"
        />
        <path
          d="M 920 840 C 1180 620, 1340 340, 1500 90"
          stroke="url(#gallery-arch-arc)"
          strokeWidth="1.15"
        />
      </svg>
    </div>
  );
}

function GalleryHeroBottomWave() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-[2px] z-20 overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 86"
        preserveAspectRatio="none"
        fill="none"
        className="block h-[48px] w-full sm:h-[60px] lg:h-[70px]"
      >
        <defs>
          <linearGradient id="gallery-bottom-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#04301E" />
            <stop offset="48%" stopColor="#085A38" />
            <stop offset="100%" stopColor="#032617" />
          </linearGradient>
          <linearGradient id="gallery-bottom-gold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.22" />
            <stop offset="38%" stopColor="#F5DDA0" stopOpacity="0.88" />
            <stop offset="72%" stopColor="#C9A45C" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.22" />
          </linearGradient>
        </defs>

        <path
          d="M0 36 C 280 12, 620 66, 990 32 C 1200 14, 1350 26, 1440 38 L1440 86 L0 86 Z"
          className="fill-[#146736]/14 dark:fill-[#18A86A]/14"
        />
        <path
          d="M0 52 C 340 24, 710 72, 1090 40 C 1270 24, 1380 38, 1440 46 L1440 86 L0 86 Z"
          fill="url(#gallery-bottom-emerald)"
        />
        <path
          d="M0 52 C 340 24, 710 72, 1090 40 C 1270 24, 1380 38, 1440 46"
          stroke="url(#gallery-bottom-gold)"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

/**
 * Scroll-driven Linear-to-Spatial Gallery Hero featuring genuine Takhlees
 * corporate photography transitioning around the central editorial headline.
 */
export function GalleryHero({
  cmsSection,
  items = [],
}: {
  cmsSection?: PublicPageSectionPayload;
  items?: readonly GalleryPhotoItem[];
} = {}) {
  const heroCards = buildHeroCards(items);
  const initialHeadline = cmsText(
    cmsSection,
    'initial_headline',
    'Inside the World of Takhlees'
  );

  return (
    <StackSpreadStage
      cards={heroCards}
      initialEyebrow={cmsText(
        cmsSection,
        'initial_eyebrow',
        'TAKHLEES GALLERY · UAE'
      )}
      initialHeadline={
        initialHeadline === 'Inside the World of Takhlees' ? (
          <>
            Inside the World of{' '}
            <AccentHeadingWord color="gold">Takhlees</AccentHeadingWord>
          </>
        ) : (
          initialHeadline
        )
      }
      initialSubheadline={cmsText(
        cmsSection,
        'initial_subheadline',
        'A curated visual archive of our people, milestones, and landmark moments.'
      )}
      eyebrow={cmsText(cmsSection, 'eyebrow', 'THE TAKHLEES JOURNAL')}
      headline={cmsText(cmsSection, 'title', 'Moments That Shape Our Story')}
      subheadline={cmsText(
        cmsSection,
        'subtitle',
        'People, milestones and moments from across our journey.'
      )}
      scrollHintLabel={cmsText(cmsSection, 'scroll_hint', 'SCROLL TO EXPLORE')}
      scrollLengthDesktop={340}
      scrollLengthMobile={250}
      stackScale={0.74}
      cardRadius={18}
      textFadeStart={0.18}
      backgroundLayer={<GalleryHeroBackdrop />}
      bottomTransition={<GalleryHeroBottomWave />}
    />
  );
}

export default GalleryHero;
