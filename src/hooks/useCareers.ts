import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { careerService } from '@/services/career.service';
import type {
  AdminJobApplicationListParams,
  AdminJobOpeningListParams,
  AdminJobOpeningPayload,
  ApplicationStatus,
} from '@/types/career.types';

export const ADMIN_CAREER_JOBS_KEY = ['admin-career-jobs'] as const;
export const ADMIN_CAREER_APPLICATIONS_KEY = [
  'admin-career-applications',
] as const;

export function useAdminJobOpenings(params: AdminJobOpeningListParams = {}) {
  return useQuery({
    queryKey: [
      ...ADMIN_CAREER_JOBS_KEY,
      params.page ?? 1,
      params.search ?? '',
      params.department ?? '',
      params.location ?? '',
      params.employment_type ?? '',
      params.is_published,
      params.is_active,
      params.is_featured,
    ],
    queryFn: () => careerService.listJobs(params),
  });
}

export function useAdminJobApplications(
  params: AdminJobApplicationListParams = {}
) {
  return useQuery({
    queryKey: [
      ...ADMIN_CAREER_APPLICATIONS_KEY,
      params.page ?? 1,
      params.search ?? '',
      params.job ?? 0,
      params.status ?? '',
    ],
    queryFn: () => careerService.listApplications(params),
  });
}

export function useCareerMutations() {
  const queryClient = useQueryClient();

  const invalidateJobs = () =>
    queryClient.invalidateQueries({ queryKey: ADMIN_CAREER_JOBS_KEY });
  const invalidateApplications = () =>
    queryClient.invalidateQueries({ queryKey: ADMIN_CAREER_APPLICATIONS_KEY });

  const createJob = useMutation({
    mutationFn: (payload: AdminJobOpeningPayload) =>
      careerService.createJob(payload),
    onSuccess: () => {
      toast.success('Job opening published.');
      invalidateJobs();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create job opening.'));
    },
  });

  const updateJob = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminJobOpeningPayload>;
    }) => careerService.updateJob(id, payload),
    onSuccess: () => {
      toast.success('Job opening updated.');
      invalidateJobs();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update job opening.'));
    },
  });

  const toggleJob = useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: number;
      patch: Partial<AdminJobOpeningPayload>;
    }) => careerService.updateJob(id, patch),
    onSuccess: () => {
      toast.success('Job visibility updated.');
      invalidateJobs();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update job status.'));
    },
  });

  const deleteJob = useMutation({
    mutationFn: (id: number) => careerService.removeJob(id),
    onSuccess: () => {
      toast.success('Job opening deleted.');
      invalidateJobs();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete job opening.'));
    },
  });

  const updateApplicationStatus = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: ApplicationStatus;
    }) => careerService.updateApplicationStatus(id, status),
    onSuccess: () => {
      toast.success('Application status updated.');
      invalidateApplications();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Failed to update application status.')
      );
    },
  });

  const deleteApplication = useMutation({
    mutationFn: (id: number) => careerService.removeApplication(id),
    onSuccess: () => {
      toast.success('Application removed.');
      invalidateApplications();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete application.'));
    },
  });

  return {
    createJob,
    updateJob,
    toggleJob,
    deleteJob,
    updateApplicationStatus,
    deleteApplication,
  };
}
