import { apiClient } from '@/lib/axios';
import type {
  AdminBranch,
  AdminBranchListParams,
  AdminBranchListResponse,
  AdminBranchPayload,
} from '@/types/branch.types';

function buildBranchFormData(payload: Partial<AdminBranchPayload>): FormData {
  const formData = new FormData();
  if (payload.name !== undefined) formData.append('name', payload.name);
  if (payload.slug !== undefined) formData.append('slug', payload.slug);
  if (payload.sequence_number !== undefined) {
    formData.append('sequence_number', String(payload.sequence_number));
  }
  if (payload.country !== undefined) formData.append('country', payload.country);
  if (payload.location_label !== undefined) {
    formData.append('location_label', payload.location_label);
  }
  if (payload.description !== undefined) {
    formData.append('description', payload.description);
  }
  if (payload.phone !== undefined) formData.append('phone', payload.phone);
  if (payload.email !== undefined) formData.append('email', payload.email);
  if (payload.address !== undefined) formData.append('address', payload.address);
  if (payload.working_hours !== undefined) {
    formData.append('working_hours', payload.working_hours);
  }
  if (payload.google_maps_url !== undefined) {
    formData.append('google_maps_url', payload.google_maps_url);
  }
  if (payload.hero_image_position !== undefined) {
    formData.append('hero_image_position', payload.hero_image_position);
  }
  if (payload.image_framing !== undefined) {
    formData.append('image_framing', JSON.stringify(payload.image_framing));
  }
  if (payload.services !== undefined) {
    formData.append('services', JSON.stringify(payload.services));
  }
  if (payload.image_file) {
    formData.append('image_file', payload.image_file);
  }
  if (payload.is_featured !== undefined) {
    formData.append('is_featured', String(payload.is_featured));
  }
  if (payload.is_active !== undefined) {
    formData.append('is_active', String(payload.is_active));
  }
  return formData;
}

export const branchService = {
  list: async (
    params: AdminBranchListParams = {}
  ): Promise<AdminBranchListResponse> => {
    const response = await apiClient.get<AdminBranchListResponse>(
      '/branches/admin',
      {
        params: {
          page: params.page,
          search: params.search || undefined,
          country: params.country,
          is_featured: params.is_featured,
          is_active: params.is_active,
        },
      }
    );
    return response.data;
  },

  listAll: async (
    params: Omit<AdminBranchListParams, 'page'> = {}
  ): Promise<AdminBranch[]> => {
    const all: AdminBranch[] = [];
    let page = 1;
    // Fetch paginated results sequentially until exhausted (typically 1-2 requests)
    while (page <= 20) {
      const data = await branchService.list({ ...params, page });
      all.push(...data.results);
      if (!data.next || data.results.length === 0) break;
      page += 1;
    }
    return all;
  },

  create: async (payload: AdminBranchPayload): Promise<AdminBranch> => {
    const body = payload.image_file ? buildBranchFormData(payload) : payload;
    const response = await apiClient.post<AdminBranch>('/branches/admin', body);
    return response.data;
  },

  update: async (
    id: number,
    payload: Partial<AdminBranchPayload>
  ): Promise<AdminBranch> => {
    const body = payload.image_file ? buildBranchFormData(payload) : payload;
    const response = await apiClient.patch<AdminBranch>(
      `/branches/admin/${id}`,
      body
    );
    return response.data;
  },

  remove: async (id: number): Promise<void> => {
    await apiClient.delete(`/branches/admin/${id}`);
  },
};
