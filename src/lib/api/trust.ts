import { isDemoMode } from '@/lib/demo/config';
import { DEMO_TRUST_DATA } from '@/lib/demo/content-demo';

export interface TrustDocumentDto {
  id: number;
  category: number;
  category_slug: string;
  category_label: string;
  title: string;
  badge_label: string;
  issuer: string;
  description: string;
  issue_date: string;
  valid_until: string;
  ref_no: string;
  image: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrustCategoryDto {
  id: number;
  slug: string;
  label: string;
  display_order: number;
  is_active: boolean;
  active_documents_count: number;
  created_at: string;
  updated_at: string;
}

export interface PublicTrustCategoryDto {
  id: number;
  slug: string;
  label: string;
  display_order: number;
  documents: TrustDocumentDto[];
}

export interface PublicTrustResponse {
  show_section: boolean;
  categories: PublicTrustCategoryDto[];
}

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export async function getPublicTrustData(): Promise<PublicTrustResponse | null> {
  if (isDemoMode()) {
    return DEMO_TRUST_DATA;
  }
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/trust/`, {
      next: {
        tags: ['pages-cms', 'pages-cms-about', 'trust-public'],
        revalidate: 300,
      },
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicTrustResponse;
  } catch {
    return null;
  }
}

export const TRUST_LIMITS = {
  maxActiveCategories: 5,
  categoryLabel: 24,
  title: 56,
  badgeLabel: 28,
  issuer: 60,
  refNo: 24,
  issueDate: 24,
  validUntil: 24,
  description: 220,
} as const;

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

async function revalidateAboutPageCache(): Promise<void> {
  try {
    await fetch('/api/revalidate/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageSlug: 'about' }),
    });
  } catch {
    // Best-effort cache revalidation
  }
}

export async function fetchAdminTrustVisibility(): Promise<{ show_section: boolean }> {
  const res = await fetch('/api/v1/trust/admin/visibility', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to fetch section visibility.'));
  }
  return (await res.json()) as { show_section: boolean };
}

export async function updateAdminTrustVisibility(
  showSection: boolean
): Promise<{ show_section: boolean }> {
  const res = await fetch('/api/v1/trust/admin/visibility', {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ show_section: showSection }),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to update section visibility.'));
  }
  const payload = (await res.json()) as { show_section: boolean };
  await revalidateAboutPageCache();
  return payload;
}

export async function fetchAdminTrustCategories(): Promise<TrustCategoryDto[]> {
  const res = await fetch('/api/v1/trust/admin/categories', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to load trust categories.'));
  }
  return (await res.json()) as TrustCategoryDto[];
}

export async function createAdminTrustCategory(payload: {
  label: string;
  display_order: number;
  is_active: boolean;
}): Promise<TrustCategoryDto> {
  const res = await fetch('/api/v1/trust/admin/categories', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to create category.'));
  }
  const data = (await res.json()) as TrustCategoryDto;
  await revalidateAboutPageCache();
  return data;
}

export async function updateAdminTrustCategory(
  id: number,
  payload: Partial<{ label: string; display_order: number; is_active: boolean }>
): Promise<TrustCategoryDto> {
  const res = await fetch(`/api/v1/trust/admin/categories/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to update category.'));
  }
  const data = (await res.json()) as TrustCategoryDto;
  await revalidateAboutPageCache();
  return data;
}

export async function deleteAdminTrustCategory(id: number): Promise<void> {
  const res = await fetch(`/api/v1/trust/admin/categories/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to delete category.'));
  }
  await revalidateAboutPageCache();
}

export async function fetchAdminTrustDocuments(
  categoryId?: number | 'all'
): Promise<TrustDocumentDto[]> {
  const qs =
    categoryId && categoryId !== 'all' ? `?category=${categoryId}` : '';
  const res = await fetch(`/api/v1/trust/admin/documents${qs}`, {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to load certificates.'));
  }
  return (await res.json()) as TrustDocumentDto[];
}

export interface TrustDocumentPayload {
  category: number;
  title: string;
  badge_label: string;
  issuer: string;
  description: string;
  issue_date: string;
  valid_until: string;
  ref_no: string;
  display_order: number;
  is_active: boolean;
  certificate_image?: File | null;
  clear_image?: boolean;
}

function buildDocumentFormData(payload: TrustDocumentPayload): FormData {
  const fd = new FormData();
  fd.append('category', String(payload.category));
  fd.append('title', payload.title.trim());
  fd.append('badge_label', payload.badge_label.trim());
  fd.append('issuer', payload.issuer.trim());
  fd.append('description', payload.description.trim());
  fd.append('issue_date', payload.issue_date.trim());
  fd.append('valid_until', payload.valid_until.trim());
  fd.append('ref_no', payload.ref_no.trim());
  fd.append('display_order', String(payload.display_order));
  fd.append('is_active', payload.is_active ? 'true' : 'false');
  if (payload.certificate_image) {
    fd.append('certificate_image', payload.certificate_image);
  }
  if (payload.clear_image) {
    fd.append('clear_image', 'true');
  }
  return fd;
}

export async function createAdminTrustDocument(
  payload: TrustDocumentPayload
): Promise<TrustDocumentDto> {
  const res = await fetch('/api/v1/trust/admin/documents', {
    method: 'POST',
    credentials: 'include',
    body: buildDocumentFormData(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to create certificate.'));
  }
  const data = (await res.json()) as TrustDocumentDto;
  await revalidateAboutPageCache();
  return data;
}

export async function updateAdminTrustDocument(
  id: number,
  payload: TrustDocumentPayload
): Promise<TrustDocumentDto> {
  const res = await fetch(`/api/v1/trust/admin/documents/${id}`, {
    method: 'PATCH',
    credentials: 'include',
    body: buildDocumentFormData(payload),
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to update certificate.'));
  }
  const data = (await res.json()) as TrustDocumentDto;
  await revalidateAboutPageCache();
  return data;
}

export async function deleteAdminTrustDocument(id: number): Promise<void> {
  const res = await fetch(`/api/v1/trust/admin/documents/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(await extractErrorMessage(res, 'Failed to delete certificate.'));
  }
  await revalidateAboutPageCache();
}
