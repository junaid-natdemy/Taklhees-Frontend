import { apiClient } from '@/lib/axios';
import type { AdminLoginValues } from '@/schemas/auth.schema';
import type { LoginResponse, MeResponse } from '@/types/auth.types';

export const authService = {
  login: async (data: AdminLoginValues): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/accounts/login', {
      email: data.email,
      password: data.password,
    });
    return response.data;
  },

  logout: async (): Promise<{ ok: boolean }> => {
    const response = await apiClient.post<{ ok: boolean }>('/accounts/logout');
    return response.data;
  },

  refresh: async (): Promise<{ ok: boolean; access: string }> => {
    const response = await apiClient.post<{ ok: boolean; access: string }>(
      '/accounts/refresh',
      {}
    );
    return response.data;
  },

  me: async (): Promise<MeResponse> => {
    const response = await apiClient.get<MeResponse>('/accounts/me');
    return response.data;
  },
};
