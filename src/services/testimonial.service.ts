import { apiClient } from '@/lib/axios';
import { isDemoMode } from '@/lib/demo/config';
import type {
  AdminTestimonial,
  AdminTestimonialListParams,
  AdminTestimonialListResponse,
  AdminTestimonialPayload,
  AdminTestimonialSummary,
  PublicTestimonialSubmitPayload,
  PublicTestimonialSubmitResponse,
} from '@/types/testimonial.types';

function buildTestimonialFormData(
  payload: Partial<AdminTestimonialPayload>
): FormData {
  const formData = new FormData();
  if (payload.name !== undefined) formData.append('name', payload.name);
  if (payload.role !== undefined) formData.append('role', payload.role);
  if (payload.quote !== undefined) formData.append('quote', payload.quote);
  if (payload.rating !== undefined) formData.append('rating', String(payload.rating));
  if (payload.icon !== undefined) formData.append('icon', payload.icon);
  if (payload.country !== undefined) formData.append('country', payload.country);
  if (payload.column !== undefined) formData.append('column', String(payload.column));
  if (payload.source !== undefined) formData.append('source', payload.source);
  if (payload.status !== undefined) formData.append('status', payload.status);
  if (payload.display_order !== undefined) {
    formData.append('display_order', String(payload.display_order));
  }
  if (payload.is_active !== undefined) {
    formData.append('is_active', String(payload.is_active));
  }
  if (payload.avatar_file) {
    formData.append('avatar_file', payload.avatar_file);
  }
  if (payload.remove_avatar) {
    formData.append('remove_avatar', 'true');
  }
  return formData;
}

async function revalidateTestimonialsCache(): Promise<void> {
  try {
    await fetch('/api/revalidate/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: 'home', tag: 'testimonials' }),
    });
  } catch {
    // Cache tag refresh is best-effort; public route uses short/dynamic fetch.
  }
}

export const testimonialService = {
  list: async (
    params: AdminTestimonialListParams = {}
  ): Promise<AdminTestimonialListResponse> => {
    const response = await apiClient.get<AdminTestimonialListResponse>(
      '/testimonials/admin',
      {
        params: {
          page: params.page,
          search: params.search || undefined,
          column: params.column,
          source: params.source,
          status: params.status,
          country: params.country,
          is_active: params.is_active,
        },
      }
    );
    return response.data;
  },

  summary: async (): Promise<AdminTestimonialSummary> => {
    const response = await apiClient.get<AdminTestimonialSummary>(
      '/testimonials/admin/summary'
    );
    return response.data;
  },

  create: async (payload: AdminTestimonialPayload): Promise<AdminTestimonial> => {
    const body = payload.avatar_file ? buildTestimonialFormData(payload) : payload;
    const response = await apiClient.post<AdminTestimonial>(
      '/testimonials/admin',
      body
    );
    await revalidateTestimonialsCache();
    return response.data;
  },

  update: async (
    id: number,
    payload: Partial<AdminTestimonialPayload>
  ): Promise<AdminTestimonial> => {
    const body = payload.avatar_file ? buildTestimonialFormData(payload) : payload;
    const response = await apiClient.patch<AdminTestimonial>(
      `/testimonials/admin/${id}`,
      body
    );
    await revalidateTestimonialsCache();
    return response.data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/testimonials/admin/${id}`);
    await revalidateTestimonialsCache();
  },

  publicSubmit: async (
    payload: PublicTestimonialSubmitPayload
  ): Promise<PublicTestimonialSubmitResponse> => {
    if (isDemoMode()) {
      return {
        id: 999,
        status: 'pending',
        message: 'Thank you! Your review has been received (Demo Preview).',
      };
    }
    let body: FormData | PublicTestimonialSubmitPayload = payload;
    if (payload.avatar_file) {
      const formData = new FormData();
      formData.append('name', payload.name);
      formData.append('role', payload.role ?? '');
      formData.append('quote', payload.quote);
      formData.append('rating', String(payload.rating));
      if (payload.icon) formData.append('icon', payload.icon);
      if (payload.country) formData.append('country', payload.country);
      formData.append('avatar_file', payload.avatar_file);
      if (payload.website) formData.append('website', payload.website);
      body = formData;
    }

    const response = await apiClient.post<PublicTestimonialSubmitResponse>(
      '/testimonials/submit',
      body
    );
    return response.data;
  },
};
