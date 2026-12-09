'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface DriftWallItem {
  image: string;
  title?: string;
  category?: string;
  tone?: 'emerald' | 'gold' | 'crimson';
  href?: string;
  featured?: boolean;
}

export interface DriftWallProps {
  items?: DriftWallItem[];
  columns?: number;
  tileWidth?: number;
  tileHeight?: number;
  columnWidths?: number[];
  columnHeights?: number[];
  gap?: number;
  radius?: number;
  tilt?: number;
  turn?: number;
  roll?: number;
  perspective?: number;
  depth?: number;
  speed?: number;
  direction?: 'up' | 'down';
  variance?: number;
  parallax?: number;
  pauseOnHover?: boolean;
  lift?: number;
  fade?: number;
  dim?: number;
  grayscale?: boolean;
  overlayColor?: string;
  decorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

interface ColumnMeta {
  copyHeight: number;
  copies: number;
}

const DEFAULT_ITEMS: DriftWallItem[] = [
  // Column 1 (Left — compact 125px cards): Core Licensing & PRO Services
  {
    image: '/images/driftwall/business-handshake.webp',
    title: 'Business Setup',
    category: 'MAINLAND & FZ',
    tone: 'emerald',
  },
  {
    image: '/images/driftwall/document-signing.webp',
    title: 'PRO Clearing',
    category: 'GOVERNMENT',
    tone: 'gold',
  },
  {
    image: '/images/driftwall/team-consultation.webp',
    title: 'Trade Licence',
    category: 'DED & ADDED',
    tone: 'emerald',
  },
  {
    image: '/images/driftwall/meeting-partners.webp',
    title: 'MOFA Attestation',
    category: 'LEGALISATION',
    tone: 'crimson',
  },
  // Column 2 (Center Hero — wide 245px showcase cards): Flagship Takhlees Offerings
  {
    image: '/images/driftwall/corporate-towers.webp',
    title: 'Company Formation UAE',
    category: 'MAINLAND & FREE ZONE',
    tone: 'emerald',
    featured: true,
  },
  {
    image: '/images/driftwall/classroom-training.webp',
    title: 'DOH Medical Licensing',
    category: 'HEALTHCARE & CLINICS',
    tone: 'gold',
    featured: true,
  },
  {
    image: '/images/driftwall/skyline-sunset.webp',
    title: 'Corporate PRO Support',
    category: 'TASHEEL & TAWJEEH',
    tone: 'emerald',
  },
  {
    image: '/images/driftwall/dubai-highway-night.webp',
    title: 'VAT & Corporate Tax',
    category: 'FTA COMPLIANCE',
    tone: 'gold',
  },
  // Column 3 (Right — compact 125px cards): Visas, Permits & Certifications
  {
    image: '/images/driftwall/construction-crane.webp',
    title: 'ADMCC & Civil Defence',
    category: 'PERMITS',
    tone: 'crimson',
  },
  {
    image: '/images/driftwall/team-consultation.webp',
    title: 'Family & Golden Visa',
    category: 'RESIDENCY',
    tone: 'emerald',
  },
  {
    image: '/images/driftwall/corporate-towers.webp',
    title: 'ICV & ISO Certified',
    category: 'ADVISORY',
    tone: 'gold',
  },
  {
    image: '/images/driftwall/document-signing.webp',
    title: 'Ejari & Tawtheeq',
    category: 'LEASING',
    tone: 'emerald',
  },
];

const TONE_BAR_CLASS: Record<'emerald' | 'gold' | 'crimson', string> = {
  emerald: 'from-[#34D399] to-[#E5C158]/80',
  gold: 'from-[#F5DDA0] to-[#C99726]/85',
  crimson: 'from-[#F87171] to-[#E5C158]/80',
};

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isCoarsePointer = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

const columnFactor = (index: number, variance: number): number => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
};

