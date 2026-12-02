'use client';

import { m, type Variants } from 'motion/react';

interface ContactHeroBlueprintProps {
  prefersReducedMotion: boolean;
  includeDesktopContours?: boolean;
}

const BLUEPRINT_EASE = [0.22, 1, 0.36, 1] as const;

export const blueprintLineVariants: Variants = {
  hidden: {
    pathLength: 0,
    opacity: 0,
  },
  visible: (custom: number = 0) => ({
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: {
        duration: 1.05,
        delay: custom,
        ease: BLUEPRINT_EASE,
      },
      opacity: {
        duration: 0.35,
        delay: custom,
        ease: 'easeOut',
      },
    },
  }),
};

export const goldRouteVariants: Variants = {
  hidden: {
    pathLength: 0,
    opacity: 0,
  },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: {
        duration: 1.25,
        delay: 0.95,
        ease: BLUEPRINT_EASE,
      },
      opacity: {
        duration: 0.3,
        delay: 0.95,
        ease: 'easeOut',
      },
    },
  },
};

export const markerVariants: Variants = {
  hidden: {
    scale: 0.5,
    opacity: 0,
  },
  visible: {
    scale: 1,
    opacity: 1,
    transition: {
      duration: 0.45,
      delay: 2.05,
      ease: BLUEPRINT_EASE,
    },
  },
};

export const markerSinglePulseVariants: Variants = {
  hidden: {
    scale: 0.7,
    opacity: 0,
  },
  visible: {
    scale: [0.85, 2.15],
    opacity: [0.65, 0],
    transition: {
      duration: 1.1,
      delay: 2.2,
      ease: 'easeOut',
    },
  },
};

/**
 * Architectural contour blueprint & champagne-gold route overlay.
 * ViewBox 1376x768 matches the 16:9 architectural photograph 1:1
 * when both use center-aligned cover/slice scaling.
 */
export function ContactHeroBlueprint({
  prefersReducedMotion,
  includeDesktopContours = true,
}: ContactHeroBlueprintProps) {
  const initialState = prefersReducedMotion ? 'visible' : 'hidden';

  return (
    <svg
      viewBox="0 0 1376 768"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    >
      <defs>
        <linearGradient id="blueprint-emerald-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#146736" stopOpacity="0.58" />
          <stop offset="55%" stopColor="#146736" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.34" />
        </linearGradient>

        <linearGradient id="blueprint-fine-stroke" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#146736" stopOpacity="0.24" />
          <stop offset="50%" stopColor="#146736" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#2EB04B" stopOpacity="0.26" />
        </linearGradient>

        <linearGradient id="contact-gold-route-grad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.08" />
          <stop offset="35%" stopColor="#D7B56D" stopOpacity="0.78" />
          <stop offset="85%" stopColor="#F1D68A" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFF2C6" stopOpacity="1" />
        </linearGradient>

        <radialGradient id="contact-route-node-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF5D4" stopOpacity="1" />
          <stop offset="45%" stopColor="#E5C158" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#C9A45C" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Architectural Blueprint Wireframe Volumes (extending left from building geometry, desktop/tablet only) */}
      {includeDesktopContours && (
        <g className="hidden md:block">
          {/* Background upper tower contour */}
          <m.path
            d="M 382 248 L 382 142 L 512 64 L 620 112"
            stroke="url(#blueprint-fine-stroke)"
            strokeWidth="1.05"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.05}
          />
          <m.path
            d="M 448 102 L 448 265 M 512 64 L 512 220"
            stroke="url(#blueprint-fine-stroke)"
            strokeWidth="0.85"
            strokeDasharray="3 4"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.14}
          />

          {/* Mid-ground stepped glass wing contour */}
          <m.path
            d="M 278 622 L 278 308 L 442 214 L 502 242"
            stroke="url(#blueprint-emerald-stroke)"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.12}
          />
          <m.path
            d="M 278 398 L 442 318 M 278 486 L 442 422 M 342 272 L 342 620 M 396 242 L 396 620"
            stroke="url(#blueprint-fine-stroke)"
            strokeWidth="0.85"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.22}
          />

          {/* Primary building roof & facade perspective lines */}
          <m.path
            d="M 442 134 L 664 0 M 442 134 L 502 154 L 502 622"
            stroke="url(#blueprint-emerald-stroke)"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.18}
          />

          {/* Canopy & Limestone Pier Precision Contours */}
          <m.path
            d="M 624 466 L 854 400 L 1009 418"
            stroke="#C9A45C"
            strokeOpacity="0.6"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.32}
          />
          <m.path
            d="M 665 18 L 665 650 M 762 12 L 762 652"
            stroke="url(#blueprint-fine-stroke)"
            strokeWidth="0.95"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.28}
          />

          {/* Subtle Plaza Horizon Datum Line */}
          <m.path
            d="M 160 624 L 665 650"
            stroke="url(#blueprint-fine-stroke)"
            strokeWidth="0.9"
            strokeDasharray="4 5"
            variants={blueprintLineVariants}
            initial={initialState}
            animate="visible"
            custom={0.36}
          />
        </g>
      )}

      {/* Champagne-Gold Route Path across the lower plaza to the entrance */}
      <g>
        <m.path
          d="M 210 738 C 445 712, 725 692, 896 634"
          stroke="url(#contact-gold-route-grad)"
          strokeWidth="1.75"
          strokeLinecap="round"
          variants={goldRouteVariants}
          initial={initialState}
          animate="visible"
        />

        {/* Soft luminous waypoint node along the path */}
        <m.circle
          cx="592"
          cy="694"
          r="13"
          fill="url(#contact-route-node-glow)"
          variants={markerVariants}
          initial={initialState}
          animate="visible"
        />
        <m.circle
          cx="592"
          cy="694"
          r="3.2"
          fill="#FFF7DC"
          variants={markerVariants}
          initial={initialState}
          animate="visible"
        />

        {/* Entrance Location Marker at (896, 614) */}
        <m.g
          variants={markerVariants}
          initial={initialState}
          animate="visible"
          style={{ transformOrigin: '896px 614px' }}
        >
          {/* Single subtle entrance pulse (plays once, never loops) */}
          {!prefersReducedMotion && (
            <m.circle
              cx="896"
              cy="614"
              r="14"
              stroke="#E5C158"
              strokeWidth="1.25"
              variants={markerSinglePulseVariants}
              initial="hidden"
              animate="visible"
              style={{ transformOrigin: '896px 614px' }}
            />
          )}

          {/* Pin outline */}
          <path
            d="M 896 592 C 888.8 592 883 597.8 883 605 C 883 614.2 896 627 896 627 C 896 627 909 614.2 909 605 C 909 597.8 903.2 592 896 592 Z"
            fill="#0B3B24"
            fillOpacity="0.72"
            stroke="#F3D686"
            strokeWidth="1.5"
          />
          <circle cx="896" cy="605" r="3.6" fill="#F3D686" />
        </m.g>
      </g>
    </svg>
  );
}
