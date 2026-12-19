import {
  ALL_GALLERY_CATEGORY,
  type GalleryCategoryMeta,
  type GalleryPhotoItem,
} from '@/features/gallery/data';
import { isDemoMode } from '@/lib/demo/config';
import {
  DEMO_GALLERY_CATEGORIES,
  DEMO_GALLERY_ITEMS,
} from '@/lib/demo/content-demo';

export interface BackendGalleryCategory {
  id: number;
  sequence_number: number;
  slug: string;
  title: string;
  description: string;
  is_active: boolean;
  published_items_count: number;
}

export interface BackendGalleryItem {
  id: number;
  category: number;
  category_slug: string;
  category_title: string;
  sequence_number: number;
  slug: string;
  title: string;
  alt_text: string;
  image: string;
  image_url: string;
  object_position: string;
  is_featured: boolean;
  is_published: boolean;
}

interface PublicGalleryApiResponse {
  count: number;
  categories: BackendGalleryCategory[];
  items: BackendGalleryItem[];
}

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(
    /\/+$/,
    ''
  );

export async function getPublicGalleryData(): Promise<{
  categories: GalleryCategoryMeta[];
  items: GalleryPhotoItem[];
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    return {
      categories: DEMO_GALLERY_CATEGORIES,
      items: DEMO_GALLERY_ITEMS,
      unavailable: false,
    };
  }
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/gallery/`, {
      next: { tags: ['gallery'], revalidate: 300 },
    });

    if (!res.ok) {
      return {
        categories: [ALL_GALLERY_CATEGORY],
        items: [],
        unavailable: true,
      };
    }

    const data = (await res.json()) as PublicGalleryApiResponse;
    const rawCategories = Array.isArray(data.categories) ? data.categories : [];
    const rawItems = Array.isArray(data.items) ? data.items : [];

    const categories: GalleryCategoryMeta[] = [
      ALL_GALLERY_CATEGORY,
      ...rawCategories.map((cat) => ({
        id: cat.slug,
        title: cat.title,
        description: cat.description,
      })),
    ];

    const items: GalleryPhotoItem[] = rawItems.map((item) => ({
      id: item.slug || String(item.id),
      src: item.image || item.image_url,
      alt: item.alt_text || item.title,
      title: item.title,
      category: item.category_slug,
      objectPosition: item.object_position || '50% 35%',
      isFeatured: item.is_featured,
    }));

    return { categories, items, unavailable: false };
  } catch {
    return {
      categories: [ALL_GALLERY_CATEGORY],
      items: [],
      unavailable: true,
    };
  }
}
