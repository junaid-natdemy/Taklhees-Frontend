'use client';

import * as React from 'react';

const STORAGE_KEY = 'takhlees_blog_read_history_v1';
const UPDATE_EVENT = 'takhlees:blog-read-updated';

function readHistoryMap(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, number>;
    }
  } catch {
    // Ignore storage read errors (e.g. private browsing restrictions)
  }
  return {};
}

function recordArticleRead(slug: string): number {
  const now = Date.now();
  if (typeof window === 'undefined' || !slug) return now;
  try {
    const map = readHistoryMap();
    map[slug] = now;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(UPDATE_EVENT, { detail: { slug } }));
  } catch {
    // Ignore storage write errors
  }
  return now;
}

export function formatRelativeReadTime(
  readAtMs: number,
  nowMs: number
): string {
  const diffMs = Math.max(0, nowMs - readAtMs);
  const minuteMs = 60_000;
  const hourMs = 3_600_000;
  const dayMs = 86_400_000;
  const monthMs = 2_592_000_000; // 30 days
  const yearMs = 31_536_000_000; // 365 days

  if (diffMs < minuteMs) {
    return 'Just now read';
  }
  if (diffMs < hourMs) {
    return `${Math.floor(diffMs / minuteMs)}m ago read`;
  }
  if (diffMs < dayMs) {
    return `${Math.floor(diffMs / hourMs)}h ago read`;
  }
  if (diffMs < monthMs) {
    return `${Math.floor(diffMs / dayMs)}d ago read`;
  }
  if (diffMs < yearMs) {
    return `${Math.floor(diffMs / monthMs)}mo ago read`;
  }
  return `${Math.floor(diffMs / yearMs)}y ago read`;
}

export interface ArticleReadStatusProps {
  slug: string;
  fallbackMinutes?: number;
  markReadOnMount?: boolean;
  className?: string;
}

export function ArticleReadStatus({
  slug,
  fallbackMinutes = 0,
  markReadOnMount = false,
  className,
}: ArticleReadStatusProps) {
  const [readAt, setReadAt] = React.useState<number | null>(null);
  const [nowMs, setNowMs] = React.useState<number>(() => Date.now());

  React.useEffect(() => {
    if (!slug) return;

    if (markReadOnMount) {
      const ts = recordArticleRead(slug);
      setReadAt(ts);
      setNowMs(ts);
    } else {
      const map = readHistoryMap();
      setReadAt(typeof map[slug] === 'number' ? map[slug] : null);
      setNowMs(Date.now());
    }

    const sync = () => {
      const map = readHistoryMap();
      setReadAt(typeof map[slug] === 'number' ? map[slug] : null);
      setNowMs(Date.now());
    };

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);

    window.addEventListener('storage', sync);
    window.addEventListener(UPDATE_EVENT, sync);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('storage', sync);
      window.removeEventListener(UPDATE_EVENT, sync);
    };
  }, [slug, markReadOnMount]);

  const label =
    readAt !== null
      ? formatRelativeReadTime(readAt, nowMs)
      : fallbackMinutes > 0
        ? `${fallbackMinutes} min read`
        : '';

  if (!label) return null;

  return <span className={className}>{label}</span>;
}
