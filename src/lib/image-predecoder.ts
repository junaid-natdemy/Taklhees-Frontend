'use client';

const inflightPromises = new Map<string, Promise<void>>();
const pinnedDecodedCache = new Map<string, HTMLImageElement>();
const preloadedHeadLinks = new Set<string>();

const MAX_PINNED_PER_ROUTE = 75;
let swRegistered = false;

/**
 * Clears pinned active-route bitmap references when navigating between pages
 * so RAM never accumulates across multi-page sessions on low-memory devices.
 */
export function clearRoutePinnedCache(): void {
  pinnedDecodedCache.clear();
  inflightPromises.clear();
}

function ensureHeadImagePreload(src: string): void {
  if (typeof document === 'undefined' || preloadedHeadLinks.has(src)) return;
  preloadedHeadLinks.add(src);

  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = src;
  document.head.appendChild(link);
}

/**
 * Fetches and decodes a single image asynchronously into the active route cache.
 * Uses off-thread img.decode() so main-thread scrolling stays smooth on 2GB devices
 * while ensuring pixels are already ready before interactive reveals.
 */
export function warmAndDecodeImage(
  src: string,
  options: { pin?: boolean; priority?: 'high' | 'auto' } = {}
): Promise<void> {
  if (typeof window === 'undefined' || !src) return Promise.resolve();
  if (pinnedDecodedCache.has(src)) return Promise.resolve();

  const existing = inflightPromises.get(src);
  if (existing) return existing;

  const { pin = true, priority = 'auto' } = options;

  if (priority === 'high') {
    ensureHeadImagePreload(src);
  }

  const task = new Promise<void>((resolve) => {
    const img = new window.Image();
    img.decoding = 'async';
    if ('fetchPriority' in img) {
      (img as HTMLImageElement & { fetchPriority: string }).fetchPriority =
        priority === 'high' ? 'high' : 'auto';
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      inflightPromises.delete(src);
      if (pin && pinnedDecodedCache.size < MAX_PINNED_PER_ROUTE) {
        pinnedDecodedCache.set(src, img);
      }
      resolve();
    };

    const runDecode = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };

    img.onload = runDecode;
    img.onerror = finish;
    img.src = src;

    if (img.complete) {
      if (img.naturalWidth > 0) {
        runDecode();
      } else {
        finish();
      }
    }
  });

  inflightPromises.set(src, task);
  return task;
}

/**
 * Warms a bounded list of image URLs (supports both local static WebPs and
 * Next-optimized/S3 URLs) with controlled concurrency.
 */
export async function warmImageList(
  urls: readonly string[],
  options: { pin?: boolean; priority?: 'high' | 'auto'; concurrency?: number } = {}
): Promise<void> {
  const { pin = true, priority = 'auto', concurrency = 4 } = options;
  const unique = Array.from(new Set(urls.filter(Boolean)));
  if (unique.length === 0) return;

  let cursor = 0;
  const workerCount = Math.min(concurrency, unique.length);

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (cursor < unique.length) {
        const nextUrl = unique[cursor++];
        if (!nextUrl) return;
        await warmAndDecodeImage(nextUrl, { pin, priority });
      }
    })
  );
}

/**
 * Self-warming DOM scanner for whatever page is currently mounted (/ae, /in, etc.).
 * Automatically scales to unlimited pages and dynamic CMS/S3 URLs with zero static manifests.
 * - critical: waits ONLY for currently visible above-the-fold Hero images
 * - full: warms visible active-theme images top-to-bottom first, then opposite theme lazily at idle
 */
export async function warmActiveDocumentImages(
  mode: 'critical' | 'full' = 'full',
  isCancelled?: () => boolean
): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const imgs = Array.from(document.querySelectorAll('img'));
  const viewportH = window.innerHeight || 900;

  interface Candidate {
    url: string;
    top: number;
    isHighPriority: boolean;
    isHidden: boolean;
  }

  const seen = new Set<string>();
  const candidates: Candidate[] = [];

  for (const el of imgs) {
    const resolvedUrl = el.currentSrc || el.getAttribute('src') || '';
    if (!resolvedUrl || resolvedUrl.startsWith('data:') || seen.has(resolvedUrl)) {
      continue;
    }
    seen.add(resolvedUrl);

    const style = window.getComputedStyle(el);
    const hasLayoutBox = el.getClientRects().length > 0;
    const isThemeVariant = el.hasAttribute('data-theme-image');
    const parentVisible = el.parentElement
      ? el.parentElement.getClientRects().length > 0
      : false;

    const isHidden = !hasLayoutBox || style.visibility === 'hidden';
    // Skip breakpoint-hidden desktop/mobile duplicates completely on non-matching viewports
    if (isHidden && (!isThemeVariant || !parentVisible)) {
      continue;
    }

    const rect = el.getBoundingClientRect();
    const isHighPriority =
      el.getAttribute('fetchpriority') === 'high' ||
      (!isHidden && rect.top < viewportH * 1.15 && rect.bottom >= 0);

    candidates.push({
      url: resolvedUrl,
      top: rect.top,
      isHighPriority,
      isHidden,
    });
  }

  if (mode === 'critical') {
    const criticalUrls = candidates
      .filter((c) => !c.isHidden && c.isHighPriority)
      .sort((a, b) => a.top - b.top)
      .map((c) => c.url);

    await warmImageList(criticalUrls, {
      pin: true,
      priority: 'high',
      concurrency: 4,
    });
    return;
  }

  // Full mode: visible active-theme images ordered top-to-bottom first
  const visibleOrdered = candidates
    .filter((c) => !c.isHidden)
    .sort((a, b) => a.top - b.top)
    .map((c) => c.url);

  if (isCancelled?.()) return;

  await warmImageList(visibleOrdered, {
    pin: true,
    priority: 'auto',
    concurrency: 4,
  });

  if (isCancelled?.()) return;

  // Quietly decode opposite-theme variants after active scroll viewport is ready
  const hiddenThemeUrls = candidates.filter((c) => c.isHidden).map((c) => c.url);
  if (hiddenThemeUrls.length === 0) return;

  const scheduleIdle =
    typeof window.requestIdleCallback === 'function'
      ? (cb: () => void) => window.requestIdleCallback(cb, { timeout: 1500 })
      : (cb: () => void) => window.setTimeout(cb, 350);

  scheduleIdle(() => {
    if (isCancelled?.()) return;
    void warmImageList(hiddenThemeUrls, {
      pin: true,
      priority: 'auto',
      concurrency: 2,
    });
  });
}

/**
 * Registers the on-demand LRU Service Worker (/sw.js) without bulk-downloading
 * unvisited portal or sibling page assets.
 */
export function registerOnDemandImageServiceWorker(): void {
  if (typeof window === 'undefined' || swRegistered) return;
  if (!('serviceWorker' in navigator)) return;

  swRegistered = true;
  navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
    // Gracefully rely on browser HTTP cache + predecoder when SW is unavailable
  });
}
