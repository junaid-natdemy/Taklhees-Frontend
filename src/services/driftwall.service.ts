import { apiClient } from '@/lib/axios';
import type {
  AdminDriftWallCard,
  AdminDriftWallUpdatePayload,
} from '@/types/driftwall.types';

function buildDriftWallFormData(
  payload: AdminDriftWallUpdatePayload
): FormData {
  const formData = new FormData();
  if (payload.sequence_number !== undefined) {
    formData.append('sequence_number', String(payload.sequence_number));
  }
  if (payload.title !== undefined) {
    formData.append('title', payload.title);
  }
  if (payload.category_caption !== undefined) {
    formData.append('category_caption', payload.category_caption);
  }
  if (payload.tone !== undefined) {
    formData.append('tone', payload.tone);
  }
  if (payload.target_href !== undefined) {
    formData.append('target_href', payload.target_href);
  }
  if (payload.is_active !== undefined) {
    formData.append('is_active', String(payload.is_active));
  }
  if (payload.image) {
    formData.append('image', payload.image);
  }
  return formData;
}

export const driftWallService = {
  listCards: async (): Promise<AdminDriftWallCard[]> => {
    const response = await apiClient.get<AdminDriftWallCard[]>(
      '/pages/admin/driftwall'
    );
    return response.data;
  },

  updateCard: async (
    id: number,
    payload: AdminDriftWallUpdatePayload
  ): Promise<AdminDriftWallCard> => {
    const body = payload.image ? buildDriftWallFormData(payload) : payload;
    const response = await apiClient.patch<AdminDriftWallCard>(
      `/pages/admin/driftwall/${id}`,
      body
    );
    return response.data;
  },
};
