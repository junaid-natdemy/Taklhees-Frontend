'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from 'motion/react';
import { ContactHeroBlueprint } from './contact-hero-blueprint';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

const LINE_ONE_WORDS = ['Let’s', 'make', 'your'] as const;
const LINE_TWO_EMERALD_WORDS = ['next', 'move'] as const;
const LINE_TWO_END_WORDS = ['in', 'the', 'UAE.'] as const;

const wordRevealVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

const fadeUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay,
      ease: EDITORIAL_EASE,
    },
  }),
};

const underlineDrawVariants: Variants = {
  hidden: {
    pathLength: 0,
    opacity: 0,
  },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.85, delay: 0.62, ease: EDITORIAL_EASE },
      opacity: { duration: 0.25, delay: 0.62 },
    },
  },
};

export function ContactHero() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const heroRef = useRef<HTMLElement>(null);
  const [canPointerDepth, setCanPointerDepth] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 90, damping: 24, mass: 0.6 });
  const springY = useSpring(rawY, { stiffness: 90, damping: 24, mass: 0.6 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setCanPointerDepth(false);
      return;
    }
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const desktopQuery = window.matchMedia('(min-width: 1024px)');

    const update = () => {
      setCanPointerDepth(finePointerQuery.matches && desktopQuery.matches);
    };
    update();

    finePointerQuery.addEventListener('change', update);
    desktopQuery.addEventListener('change', update);
    return () => {
      finePointerQuery.removeEventListener('change', update);
      desktopQuery.removeEventListener('change', update);
    };
  }, [prefersReducedMotion]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!canPointerDepth || !heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rawX.set(nx * -8);
      rawY.set(ny * -5);
    },
    [canPointerDepth, rawX, rawY],
  );

  const handlePointerLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  const handleScrollToForm = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      const target = document.getElementById('contact');
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [prefersReducedMotion],
  );

  const initialState = prefersReducedMotion ? 'visible' : 'hidden';

  return (
    <section
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-labelledby="contact-hero-heading"
      className="relative isolate flex min-h-[520px] flex-col justify-between overflow-hidden bg-[#F7F5F0] pt-24 transition-colors duration-300 [contain:layout_style] dark:bg-[#080909] sm:min-h-[540px] sm:pt-28 lg:min-h-[580px] lg:pt-28"
    >
      {/* Subtle ambient lighting gradient (no heavy blurs, no stone/marble textures) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(62%_58%_at_18%_42%,rgba(255,254,250,0.9)_0%,rgba(247,245,240,0.55)_52%,transparent_100%)] dark:bg-[radial-gradient(62%_58%_at_18%_42%,rgba(20,103,54,0.12)_0%,rgba(8,9,9,0.8)_60%,transparent_100%)]"
      />

      {/* Seamless top-edge blend directly beneath the existing floating navbar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/75 to-transparent dark:from-[#080909] dark:via-[#080909]/80 dark:to-transparent sm:h-28"
      />

      {/* Desktop & Tablet Integrated Right-Side Architectural Canvas */}
      <m.div
        aria-hidden="true"
        style={canPointerDepth ? { x: springX, y: springY } : undefined}
        className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[74%] md:block lg:w-[68%] xl:w-[65%]"
      >
        <div
          className="relative h-full w-full"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 14%, rgba(0,0,0,0.82) 34%, #000 54%), linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.85) 14%, #000 84%, rgba(0,0,0,0.4) 96%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.22) 14%, rgba(0,0,0,0.82) 34%, #000 54%), linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.85) 14%, #000 84%, rgba(0,0,0,0.4) 96%, transparent 100%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        >
          {/* Architectural photograph emerges smoothly as blueprint lines draw */}
          <m.div
            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 1.05,
              delay: prefersReducedMotion ? 0 : 0.35,
              ease: EDITORIAL_EASE,
            }}
            className="relative h-full w-full"
          >
            <Image
              src="/images/contact/uae-architectural-gateway.webp"
              alt="Contemporary UAE commercial headquarters with limestone piers and reflective glass curtain wall in golden-hour light"
              fill
              priority
              fetchPriority="high"
              decoding="async"
              sizes="(min-width: 1280px) 65vw, (min-width: 768px) 74vw, 100vw"
              className="object-cover object-center dark:brightness-[0.76] dark:contrast-[1.06]"
            />
            {/* Soft warm-ivory left veil for effortless text legibility on tablet/laptop */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#F7F5F0] via-[#F7F5F0]/55 to-transparent dark:from-[#080909] dark:via-[#080909]/65 dark:to-transparent md:w-[46%] lg:w-[34%]" />
          </m.div>

          {/* SVG Architectural Blueprint & Champagne-Gold Route Overlay */}
          <ContactHeroBlueprint prefersReducedMotion={prefersReducedMotion} />
        </div>
      </m.div>

      {/* Main Editorial Content Container */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-center px-5 pb-6 pt-2 sm:px-8 lg:px-12 lg:pb-8">
        <div className="max-w-[580px] md:max-w-[500px] lg:max-w-[560px]">
          {/* Eyebrow */}
          <m.div
            variants={fadeUpVariants}
            initial={initialState}
            animate="visible"
            custom={0.05}
            className="mb-4 flex items-center gap-3.5"
          >
            <span
              aria-hidden="true"
              className="h-px w-10 bg-gradient-to-r from-[#C9A45C] to-[#C9A45C]/40"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#4E5751] dark:text-[#A9B5AD]">
              GET IN TOUCH / TAKHLEES UAE
            </span>
          </m.div>

          {/* Editorial SplitText-Inspired Display Headline */}
          <h1
            id="contact-hero-heading"
            className="font-serif text-[2rem] font-medium leading-[1.08] tracking-[-0.02em] text-[#1A1D1B] dark:text-[#F4F1EA] sm:text-[2.65rem] lg:text-[3.35rem] xl:text-[3.65rem]"
          >
            {/* Line 1 */}
            <span className="block md:whitespace-nowrap">
              {LINE_ONE_WORDS.map((word, index) => (
                <m.span
                  key={word}
                  variants={wordRevealVariants}
                  initial={initialState}
                  animate="visible"
                  custom={0.12 + index * 0.07}
                  className="mr-[0.26em] inline-block last:mr-0"
                >
                  {word}
                </m.span>
              ))}
            </span>

            {/* Line 2: Emerald italic phrase + UAE */}
            <span className="mt-0.5 block md:whitespace-nowrap">
              <span className="relative mr-[0.24em] inline-block">
                {LINE_TWO_EMERALD_WORDS.map((word, index) => (
                  <m.span
                    key={word}
                    variants={wordRevealVariants}
                    initial={initialState}
                    animate="visible"
                    custom={0.34 + index * 0.08}
                    className="mr-[0.22em] inline-block italic text-[#146736] last:mr-0 dark:text-[#2EB04B]"
                  >
                    {word}
                  </m.span>
                ))}

                {/* Subtle champagne-gold calligraphic stroke beneath "next move" */}
                <svg
                  viewBox="0 0 260 16"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full overflow-visible"
                >
                  <m.path
                    d="M 4 11 Q 112 2 254 8"
                    stroke="#C9A45C"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    variants={underlineDrawVariants}
                    initial={initialState}
                    animate="visible"
                  />
                </svg>
              </span>

              {LINE_TWO_END_WORDS.map((word, index) => (
                <m.span
                  key={word}
                  variants={wordRevealVariants}
                  initial={initialState}
                  animate="visible"
                  custom={0.48 + index * 0.06}
                  className="mr-[0.26em] inline-block last:mr-0"
                >
                  {word}
                </m.span>
              ))}
            </span>
          </h1>

          {/* Supporting Description */}
          <m.p
            variants={fadeUpVariants}
            initial={initialState}
            animate="visible"
            custom={0.56}
            className="mt-4 max-w-[430px] text-[15px] leading-[1.65] text-[#4C544F] dark:text-[#B5BFB8] sm:text-[15.5px]"
          >
            Tell us what you’re building. Our team will help you find the right
            path forward.
          </m.p>

          {/* Primary CTA */}
          <m.div
            variants={fadeUpVariants}
            initial={initialState}
            animate="visible"
            custom={0.68}
            className="mt-6"
          >
            <a
              href="#contact"
              onClick={handleScrollToForm}
              className="group inline-flex items-center gap-3 rounded-full bg-[#0E4B2B] px-6 py-3 text-[14px] font-medium tracking-[0.01em] text-[#FAF8F2] shadow-[0_10px_26px_-12px_rgba(14,75,43,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#146736] hover:shadow-[0_14px_30px_-12px_rgba(20,103,54,0.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] dark:bg-[#146736] dark:hover:bg-[#1C7E44] dark:focus-visible:ring-[#2EB04B] dark:focus-visible:ring-offset-[#080909]"
            >
              <span>Start a conversation</span>
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </a>
          </m.div>
        </div>

        {/* Mobile Stacked Architectural Visual (clean, simplified, zero text overlap) */}
        <m.div
          variants={fadeUpVariants}
          initial={initialState}
          animate="visible"
          custom={0.45}
          className="relative mt-6 block aspect-[16/9] w-full overflow-hidden md:hidden"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent 0%, #000 14%, #000 88%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, #000 14%, #000 88%, transparent 100%)',
          }}
        >
          <Image
            src="/images/contact/uae-architectural-gateway.webp"
            alt="Contemporary UAE commercial headquarters with limestone piers and reflective glass curtain wall"
            fill
            priority
            fetchPriority="high"
            decoding="async"
            sizes="100vw"
            className="object-cover object-right dark:brightness-[0.8]"
          />
          <ContactHeroBlueprint
            prefersReducedMotion={prefersReducedMotion}
            includeDesktopContours={false}
          />
        </m.div>
      </div>

      {/* Bottom Editorial Strip */}
      <m.div
        variants={fadeUpVariants}
        initial={initialState}
        animate="visible"
        custom={0.78}
        className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pb-5 sm:px-8 lg:px-12 lg:pb-6"
      >
        <div className="flex flex-col gap-3 border-t border-[#C9A45C]/25 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="hidden h-px w-8 bg-[#C9A45C]/70 sm:inline-block"
            />
            <p className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#4E5751] dark:text-[#9DA9A1]">
              UAE BUSINESS SETUP
              <span className="mx-2.5 text-[#C9A45C]">·</span>
              CORPORATE SERVICES
              <span className="mx-2.5 text-[#C9A45C]">·</span>
              PRO SUPPORT
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="hidden h-px w-24 bg-gradient-to-r from-[#C9A45C]/20 to-[#C9A45C]/75 lg:inline-block xl:w-44"
            />
            <span className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-[#4E5751] dark:text-[#9DA9A1]">
              01 / CONNECT
            </span>
          </div>
        </div>
      </m.div>
    </section>
  );
}
