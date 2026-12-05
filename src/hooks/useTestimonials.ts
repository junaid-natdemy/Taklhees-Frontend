import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { testimonialService } from '@/services/testimonial.service';
import type {
  AdminTestimonialListParams,
  AdminTestimonialPayload,
} from '@/types/testimonial.types';

export const ADMIN_TESTIMONIALS_QUERY_KEY = ['admin-testimonials'] as const;
export const ADMIN_TESTIMONIALS_SUMMARY_KEY = [
  'admin-testimonials-summary',
] as const;

export function useAdminTestimonials(params: AdminTestimonialListParams = {}) {
  return useQuery({
    queryKey: [
      ...ADMIN_TESTIMONIALS_QUERY_KEY,
      params.page ?? 1,
      params.search ?? '',
      params.column ?? 'all',
      params.source ?? 'all',
      params.status ?? 'all',
      params.country ?? 'all',
      params.is_active,
    ],
    queryFn: () => testimonialService.list(params),
    refetchInterval: 30 * 1000,
    refetchIntervalInBackground: false,
  });
}

export function useAdminTestimonialSummary() {
  return useQuery({
    queryKey: ADMIN_TESTIMONIALS_SUMMARY_KEY,
    queryFn: () => testimonialService.summary(),
    refetchInterval: 30 * 1000,
    refetchIntervalInBackground: false,
  });
}

export function useTestimonialMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ADMIN_TESTIMONIALS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: ADMIN_TESTIMONIALS_SUMMARY_KEY });
  };

  const createTestimonial = useMutation({
    mutationFn: (payload: AdminTestimonialPayload) =>
      testimonialService.create(payload),
    onSuccess: () => {
      toast.success('Success story added.');
      invalidate();
    },
  });

  const updateTestimonial = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminTestimonialPayload>;
    }) => testimonialService.update(id, payload),
    onSuccess: () => {
      invalidate();
    },
  });

  const quickModerateTestimonial = useMutation({
    mutationFn: ({
      id,
      patch,
      message,
    }: {
      id: number;
      patch: Partial<AdminTestimonialPayload>;
      message?: string;
    }) =>
      testimonialService.update(id, patch).then((data) => ({ data, message })),
    onSuccess: ({ message }) => {
      toast.success(message || 'Success story updated.');
      invalidate();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Failed to update success story.')
      );
    },
  });

  const deleteTestimonial = useMutation({
    mutationFn: (id: number) => testimonialService.remove(id),
    onSuccess: () => {
      toast.success('Success story deleted.');
      invalidate();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Failed to delete success story.')
      );
    },
  });

  return {
    createTestimonial,
    updateTestimonial,
    quickModerateTestimonial,
    deleteTestimonial,
  };
}
