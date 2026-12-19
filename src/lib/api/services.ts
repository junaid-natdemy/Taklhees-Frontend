import { isDemoMode } from '@/lib/demo/config';
import {
  DEMO_SERVICE_CATEGORIES,
  getDemoFeaturedServices,
  getDemoServiceCategoryBySlug,
} from '@/lib/demo/services-demo';

export interface ServiceCategoryItem {
  id: number;
  sequence_number: number;
  slug: string;
  name: string;
  short_tab_label: string;
  description: string;
  icon_name: string;
  landmark_motif: string;
  search_keywords: string;
  published_services_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequirementDoc {
  name: string;
  mandatory?: boolean;
  note?: string;
}

export interface ServiceProcessStep {
  title: string;
  description?: string;
}

export interface ServiceItemRecord {
  id: number;
  category: number;
  sequence_number: number;
  slug: string;
  title: string;
  authority: string;
  summary: string;
  deliverables: string[];
  required_documents?: ServiceRequirementDoc[];
  eligibility_criteria?: string[];
  process_steps?: ServiceProcessStep[];
  thumbnail?: string | null;
  image?: string | null;
  is_featured?: boolean;
  is_published: boolean;
  category_slug?: string;
  category_name?: string;
  category_icon?: string;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategoryDetail extends ServiceCategoryItem {
  services: ServiceItemRecord[];
}

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(
    /\/+$/,
    ''
  );

export async function getPublicServiceCategories(): Promise<{
  categories: ServiceCategoryItem[];
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    return { categories: DEMO_SERVICE_CATEGORIES, unavailable: false };
  }
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/services/categories/`, {
      next: { tags: ['services'], revalidate: 3600 },
    });
    if (!res.ok) return { categories: [], unavailable: true };
    const data = (await res.json()) as {
      count?: number;
      categories?: ServiceCategoryItem[];
    };
    const categories = Array.isArray(data?.categories) ? data.categories : [];
    return { categories, unavailable: false };
  } catch {
    return { categories: [], unavailable: true };
  }
}

export async function getPublicServiceCategory(slug: string): Promise<{
  category: ServiceCategoryDetail | null;
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    return {
      category: getDemoServiceCategoryBySlug(slug),
      unavailable: false,
    };
  }
  try {
    const res = await fetch(
      `${getDjangoOrigin()}/api/v1/services/categories/${encodeURIComponent(slug)}/`,
      { next: { tags: ['services', `services-${slug}`], revalidate: 3600 } }
    );
    if (res.status === 404) return { category: null, unavailable: false };
    if (!res.ok) return { category: null, unavailable: true };
    const category = (await res.json()) as ServiceCategoryDetail;
    return { category, unavailable: false };
  } catch {
    return { category: null, unavailable: true };
  }
}

export async function getPublicServiceDetail(
  categorySlug: string,
  serviceSlug: string
): Promise<{
  category: ServiceCategoryDetail | null;
  service: ServiceItemRecord | null;
  unavailable: boolean;
}> {
  const { category, unavailable } = await getPublicServiceCategory(categorySlug);
  if (unavailable || !category) {
    return { category: null, service: null, unavailable };
  }
  const service =
    category.services.find((item) => item.slug === serviceSlug) ?? null;
  return { category, service, unavailable: false };
}

export async function getPublicFeaturedServices(): Promise<ServiceItemRecord[]> {
  if (isDemoMode()) {
    return getDemoFeaturedServices().slice(0, 4);
  }
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/services/featured/`, {
      next: { tags: ['services', 'pages-cms-home'], revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as
      | ServiceItemRecord[]
      | { results?: ServiceItemRecord[] };
    if (Array.isArray(data)) return data.slice(0, 4);
    if (data && Array.isArray(data.results)) return data.results.slice(0, 4);
    return [];
  } catch {
    return [];
  }
}
