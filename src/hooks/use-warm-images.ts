'use client';

import { useEffect, useMemo, useRef } from 'react';
import { getImageProps } from 'next/image';
import { warmImageList } from '@/lib/image-predecoder';

export interface WarmImageTarget {
  src: string;
  sizes?: string;
  unoptimized?: boolean;
}

function resolveRenderableImageUrl(target: WarmImageTarget): string {
  if (typeof window === 'undefined' || !target.src) return '';

  if (target.unoptimized) {
    return target.src;
  }

  try {
    const { props } = getImageProps({
      src: target.src,
      alt: '',
      width: 800,
      height: 600,
      sizes: target.sizes ?? '100vw',
    });

    if (props.srcSet) {
      const dpr = window.devicePixelRatio || 1;
      const vw = window.innerWidth || 1200;
      const targetPx = vw * dpr;
      const entries = props.srcSet
        .split(',')
        .map((part) => {
          const trimmed = part.trim();
          const lastSpace = trimmed.lastIndexOf(' ');
          if (lastSpace === -1) return { url: trimmed, w: 9999 };
          const url = trimmed.slice(0, lastSpace);
          const desc = trimmed.slice(lastSpace + 1);
          const width = parseInt(desc.replace(/\D/g, ''), 10) || 9999;
          return { url, w: width };
        })
        .sort((a, b) => a.w - b.w);

      const match =
        entries.find((e) => e.w >= Math.min(targetPx, 1280)) ??
        entries[entries.length - 1];
      if (match?.url) return match.url;
    }

    return props.src || target.src;
  } catch {
    return target.src;
  }
}

/**
 * Component-level hook to pre-decode dynamic or paginated URLs (works seamlessly
 * for both local assets and future AWS S3 uploads routed through Next Image).
 */
export function useWarmImages(
  targets: readonly (string | WarmImageTarget)[],
  delayMs = 150
): void {
  const targetsRef = useRef(targets);
  targetsRef.current = targets;

  const key = useMemo(
    () =>
      targets
        .map((t) =>
          typeof t === 'string'
            ? t
            : `${t.src}|${t.sizes ?? ''}|${t.unoptimized ? 1 : 0}`
        )
        .join(';;'),
    [targets]
  );

  useEffect(() => {
    if (!key) return;

    const timer = window.setTimeout(() => {
      const urls = targetsRef.current
        .map((t) =>
          resolveRenderableImageUrl(
            typeof t === 'string' ? { src: t } : t
          )
        )
        .filter(Boolean);

      void warmImageList(urls, {
        pin: true,
        priority: 'auto',
        concurrency: 3,
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [key, delayMs]);
}
