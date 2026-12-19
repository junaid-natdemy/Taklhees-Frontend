import { isDemoMode } from '@/lib/demo/config';
import { DEMO_DRIFTWALL_CARDS } from '@/lib/demo/content-demo';

export interface CmsScalarFieldSchema {
  key: string;
  label: string;
  type:
    | 'text'
    | 'textarea'
    | 'url'
    | 'number'
    | 'range'
    | 'toggle'
    | 'hidden_id'
    | 'metric_select';
  max_length: number;
  required: boolean;
  hint: string;
  default: string;
}

export interface CmsRepeaterFieldSchema {
  key: string;
  label: string;
  type: 'repeater';
  max_items: number;
  min_items: number;
  item_fields: CmsScalarFieldSchema[];
  hint: string;
  default: Record<string, string>[];
  allow_add_remove?: boolean;
  per_page?: number;
  inline_image?: boolean;
  separate_media_section?: boolean;
  aspect_ratio?: string;
  default_image_src?: string;
}

export type CmsFieldSchema = CmsScalarFieldSchema | CmsRepeaterFieldSchema;

export interface CmsImageSlotSchema {
  key: string;
  label: string;
  aspect_ratio: string;
  default_src: string;
  default_alt: string;
  alt_max_length: number;
  hint: string;
  default_crop: {
    zoom: number;
    focusX: number;
    focusY: number;
  };
}

export interface CmsMediaValue {
  url: string;
  alt: string;
  zoom: number;
  focusX: number;
  focusY: number;
  is_custom: boolean;
}

export type CmsSectionContentMap = Record<
  string,
  string | Record<string, string>[]
>;

export interface CmsSectionDetail {
  section_key: string;
  title: string;
  description: string;
  display_order: number;
  fields: CmsFieldSchema[];
  image_slots: CmsImageSlotSchema[];
  content: CmsSectionContentMap;
  defaults: CmsSectionContentMap;
  media: Record<string, CmsMediaValue>;
  updated_at: string | null;
}

export interface CmsPageSummary {
  slug: string;
  title: string;
  route: string;
  description: string;
  display_order: number;
  section_count: number;
  editable_image_count: number;
  updated_at: string | null;
}

export interface CmsPageDetail {
  slug: string;
  title: string;
  route: string;
  description: string;
  updated_at: string | null;
  sections: CmsSectionDetail[];
}

export interface PublicPageSectionPayload {
  content: CmsSectionContentMap;
  media: Record<string, CmsMediaValue>;
  updated_at: string | null;
}

export interface PublicPagePayload {
  slug: string;
  route: string;
  updated_at: string | null;
  sections: Record<string, PublicPageSectionPayload>;
}

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export async function getPublicPageContent(
  slug: string
): Promise<PublicPagePayload | null> {
  if (isDemoMode()) {
    return null;
  }
  try {
    const res = await fetch(
      `${getDjangoOrigin()}/api/v1/pages/public/${encodeURIComponent(slug)}/`,
      {
        next: { tags: ['pages-cms', `pages-cms-${slug}`], revalidate: 3600 },
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as PublicPagePayload;
  } catch {
    return null;
  }
}

export async function fetchAdminPageCards(): Promise<CmsPageSummary[]> {
  const res = await fetch('/api/v1/pages/admin/', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error('Failed to load CMS page cards.');
  }
  const data = (await res.json()) as { pages: CmsPageSummary[] };
  return data.pages ?? [];
}

export async function fetchAdminPageDetail(
  pageSlug: string
): Promise<CmsPageDetail> {
  const res = await fetch(
    `/api/v1/pages/admin/${encodeURIComponent(pageSlug)}/`,
    {
      credentials: 'include',
      cache: 'no-store',
    }
  );
  if (!res.ok) {
    throw new Error('Failed to load page sections.');
  }
  return (await res.json()) as CmsPageDetail;
}

export async function saveAdminPageSection(
  pageSlug: string,
  sectionKey: string,
  formData: FormData
): Promise<CmsSectionDetail> {
  const res = await fetch(
    `/api/v1/pages/admin/${encodeURIComponent(pageSlug)}/sections/${encodeURIComponent(sectionKey)}/`,
    {
      method: 'PATCH',
      credentials: 'include',
      body: formData,
    }
  );
  const payload = await res.json();
  if (!res.ok) {
    const errors = (payload as { errors?: Record<string, string[]> }).errors;
    const firstError = errors
      ? Object.values(errors).flat()[0]
      : 'Unable to save section.';
    throw new Error(firstError || 'Unable to save section.');
  }
  await fetch('/api/revalidate/pages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: pageSlug }),
  }).catch(() => undefined);
  return payload as CmsSectionDetail;
}

export async function resetAdminPageSection(
  pageSlug: string,
  sectionKey: string
): Promise<CmsSectionDetail> {
  const res = await fetch(
    `/api/v1/pages/admin/${encodeURIComponent(pageSlug)}/sections/${encodeURIComponent(sectionKey)}/reset/`,
    {
      method: 'POST',
      credentials: 'include',
    }
  );
  if (!res.ok) {
    throw new Error('Failed to reset section to defaults.');
  }
  const payload = (await res.json()) as CmsSectionDetail;
  await fetch('/api/revalidate/pages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: pageSlug }),
  }).catch(() => undefined);
  return payload;
}

export interface PublicDriftWallItem {
  id: number;
  column_index: number;
  sequence_number: number;
  image: string;
  title?: string;
  category?: string;
  tone?: 'emerald' | 'gold' | 'crimson';
  href?: string;
  featured?: boolean;
}

export async function getPublicDriftWallCards(): Promise<PublicDriftWallItem[]> {
  if (isDemoMode()) {
    return DEMO_DRIFTWALL_CARDS;
  }
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/pages/driftwall/`, {
      next: { tags: ['pages'], revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as PublicDriftWallItem[];
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
