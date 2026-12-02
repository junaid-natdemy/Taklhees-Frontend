'use client';

import Image from 'next/image';
import {
  m,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface StackSpreadItem {
  src: string;
  alt: string;
  objectPosition?: string;
}

export interface StackSpreadTarget {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  w: number;
  h: number;
}

export interface StackSpreadCard {
  item: StackSpreadItem;
  target: StackSpreadTarget;
  targetSm?: { x: number; y: number };
  linearRotate?: number;
  linearOffset?: { x: number; y: number };
  z?: number;
}

export interface StackSpreadStageProps {
  cards: readonly StackSpreadCard[];
  eyebrow: string;
  headline: ReactNode;
  subheadline: string;
  initialEyebrow?: string;
  initialHeadline?: ReactNode;
  initialSubheadline?: string;
  scrollHintLabel?: string;
  scrollLengthDesktop?: number;
  scrollLengthMobile?: number;
  stackScale?: number;
  cardRadius?: number;
  textFadeStart?: number;
  showScrollHint?: boolean;
  backgroundLayer?: ReactNode;
  bottomTransition?: ReactNode;
  className?: string;
}

const SCATTER_START = 0.1;
const SCATTER_END = 0.84;
const PARALLAX_INTENSITY = 2.4;
const POINTER_SPRING = { stiffness: 80, damping: 22, mass: 0.7 };
const PROGRESS_SPRING = { stiffness: 100, damping: 30, restDelta: 0.0001 };

interface ResponsiveMode {
  scale: number | null;
  small: boolean;
  colX: number | null;
  card: { w: number; h: number } | null;
}

const DESKTOP_MODE: ResponsiveMode = {
  scale: null,
  small: false,
  colX: null,
  card: null,
};

const MOBILE_MODE: ResponsiveMode = {
  scale: 0.94,
  small: true,
  colX: 23.5,
  card: { w: 40, h: 13.5 },
};

function useResponsiveMode(): ResponsiveMode {
  const [mode, setMode] = useState<ResponsiveMode>(DESKTOP_MODE);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
    const sync = () => setMode(mq.matches ? MOBILE_MODE : DESKTOP_MODE);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return mode;
}

function usePointerParallax(active: boolean, enabled: boolean) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, POINTER_SPRING);
  const y = useSpring(rawY, POINTER_SPRING);

  useEffect(() => {
    if (!enabled) return;
    if (!active) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const onMove = (event: PointerEvent) => {
      rawX.set((event.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((event.clientY / window.innerHeight - 0.5) * 2);
    };

    const onLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [active, enabled, rawX, rawY]);

  return { x, y };
}

function SpreadCard({
  card,
  progress,
  reduce,
  scaleMul,
  isSmall,
  colX,
  fixedCard,
  stackScale,
  cardRadius,
  pointer,
  index,
  total,
  isSpreadActive,
}: {
  card: StackSpreadCard;
  progress: MotionValue<number>;
  reduce: boolean | null;
  scaleMul: number | null;
  isSmall: boolean;
  colX: number | null;
  fixedCard: { w: number; h: number } | null;
  stackScale: number;
  cardRadius: number;
  pointer: { x: MotionValue<number>; y: MotionValue<number> };
  index: number;
  total: number;
  isSpreadActive: boolean;
}) {
  const { item, target } = card;
  const flat = reduce === true;

  const linearRotate = flat ? 0 : (card.linearRotate ?? 0);
  const linearOffset = card.linearOffset ?? { x: 0, y: 0 };
  const restScale = scaleMul ?? target.scale ?? 1;

  const sm = isSmall && card.targetSm ? card.targetSm : null;
  const endX = sm
    ? colX != null
      ? Math.sign(sm.x) * colX
      : sm.x
    : target.x;
  const endY = sm ? sm.y : target.y;
  const endRotate = flat ? 0 : isSmall ? (index % 2 === 0 ? -2 : 2) : target.rotate;

  const depthFactor = 0.5 + (index / (total - 1 || 1)) * 0.7;

  const translate = useTransform(
    [progress, pointer.x, pointer.y],
    ([p, px, py]: number[]) => {
      const effectiveP = flat ? 1 : p;
      const easeP =
        effectiveP < 0.5
          ? 2 * effectiveP * effectiveP
          : -1 + (4 - 2 * effectiveP) * effectiveP;
      const tx = linearOffset.x + (endX - linearOffset.x) * easeP;
      const ty = linearOffset.y + (endY - linearOffset.y) * easeP;

      const dx = tx - px * PARALLAX_INTENSITY * depthFactor * effectiveP;
      const dy = ty - py * PARALLAX_INTENSITY * depthFactor * effectiveP;
      return `calc(-50% + ${dx}vw) calc(-50% + ${dy}vh)`;
    }
  );

  const rotate = useTransform(
    progress,
    [0, 1],
    [flat ? endRotate : linearRotate, endRotate]
  );
  const scale = useTransform(
    progress,
    [0, 1],
    [flat ? restScale : isSmall ? 0.82 : stackScale, restScale]
  );

  return (
    <m.div
      className="group/card absolute left-1/2 top-1/2 cursor-pointer will-change-transform"
      style={{
        width: `${fixedCard ? fixedCard.w : target.w}vw`,
        height: `${fixedCard ? fixedCard.h : target.h}vh`,
        zIndex: card.z ?? 1,
        translate,
        rotate,
        scale,
      }}
      whileHover={
        isSpreadActive && !isSmall && !flat
          ? {
              scale: restScale * 1.055,
              y: -10,
              zIndex: 60,
              transition: { type: 'spring', stiffness: 280, damping: 22 },
            }
          : undefined
      }
    >
      <div
        className="relative h-full w-full overflow-hidden border border-[#C9A45C]/45 bg-[#EAE4D5] shadow-[0_18px_42px_-12px_rgba(6,61,41,0.24),0_2px_10px_rgba(201,164,92,0.16)] ring-1 ring-inset ring-white/55 transition-shadow duration-300 group-hover/card:border-[#C9A45C]/80 group-hover/card:shadow-[0_26px_54px_-12px_rgba(6,61,41,0.34)] dark:border-[#E5C158]/35 dark:bg-[#0D1A13] dark:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.72)] dark:ring-white/15"
        style={{ borderRadius: `${isSmall ? 14 : cardRadius}px` }}
      >
        <Image
          src={item.src}
          alt={item.alt}
          fill
          loading="eager"
          decoding="async"
          sizes={isSmall ? '42vw' : '(max-width: 1280px) 22vw, 26vw'}
          draggable={false}
          style={{ objectPosition: item.objectPosition ?? '50% 45%' }}
          className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.045]"
        />
        {/* Subtle liquid-glass corner sheen that keeps genuine photograph colors unaltered */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-transparent via-white/5 to-white/25 opacity-60 dark:via-transparent dark:to-white/10"
        />
      </div>
    </m.div>
  );
}

/**
 * Reusable scroll-driven Linear-to-Spatial photographic stage built with Motion.
 * Transitions a center horizontal overlapping stack into an art-directed orbital
 * composition surrounding editorial copy, with pointer parallax and reduced-motion support.
 */
export function StackSpreadStage({
  cards,
  eyebrow,
  headline,
  subheadline,
  initialEyebrow,
  initialHeadline,
  initialSubheadline,
  scrollHintLabel = 'SCROLL TO EXPLORE',
  scrollLengthDesktop = 340,
  scrollLengthMobile = 250,
  stackScale = 0.74,
  cardRadius = 18,
  textFadeStart = 0.2,
  showScrollHint = true,
  backgroundLayer,
  bottomTransition,
  className,
}: StackSpreadStageProps) {
  const wrapRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const {
    scale: scaleMul,
    small: isSmall,
    colX,
    card: fixedCard,
  } = useResponsiveMode();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING);

  const progress = useTransform(
    smoothProgress,
    [0, SCATTER_START, SCATTER_END, 1],
    [0, 0, 1, 1]
  );

  const [spread, setSpread] = useState(false);
  useMotionValueEvent(progress, 'change', (p) => {
    setSpread((was) => (was ? p > 0.96 : p >= 0.99));
  });

  const parallaxEnabled = reduce !== true && !isSmall;
  const pointer = usePointerParallax(spread, parallaxEnabled);

  const flat = reduce === true;
  const initialCopyOpacity = useTransform(progress, [0, 0.22], [1, 0]);
  const initialCopyY = useTransform(progress, [0, 0.24], [0, -22]);
  const initialCopyScale = useTransform(progress, [0, 0.24], [1, 0.96]);
  const copyOpacity = useTransform(
    progress,
    [textFadeStart, Math.min(0.95, textFadeStart + 0.28)],
    [0, 1]
  );
  const copyScale = useTransform(progress, [textFadeStart, 0.85], [0.94, 1]);
  const hintOpacity = useTransform(progress, [0, SCATTER_START + 0.04], [1, 0]);

  const scrollHeightVh = flat
    ? 100
    : isSmall
      ? scrollLengthMobile
      : scrollLengthDesktop;

  return (
    <section
      ref={wrapRef}
      aria-labelledby="gallery-hero-heading"
      className={cn(
        'relative w-full select-none bg-[#F7F5F0] transition-colors duration-300 dark:bg-[#080909]',
        className
      )}
      style={{ height: `${scrollHeightVh}vh` }}
    >
      <div className="sticky top-0 h-[100dvh] min-h-[600px] w-full overflow-hidden">
        {backgroundLayer}

        {/* Initial Intro Heading Above the Stack (Fades Smoothly Out on Scroll) */}
        {!flat && initialHeadline && (
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[96px] z-[6] flex flex-col items-center px-6 text-center sm:top-[112px] sm:px-10 lg:top-[118px]"
            style={{
              opacity: initialCopyOpacity,
              y: initialCopyY,
              scale: initialCopyScale,
            }}
          >
            {initialEyebrow && (
              <div className="mb-2.5 flex items-center justify-center gap-3">
                <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#C99726] dark:to-[#E5C158] sm:w-9" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#454846] dark:text-[#C1C8C1] sm:text-[11px]">
                  {initialEyebrow}
                </span>
                <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#C99726] dark:to-[#E5C158] sm:w-9" />
              </div>
            )}
            <p className="max-w-[20ch] font-serif text-[28px] font-bold leading-[1.08] tracking-[-0.02em] text-[#063D29] dark:text-[#F4F0E8] sm:text-[38px] md:text-[44px] lg:text-[48px]">
              {initialHeadline}
            </p>
            {initialSubheadline && (
              <p className="mt-2.5 max-w-[44ch] text-[12.5px] font-normal leading-relaxed text-[#454846] dark:text-[#C1C8C1] sm:text-[14px]">
                {initialSubheadline}
              </p>
            )}
          </m.div>
        )}

        {/* Central Editorial Copy Revealed as Cards Spread Outward */}
        <m.div
          className="pointer-events-none relative z-[5] flex h-full w-full flex-col items-center justify-center px-6 text-center sm:px-10"
          style={{
            opacity: flat ? 1 : copyOpacity,
            scale: flat ? 1 : copyScale,
          }}
        >
          <div className="mb-3 flex items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-r from-transparent to-[#C99726] dark:to-[#E5C158] sm:w-10"
            />
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#454846] dark:text-[#C1C8C1] sm:text-[11px]">
              {eyebrow}
            </span>
            <span
              aria-hidden="true"
              className="h-px w-8 bg-gradient-to-l from-transparent to-[#C99726] dark:to-[#E5C158] sm:w-10"
            />
          </div>

          <h1
            id="gallery-hero-heading"
            className="max-w-[16ch] font-serif text-[34px] font-bold leading-[1.06] tracking-[-0.02em] text-[#063D29] dark:text-[#F4F0E8] sm:text-[46px] md:text-[52px] lg:text-[58px] xl:text-[64px]"
          >
            {headline}
          </h1>

          <p className="mt-3.5 max-w-[38ch] text-[13.5px] font-normal leading-relaxed text-[#454846] dark:text-[#C1C8C1] sm:text-[15px] lg:text-[16px]">
            {subheadline}
          </p>
        </m.div>

        {/* Scroll-Controlled Photographic Stack -> Spatial Spread Stage */}
        <div className="absolute inset-0 z-10">
          {cards.map((card, index) => (
            <SpreadCard
              key={card.item.src + index}
              card={card}
              progress={progress}
              reduce={reduce}
              scaleMul={scaleMul}
              isSmall={isSmall}
              colX={colX}
              fixedCard={fixedCard}
              stackScale={stackScale}
              cardRadius={cardRadius}
              pointer={pointer}
              index={index}
              total={cards.length}
              isSpreadActive={spread}
            />
          ))}
        </div>

        {/* Minimal Scroll Indicator (Fades Smoothly on Initial Scroll) */}
        {showScrollHint && !flat && (
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-[62px] z-20 flex flex-col items-center gap-2 text-[#063D29]/85 dark:text-[#F4F0E8]/85 sm:bottom-[72px]"
            style={{ opacity: hintOpacity }}
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em] sm:text-[11px]">
              {scrollHintLabel}
            </span>
            <div className="relative h-6 w-[1.5px] overflow-hidden rounded-full bg-[#063D29]/20 dark:bg-[#F4F0E8]/25">
              <m.div
                className="absolute inset-x-0 top-0 h-full bg-[#C99726] dark:bg-[#E5C158]"
                animate={{ y: ['-100%', '100%'] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </div>
          </m.div>
        )}

        {bottomTransition}
      </div>
    </section>
  );
}
