import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { branchService } from '@/services/branch.service';
import type {
  AdminBranchListParams,
  AdminBranchPayload,
} from '@/types/branch.types';

export const ADMIN_BRANCHES_QUERY_KEY = ['admin-branches'] as const;

export function useAdminBranches(params: AdminBranchListParams = {}) {
  return useQuery({
    queryKey: [
      ...ADMIN_BRANCHES_QUERY_KEY,
      params.page ?? 1,
      params.search ?? '',
      params.is_featured,
      params.is_active,
      params.country,
    ],
    queryFn: () => branchService.list(params),
  });
}

export function useAdminAllBranches(
  params: Omit<AdminBranchListParams, 'page'> = {}
) {
  return useQuery({
    queryKey: [
      ...ADMIN_BRANCHES_QUERY_KEY,
      'all',
      params.search ?? '',
      params.is_featured,
      params.is_active,
      params.country,
    ],
    queryFn: () => branchService.listAll(params),
  });
}

export function useBranchMutations() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ADMIN_BRANCHES_QUERY_KEY });

  const createBranch = useMutation({
    mutationFn: (payload: AdminBranchPayload) => branchService.create(payload),
    onSuccess: () => {
      toast.success('Branch created.');
      invalidate();
    },
  });

  const updateBranch = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminBranchPayload>;
    }) => branchService.update(id, payload),
    onSuccess: () => {
      invalidate();
    },
  });

  const toggleBranch = useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: number;
      patch: Partial<AdminBranchPayload>;
    }) => branchService.update(id, patch),
    onSuccess: () => {
      toast.success('Branch updated.');
      invalidate();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update branch.'));
    },
  });

  const deleteBranch = useMutation({
    mutationFn: (id: number) => branchService.remove(id),
    onSuccess: () => {
      toast.success('Branch deleted.');
      invalidate();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete branch.'));
    },
  });

  return {
    createBranch,
    updateBranch,
    toggleBranch,
    deleteBranch,
  };
}
