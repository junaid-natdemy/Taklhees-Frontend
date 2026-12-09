export interface AdminGalleryCategory {
  id: number;
  sequence_number: number;
  slug: string;
  title: string;
  description: string;
  is_active: boolean;
  published_items_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminGalleryItem {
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
  created_at: string;
  updated_at: string;
}

export interface AdminGalleryCategoryPayload {
  sequence_number: number;
  slug?: string;
  title: string;
  description: string;
  is_active: boolean;
}

export interface AdminGalleryItemPayload {
  category: number;
  sequence_number: number;
  slug?: string;
  title: string;
  alt_text: string;
  image_url?: string;
  image_file?: File | null;
  object_position: string;
  is_featured: boolean;
  is_published: boolean;
}

export interface AdminGalleryCategoryListParams {
  search?: string;
  is_active?: boolean;
}

export interface AdminGalleryItemListParams {
  search?: string;
  category?: number;
  is_published?: boolean;
  is_featured?: boolean;
}
