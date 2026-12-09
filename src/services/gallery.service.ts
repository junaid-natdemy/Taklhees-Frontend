import { apiClient } from '@/lib/axios';
import type {
  AdminGalleryCategory,
  AdminGalleryCategoryListParams,
  AdminGalleryCategoryPayload,
  AdminGalleryItem,
  AdminGalleryItemListParams,
  AdminGalleryItemPayload,
} from '@/types/gallery.types';

function buildGalleryItemFormData(
  payload: Partial<AdminGalleryItemPayload>
): FormData {
  const formData = new FormData();
  if (payload.category !== undefined) {
    formData.append('category', String(payload.category));
  }
  if (payload.sequence_number !== undefined) {
    formData.append('sequence_number', String(payload.sequence_number));
  }
  if (payload.slug !== undefined) {
    formData.append('slug', payload.slug);
  }
  if (payload.title !== undefined) {
    formData.append('title', payload.title);
  }
  if (payload.alt_text !== undefined) {
    formData.append('alt_text', payload.alt_text);
  }
  if (payload.image_url !== undefined) {
    formData.append('image_url', payload.image_url);
  }
  if (payload.object_position !== undefined) {
    formData.append('object_position', payload.object_position);
  }
  if (payload.is_featured !== undefined) {
    formData.append('is_featured', String(payload.is_featured));
  }
  if (payload.is_published !== undefined) {
    formData.append('is_published', String(payload.is_published));
  }
  if (payload.image_file) {
    formData.append('image_file', payload.image_file);
  }
  return formData;
}

export const galleryService = {
  listCategories: async (
    params: AdminGalleryCategoryListParams = {}
  ): Promise<AdminGalleryCategory[]> => {
    const response = await apiClient.get<AdminGalleryCategory[]>(
      '/gallery/admin/category-list',
      {
        params: {
          search: params.search || undefined,
          is_active: params.is_active,
        },
      }
    );
    return response.data;
  },

  createCategory: async (
    payload: AdminGalleryCategoryPayload
  ): Promise<AdminGalleryCategory> => {
    const response = await apiClient.post<AdminGalleryCategory>(
      '/gallery/admin/category-list',
      payload
    );
    return response.data;
  },

  updateCategory: async (
    id: number,
    payload: Partial<AdminGalleryCategoryPayload>
  ): Promise<AdminGalleryCategory> => {
    const response = await apiClient.patch<AdminGalleryCategory>(
      `/gallery/admin/categories/${id}`,
      payload
    );
    return response.data;
  },

  removeCategory: async (id: number): Promise<void> => {
    await apiClient.delete(`/gallery/admin/categories/${id}`);
  },

  listItems: async (
    params: AdminGalleryItemListParams = {}
  ): Promise<AdminGalleryItem[]> => {
    const response = await apiClient.get<AdminGalleryItem[]>(
      '/gallery/admin/photos',
      {
        params: {
          search: params.search || undefined,
          category: params.category,
          is_published: params.is_published,
          is_featured: params.is_featured,
        },
      }
    );
    return response.data;
  },

  createItem: async (
    payload: AdminGalleryItemPayload
  ): Promise<AdminGalleryItem> => {
    const body = payload.image_file
      ? buildGalleryItemFormData(payload)
      : payload;
    const response = await apiClient.post<AdminGalleryItem>(
      '/gallery/admin/photos',
      body
    );
    return response.data;
  },

  updateItem: async (
    id: number,
    payload: Partial<AdminGalleryItemPayload>
  ): Promise<AdminGalleryItem> => {
    const body = payload.image_file
      ? buildGalleryItemFormData(payload)
      : payload;
    const response = await apiClient.patch<AdminGalleryItem>(
      `/gallery/admin/items/${id}`,
      body
    );
    return response.data;
  },

  removeItem: async (id: number): Promise<void> => {
    await apiClient.delete(`/gallery/admin/items/${id}`);
  },

  swapFeatured: async (replaceId: number, withId: number): Promise<void> => {
    await apiClient.post('/gallery/admin/photos/swap-featured', {
      replace_id: replaceId,
      with_id: withId,
    });
  },
};
