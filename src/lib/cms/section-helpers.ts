import type {
  CmsMediaValue,
  PublicPageSectionPayload,
} from '@/lib/api/pages';

export function cmsText(
  section: PublicPageSectionPayload | undefined,
  key: string,
  fallback: string
): string {
  const raw = section?.content?.[key];
  return typeof raw === 'string' && raw.trim().length > 0 ? raw : fallback;
}

export function cmsList<T extends Record<string, string>>(
  section: PublicPageSectionPayload | undefined,
  key: string,
  fallback: T[]
): T[] {
  const raw = section?.content?.[key];
  if (Array.isArray(raw) && raw.length > 0) {
    return raw as T[];
  }
  return fallback;
}

export function cmsMedia(
  section: PublicPageSectionPayload | undefined,
  slotKey: string,
  fallbackSrc: string,
  fallbackAlt: string
): CmsMediaValue {
  const entry = section?.media?.[slotKey];
  if (entry && entry.url) {
    return entry;
  }
  return {
    url: fallbackSrc,
    alt: fallbackAlt,
    zoom: 1,
    focusX: 50,
    focusY: 50,
    is_custom: false,
  };
}
