import { apiClient } from '@/lib/axios';
import type {
  AdminJobApplication,
  AdminJobApplicationListParams,
  AdminJobApplicationListResponse,
  AdminJobOpening,
  AdminJobOpeningListParams,
  AdminJobOpeningListResponse,
  AdminJobOpeningPayload,
  ApplicationStatus,
} from '@/types/career.types';

async function revalidateCareersCache(): Promise<void> {
  try {
    await fetch('/api/revalidate/careers', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Non-blocking: Next.js ISR will still refresh within its revalidate window
  }
}

export const careerService = {
  listJobs: async (
    params: AdminJobOpeningListParams = {}
  ): Promise<AdminJobOpeningListResponse> => {
    const response = await apiClient.get<AdminJobOpeningListResponse>(
      '/careers/admin/jobs/',
      {
        params: {
          page: params.page ?? 1,
          page_size: params.page_size ?? 50,
          search: params.search || undefined,
          department: params.department || undefined,
          location: params.location || undefined,
          employment_type: params.employment_type || undefined,
          is_published: params.is_published,
          is_active: params.is_active,
          is_featured: params.is_featured,
        },
      }
    );
    return response.data;
  },

  createJob: async (
    payload: AdminJobOpeningPayload
  ): Promise<AdminJobOpening> => {
    const response = await apiClient.post<AdminJobOpening>(
      '/careers/admin/jobs/',
      payload
    );
    await revalidateCareersCache();
    return response.data;
  },

  updateJob: async (
    id: number,
    payload: Partial<AdminJobOpeningPayload>
  ): Promise<AdminJobOpening> => {
    const response = await apiClient.patch<AdminJobOpening>(
      `/careers/admin/jobs/${id}/`,
      payload
    );
    await revalidateCareersCache();
    return response.data;
  },

  removeJob: async (id: number): Promise<void> => {
    await apiClient.delete(`/careers/admin/jobs/${id}/`);
    await revalidateCareersCache();
  },

  listApplications: async (
    params: AdminJobApplicationListParams = {}
  ): Promise<AdminJobApplicationListResponse> => {
    const response = await apiClient.get<AdminJobApplicationListResponse>(
      '/careers/admin/applications/',
      {
        params: {
          page: params.page ?? 1,
          page_size: params.page_size ?? 50,
          search: params.search || undefined,
          job: params.job || undefined,
          status: params.status || undefined,
        },
      }
    );
    return response.data;
  },

  updateApplicationStatus: async (
    id: number,
    status: ApplicationStatus
  ): Promise<AdminJobApplication> => {
    const response = await apiClient.patch<AdminJobApplication>(
      `/careers/admin/applications/${id}/`,
      { status }
    );
    return response.data;
  },

  removeApplication: async (id: number): Promise<void> => {
    await apiClient.delete(`/careers/admin/applications/${id}/`);
  },
};