export function DriftWall({
  items = DEFAULT_ITEMS,
  columns = 3,
  tileWidth = 190,
  tileHeight = 130,
  columnWidths = [170, 295, 170],
  columnHeights = [125, 180, 125],
  gap = 16,
  radius = 24,
  tilt = 13,
  turn = -17,
  roll = 0,
  perspective = 1150,
  depth = 55,
  speed = 22,
  direction = 'up',
  variance = 0.35,
  parallax = 0.45,
  pauseOnHover = true,
  lift = 42,
  fade = 0.15,
  dim = 0.98,
  grayscale = false,
  overlayColor = 'rgba(0,0,0,0)',
  className = '',
  style,
}: DriftWallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  const offsetsRef = useRef<number[]>([]);
  const velocitiesRef = useRef<number[]>([]);
  const hoveredColRef = useRef<number>(-1);
  const wallHoveredRef = useRef<boolean>(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const lastTsRef = useRef<number | null>(null);

  const [containerHeight, setContainerHeight] = useState(500);
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const [useCssDrift, setUseCssDrift] = useState(false);
  const [inView, setInView] = useState(true);

  // Sync reduced motion and pointer mode (touch devices use 0ms-JS compositor CSS drift instead of freezing)
  useEffect(() => {
    setReduced(prefersReducedMotion());
    setUseCssDrift(isCoarsePointer());

    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cpQuery = window.matchMedia('(pointer: coarse)');
    const onRmChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    const onCpChange = (e: MediaQueryListEvent) => setUseCssDrift(e.matches);

    rmQuery.addEventListener('change', onRmChange);
    cpQuery.addEventListener('change', onCpChange);
    return () => {
      rmQuery.removeEventListener('change', onRmChange);
      cpQuery.removeEventListener('change', onCpChange);
    };
  }, []);

  // Performance optimization: Pause animations when offscreen
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Curate column items specifically for 100% editorial visual hierarchy
  const columnItems = useMemo<DriftWallItem[][]>(() => {
    if (columns === 3 && items.length >= 12) {
      return [
        items.slice(0, 4),   // Left column: 4 items (Skyline, Advisory, PRO, Licensing)
        items.slice(4, 8),   // Center column: 4 items (Towers, TAKHLEES Center, Highway, Crane)
        items.slice(8, 12),  // Right column: 4 items (Partnership, Freezone, Sheikh Zayed, Certifications)
      ];
    }
    const cols: DriftWallItem[][] = Array.from({ length: columns }, () => []);
    items.forEach((item, i) => cols[i % columns].push(item));
    return cols.map((col) => (col.length ? col : items.slice(0, 1)));
  }, [items, columns]);

  // Even-numbered column copies (>=4) so both RAF wrap and CSS -50% marquee always cover rotated corners
  const columnMeta = useMemo<ColumnMeta[]>(() => {
    return columnItems.map((col, c) => {
      const colHeight = columnHeights?.[c] ?? tileHeight;
      const unit = colHeight + gap;
      const copyHeight = Math.max(unit, col.length * unit);
      const halfNeeded = Math.ceil((containerHeight * 1.65) / copyHeight);
      const copies = Math.max(4, Math.min(8, halfNeeded * 2));
      return { copyHeight, copies };
    });
  }, [columnItems, tileHeight, gap, containerHeight, columnHeights]);

  useLayoutEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height || 500);
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const baseVelocities = useMemo<number[]>(() => {
    const dirSign = direction === 'up' ? 1 : -1;
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });
  }, [columnItems, speed, direction, variance]);

  useEffect(() => {
    offsetsRef.current = columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1));
    velocitiesRef.current = columnItems.map(() => 0);
  }, [columnMeta, columnItems]);

  const applyPlaneTransform = useCallback(
    (px: number, py: number) => {
      const plane = planeRef.current;
      if (!plane) return;
      plane.style.transform =
        `translate(-50%, -50%) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    },
    [tilt, turn, roll, depth]
  );

  useLayoutEffect(() => {
    applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);
  }, [applyPlaneTransform]);

  useEffect(() => {
    if (!inView || reduced || useCssDrift) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
      return;
    }

    const animate = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const maxTilt = parallax * 6;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      for (let c = 0; c < trackRefs.current.length; c++) {
        const meta = columnMeta[c];
        if (!meta) continue;
        const paused = wallHoveredRef.current && pauseOnHover;
        const factor = paused || hoveredColRef.current === c ? 0 : 1;
        const target = baseVelocities[c] * factor;

        const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
        velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease;
        let next = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt;
        next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
        offsetsRef.current[c] = next;

        const el = trackRefs.current[c];
        if (el) el.style.transform = `translate3d(0, ${-next}px, 0)`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [baseVelocities, columnMeta, pauseOnHover, parallax, reduced, useCssDrift, inView, applyPlaneTransform]);

  const release = useCallback((): void => {
    activeIdRef.current = null;
    hoveredColRef.current = -1;
    setActiveId(null);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (useCssDrift) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      if (parallax > 0 && !reduced) {
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: (e.clientY - rect.top) / rect.height - 0.5,
        };
      }
      const targetEl = e.target as HTMLElement | null;
      const tile = targetEl?.closest?.('[data-tile-id]') as HTMLElement | null;
      if (!tile) return;
      const id = tile.dataset.tileId ?? null;
      if (id === activeIdRef.current) return;
      activeIdRef.current = id;
      hoveredColRef.current = Number(tile.dataset.col);
      setActiveId(id);
    },
    [parallax, reduced, useCssDrift]
  );

  const handlePointerLeaveWall = useCallback((): void => {
    wallHoveredRef.current = false;
    pointerRef.current = { x: 0, y: 0 };
    release();
  }, [release]);

  const maskStyle =
    fade > 0
      ? `radial-gradient(ellipse 94% 92% at 50% 50%, #000 75%, transparent 100%)`
      : undefined;

  const cssVars = useMemo<CSSProperties>(
    () =>
      ({
        '--dw-tile-w': `${tileWidth}px`,
        '--dw-tile-h': `${tileHeight}px`,
        '--dw-gap': `${gap}px`,
        '--dw-radius': `${radius}px`,
        '--dw-lift': `${lift}px`,
        '--dw-dim': dim,
        '--dw-gray': grayscale ? 1 : 0,
        '--dw-overlay': overlayColor,
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
        WebkitMaskImage: maskStyle,
        maskImage: maskStyle,
        ...style,
      }) as CSSProperties,
    [tileWidth, tileHeight, gap, radius, lift, dim, grayscale, overlayColor, perspective, maskStyle, style]
  );

  const renderTile = (item: DriftWallItem, id: string, colIndex: number, isPrimaryCopy: boolean) => {
    const colH = columnHeights?.[colIndex] ?? tileHeight;
    const colW = columnWidths?.[colIndex] ?? tileWidth;
    const isWideCol = colW >= 200;
    const isFeatured = item.featured;
    const toneBar = TONE_BAR_CLASS[item.tone ?? 'gold'];

    const cardContent = (
      <span
        style={{
          borderRadius: isFeatured ? `${radius + 4}px` : `${radius}px`,
          margin: `${gap / 2}px`,
        }}
        className={cx(
          'pointer-events-none absolute inset-0 block overflow-hidden',
          isFeatured
            ? 'border-2 border-[#E5C158]/45 dark:border-[#E5C158]/35 shadow-[0_14px_32px_rgba(4,42,23,0.18)] dark:shadow-[0_18px_40px_rgba(0,0,0,0.65)]'
            : 'border border-white/55 dark:border-white/15 shadow-[0_8px_22px_rgba(4,42,23,0.12)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.5)]',
          'opacity-[var(--dw-dim)] [backface-visibility:hidden]',
          !useCssDrift &&
            'transition-[transform,opacity,box-shadow,border-color] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-[.is-active]/tile:opacity-100 group-[.is-active]/tile:border-[#E5C158]/75 group-[.is-active]/tile:[transform:translateZ(var(--dw-lift))] group-[.is-active]/tile:shadow-[0_24px_60px_-10px_rgba(4,42,23,0.38)] dark:group-[.is-active]/tile:shadow-[0_24px_60px_-10px_rgba(0,0,0,0.85)]'
        )}
      >
        <Image
          src={item.image}
          alt={item.title ?? 'TAKHLEES UAE'}
          fill
          loading="eager"
          decoding="async"
          sizes="(max-width: 768px) 180px, 240px"
          draggable={false}
          className={cx(
            'block h-full w-full select-none object-cover transition-transform duration-500 ease-out group-[.is-active]/tile:scale-[1.04]',
            grayscale &&
              '[filter:grayscale(var(--dw-gray))_saturate(1.05)] transition-[filter,transform] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-[.is-active]/tile:[filter:grayscale(0)_saturate(1.15)]'
          )}
        />

        {/* Glossy Bevel Reflection Highlight */}
        <span
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/25 opacity-60"
          aria-hidden="true"
        />

        {/* Option 1: Emerald-Gold Architectural Scrim Overlay (always legible, zero boxes) */}
        <span
          aria-hidden="true"
          className={cx(
            'pointer-events-none absolute inset-x-0 bottom-0',
            isWideCol
              ? 'h-[64%] bg-gradient-to-t from-[#031F12]/[0.94] via-[#063A21]/[0.72] to-transparent'
              : 'h-[72%] bg-gradient-to-t from-[#031F12]/[0.95] via-[#063A21]/[0.76] to-transparent'
          )}
        />

        {/* Always-Visible Service Title Overlay */}
        {item.title && (
          <span
            className={cx(
              'pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end',
              isWideCol ? 'px-3.5 pb-3' : 'px-2.5 pb-2'
            )}
          >
            <span
              aria-hidden="true"
              className={cx(
                'mb-1 h-[2px] rounded-full bg-gradient-to-r transition-all duration-300',
                toneBar,
                isWideCol ? 'w-5 group-[.is-active]/tile:w-8' : 'w-3.5 group-[.is-active]/tile:w-6'
              )}
            />
            {isWideCol && item.category && (
              <span className="mb-0.5 block text-[8px] font-semibold uppercase tracking-[0.18em] text-[#F5DDA0]/95">
                {item.category}
              </span>
            )}
            <span
              className={cx(
                'block font-semibold text-[#FAF8F2] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]',
                isWideCol
                  ? 'text-[12.5px] font-bold leading-snug tracking-[-0.01em]'
                  : 'text-[10px] leading-[1.2] tracking-[-0.005em]'
              )}
            >
              {item.title}
            </span>
          </span>
        )}
      </span>
    );

    return (
      <div
        key={id}
        aria-hidden={!isPrimaryCopy || undefined}
        data-tile-id={id}
        data-col={colIndex}
        style={{ height: `${colH + gap}px` }}
        className={cx(
          'group/tile relative block flex-none outline-none w-full',
          item.href && 'cursor-pointer',
          !useCssDrift && '[transform-style:preserve-3d]',
          activeId === id && 'is-active',
          !useCssDrift && (isFeatured ? 'z-20 [transform:translateZ(18px)]' : 'z-10')
        )}
      >
        {item.href ? (
          <Link
            href={item.href}
            tabIndex={!isPrimaryCopy ? -1 : undefined}
            aria-label={item.title ?? 'Explore UAE service'}
            className="absolute inset-0 block"
          >
            {cardContent}
          </Link>
        ) : (
          cardContent
        )}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className={cx('relative h-full w-full overflow-hidden select-none', className)}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        wallHoveredRef.current = true;
      }}
      onPointerLeave={handlePointerLeaveWall}
      role="group"
      aria-label="TAKHLEES Business Drifting Wall"
    >
      <div
        ref={planeRef}
        className="absolute left-1/2 top-1/2 flex h-0 cursor-default flex-row items-start [transform-style:preserve-3d] [transform-origin:50%_50%] will-change-transform"
        style={{
          transform: `translate(-50%, -50%) rotateX(${tilt}deg) rotateY(${turn}deg) rotateZ(${roll}deg) translateZ(${-depth}px)`,
        }}
      >
        {columnItems.map((col, c) => {
          const colW = columnWidths?.[c] ?? tileWidth;
          const meta = columnMeta[c];
          const initialOffset = meta.copyHeight * ((c * 0.37) % 1);
          const copies = Array.from({ length: meta.copies });
          const colVel = baseVelocities[c] ?? speed;
          const halfDistance = (meta.copies / 2) * meta.copyHeight;
          const topAnchorOffset = Math.round(containerHeight * 0.85);
          const cssDurationSec = Math.max(4, Math.round((halfDistance / Math.max(8, Math.abs(colVel))) * 10) / 10);
          const cssClass = useCssDrift && !reduced
            ? colVel < 0
              ? 'animate-infinite-scroll-y-reverse'
              : 'animate-infinite-scroll-y'
            : '';

          return (
            <div
              style={{ width: `${colW + gap}px`, marginTop: `-${topAnchorOffset}px` }}
              className="relative [transform-style:preserve-3d]"
              key={`col-${c}`}
            >
              <div
                className={cx(
                  'flex flex-col will-change-transform',
                  !useCssDrift && '[transform-style:preserve-3d]',
                  cssClass
                )}
                style={
                  useCssDrift && !reduced
                    ? {
                        animationDuration: `${cssDurationSec}s`,
                        animationPlayState: inView ? 'running' : 'paused',
                      }
                    : {
                        transform: `translate3d(0, ${-initialOffset}px, 0)`,
                      }
                }
                ref={(el) => {
                  trackRefs.current[c] = el;
                }}
              >
                {copies.map((_, copyIndex) =>
                  col.map((item, itemIndex) =>
                    renderTile(item, `${c}-${copyIndex}-${itemIndex}`, c, copyIndex === 0)
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DriftWall;