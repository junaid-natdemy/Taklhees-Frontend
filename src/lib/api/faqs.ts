import { isDemoMode } from '@/lib/demo/config';
import { getDemoFaqsData } from '@/lib/demo/content-demo';

export type FaqIconKey =
  | 'general'
  | 'company-setup'
  | 'pro-services'
  | 'visas'
  | 'documentation';

export interface FaqCategoryDto {
  id: number;
  slug: string;
  label: string;
  icon_key: FaqIconKey;
  display_order: number;
  is_active: boolean;
  active_items_count: number;
  total_items_count: number;
  created_at: string;
  updated_at: string;
}

export interface FaqItemDto {
  id: number;
  category: number;
  category_slug: string;
  category_label: string;
  question: string;
  answer: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PublicFaqCategoryDto {
  id: string;
  db_id: number;
  label: string;
  icon_key: FaqIconKey;
  display_order: number;
}

export interface PublicFaqItemDto {
  id: string;
  category: string;
  question: string;
  answer: string;
  display_order: number;
}

export interface PublicFaqResponse {
  categories: PublicFaqCategoryDto[];
  items: PublicFaqItemDto[];
}

export const FAQ_LIMITS = {
  maxActiveCategories: 5,
  minActiveItemsPerCategory: 6,
  publicPageSize: 6,
  categoryLabelMin: 2,
  categoryLabelMax: 24,
  questionMin: 10,
  questionMax: 120,
  answerMin: 20,
  answerMax: 360,
} as const;

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export async function getPublicFaqsData(): Promise<PublicFaqResponse | null> {
  if (isDemoMode()) {
    return getDemoFaqsData();
  }
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/faqs/public`, {
      next: {
        tags: ['pages-cms', 'pages-cms-home', 'faqs-public'],
        revalidate: 300,
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicFaqResponse;
  } catch {
    return null;
  }
}

async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as {
      detail?: string;
      errors?: Record<string, string[]>;
      [key: string]: unknown;
    };
    if (typeof data.detail === 'string' && data.detail) {
      return data.detail;
    }
    if (data.errors && typeof data.errors === 'object') {
      const first = Object.values(data.errors).flat()[0];
      if (typeof first === 'string' && first) return first;
    }
    for (const val of Object.values(data)) {
      if (Array.isArray(val) && typeof val[0] === 'string') {
        return val[0];
      }
    }
  } catch {
    // Ignore JSON parse errors
  }
  return fallback;
}

async function revalidateHomePageCache(): Promise<void> {
  try {
    await fetch('/api/revalidate/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageSlug: 'home' }),
    });
  } catch {
    // Best-effort cache revalidation
  }
}

function unwrapList<T>(payload: T[] | { results?: T[] }): T[] {
  if (Array.isArray(payload)) return payload;
  return payload.results ?? [];
}

export async function fetchAdminFaqCategories(): Promise<FaqCategoryDto[]> {
  const res = await fetch('/api/v1/faqs/admin/categories', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to load FAQ categories.'));
  }
  const data = (await res.json()) as FaqCategoryDto[] | { results?: FaqCategoryDto[] };
  return unwrapList(data);
}

export async function createAdminFaqCategory(payload: {
  label: string;
  icon_key: FaqIconKey;
  display_order?: number;
  is_active?: boolean;
}): Promise<FaqCategoryDto> {
  const res = await fetch('/api/v1/faqs/admin/categories', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to create FAQ category.'));
  }
  const data = (await res.json()) as FaqCategoryDto;
  await revalidateHomePageCache();
  return data;
}

export async function updateAdminFaqCategory(
  id: number,
  payload: Partial<{
    label: string;
    icon_key: FaqIconKey;
    display_order: number;
    is_active: boolean;
  }>
): Promise<FaqCategoryDto> {
  const res = await fetch(`/api/v1/faqs/admin/categories/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to update FAQ category.'));
  }
  const data = (await res.json()) as FaqCategoryDto;
  await revalidateHomePageCache();
  return data;
}

export async function deleteAdminFaqCategory(id: number): Promise<void> {
  const res = await fetch(`/api/v1/faqs/admin/categories/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to delete FAQ category.'));
  }
  await revalidateHomePageCache();
}

export async function fetchAdminFaqItems(params?: {
  category?: string;
  search?: string;
}): Promise<FaqItemDto[]> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'all') {
    query.set('category', params.category);
  }
  if (params?.search?.trim()) {
    query.set('search', params.search.trim());
  }
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const res = await fetch(`/api/v1/faqs/admin/items${suffix}`, {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to load FAQ items.'));
  }
  const data = (await res.json()) as FaqItemDto[] | { results?: FaqItemDto[] };
  return unwrapList(data);
}

export async function createAdminFaqItem(payload: {
  category: number;
  question: string;
  answer: string;
  display_order?: number;
  is_active?: boolean;
}): Promise<FaqItemDto> {
  const res = await fetch('/api/v1/faqs/admin/items', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to create FAQ item.'));
  }
  const data = (await res.json()) as FaqItemDto;
  await revalidateHomePageCache();
  return data;
}

export async function updateAdminFaqItem(
  id: number,
  payload: Partial<{
    category: number;
    question: string;
    answer: string;
    display_order: number;
    is_active: boolean;
  }>
): Promise<FaqItemDto> {
  const res = await fetch(`/api/v1/faqs/admin/items/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to update FAQ item.'));
  }
  const data = (await res.json()) as FaqItemDto;
  await revalidateHomePageCache();
  return data;
}

export async function deleteAdminFaqItem(id: number): Promise<void> {
  const res = await fetch(`/api/v1/faqs/admin/items/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to delete FAQ item.'));
  }
  await revalidateHomePageCache();
}
