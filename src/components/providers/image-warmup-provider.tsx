'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import {
  clearRoutePinnedCache,
  registerOnDemandImageServiceWorker,
  warmActiveDocumentImages,
} from '@/lib/image-predecoder';

/**
 * Self-warming image lifecycle manager mounted once at app root.
 * Registers the on-demand LRU Service Worker and warms active-page images
 * top-to-bottom after route entry, clearing previous route bitmaps on
 * navigation to prevent RAM buildup on low-memory devices.
 */
export function ImageWarmupProvider() {
  const pathname = usePathname();
  const isInitialMount = useRef(true);

  useEffect(() => {
    registerOnDemandImageServiceWorker();
  }, []);

  useEffect(() => {
    let cancelled = false;

    if (isInitialMount.current) {
      isInitialMount.current = false;
    } else {
      clearRoutePinnedCache();
    }

    // Yield one animation frame so active Hero/LCP renders before warming lower sections
    const rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      void warmActiveDocumentImages('full', () => cancelled);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return null;
}
