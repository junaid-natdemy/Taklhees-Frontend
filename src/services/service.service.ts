import { apiClient } from '@/lib/axios';
import type {
  AdminServiceCategory,
  AdminServiceCategoryListParams,
  AdminServiceCategoryPayload,
  AdminServiceItem,
  AdminServiceItemListParams,
  AdminServiceItemPayload,
} from '@/types/service.types';

async function revalidateServicesCache(): Promise<void> {
  try {
    await fetch('/api/revalidate/services', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Non-blocking: Next.js ISR refreshes within its revalidate window
  }
}

function normalizeList<T>(data: T[] | { results?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

function buildServiceFormData(
  payload: Partial<AdminServiceItemPayload>
): FormData {
  const formData = new FormData();
  if (payload.category !== undefined) {
    formData.append('category', String(payload.category));
  }
  if (payload.sequence_number !== undefined) {
    formData.append('sequence_number', String(payload.sequence_number));
  }
  if (payload.title !== undefined) formData.append('title', payload.title);
  if (payload.slug !== undefined) formData.append('slug', payload.slug);
  if (payload.authority !== undefined) {
    formData.append('authority', payload.authority);
  }
  if (payload.summary !== undefined) {
    formData.append('summary', payload.summary);
  }
  if (payload.deliverables !== undefined) {
    formData.append('deliverables', JSON.stringify(payload.deliverables));
  }
  if (payload.required_documents !== undefined) {
    formData.append(
      'required_documents',
      JSON.stringify(payload.required_documents)
    );
  }
  if (payload.eligibility_criteria !== undefined) {
    formData.append(
      'eligibility_criteria',
      JSON.stringify(payload.eligibility_criteria)
    );
  }
  if (payload.process_steps !== undefined) {
    formData.append('process_steps', JSON.stringify(payload.process_steps));
  }
  if (payload.is_featured !== undefined) {
    formData.append('is_featured', String(payload.is_featured));
  }
  if (payload.is_published !== undefined) {
    formData.append('is_published', String(payload.is_published));
  }
  if (payload.image_file) {
    formData.append('image', payload.image_file);
  }
  return formData;
}

export const adminServicesApi = {
  listCategories: async (
    params: AdminServiceCategoryListParams = {}
  ): Promise<AdminServiceCategory[]> => {
    const response = await apiClient.get<
      AdminServiceCategory[] | { results?: AdminServiceCategory[] }
    >('/services/admin/categories/', {
      params: {
        search: params.search || undefined,
        is_active: params.is_active,
      },
    });
    return normalizeList(response.data);
  },

  createCategory: async (
    payload: AdminServiceCategoryPayload
  ): Promise<AdminServiceCategory> => {
    const response = await apiClient.post<AdminServiceCategory>(
      '/services/admin/categories/',
      payload
    );
    await revalidateServicesCache();
    return response.data;
  },

  updateCategory: async (
    id: number,
    payload: Partial<AdminServiceCategoryPayload>
  ): Promise<AdminServiceCategory> => {
    const response = await apiClient.patch<AdminServiceCategory>(
      `/services/admin/categories/${id}/`,
      payload
    );
    await revalidateServicesCache();
    return response.data;
  },

  removeCategory: async (id: number): Promise<void> => {
    await apiClient.delete(`/services/admin/categories/${id}/`);
    await revalidateServicesCache();
  },

  listServices: async (
    params: AdminServiceItemListParams = {}
  ): Promise<AdminServiceItem[]> => {
    const response = await apiClient.get<
      AdminServiceItem[] | { results?: AdminServiceItem[] }
    >('/services/admin/items/', {
      params: {
        search: params.search || undefined,
        category: params.category || undefined,
        is_published: params.is_published,
      },
    });
    return normalizeList(response.data);
  },

  createService: async (
    payload: AdminServiceItemPayload
  ): Promise<AdminServiceItem> => {
    const body = payload.image_file ? buildServiceFormData(payload) : payload;
    const response = await apiClient.post<AdminServiceItem>(
      '/services/admin/items/',
      body
    );
    await revalidateServicesCache();
    return response.data;
  },

  updateService: async (
    id: number,
    payload: Partial<AdminServiceItemPayload>
  ): Promise<AdminServiceItem> => {
    const body = payload.image_file ? buildServiceFormData(payload) : payload;
    const response = await apiClient.patch<AdminServiceItem>(
      `/services/admin/items/${id}/`,
      body
    );
    await revalidateServicesCache();
    return response.data;
  },

  removeService: async (id: number): Promise<void> => {
    await apiClient.delete(`/services/admin/items/${id}/`);
    await revalidateServicesCache();
  },

  swapFeaturedService: async (
    replaceId: number,
    withId: number
  ): Promise<void> => {
    await apiClient.post('/services/admin/items/swap-featured/', {
      replace_id: replaceId,
      with_id: withId,
    });
    await revalidateServicesCache();
  },
};
