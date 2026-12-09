import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { adminServicesApi } from '@/services/service.service';
import type {
  AdminServiceCategoryListParams,
  AdminServiceCategoryPayload,
  AdminServiceItemListParams,
  AdminServiceItemPayload,
} from '@/types/service.types';

export const ADMIN_SERVICE_CATEGORIES_KEY = [
  'admin-service-categories',
] as const;
export const ADMIN_SERVICE_ITEMS_KEY = ['admin-service-items'] as const;

export function useAdminServiceCategories(
  params: AdminServiceCategoryListParams = {}
) {
  return useQuery({
    queryKey: [
      ...ADMIN_SERVICE_CATEGORIES_KEY,
      params.search ?? '',
      params.is_active,
    ],
    queryFn: () => adminServicesApi.listCategories(params),
  });
}

export function useAdminServiceItems(params: AdminServiceItemListParams = {}) {
  return useQuery({
    queryKey: [
      ...ADMIN_SERVICE_ITEMS_KEY,
      params.search ?? '',
      params.category ?? 0,
      params.is_published,
    ],
    queryFn: () => adminServicesApi.listServices(params),
  });
}

export function useServiceMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ADMIN_SERVICE_CATEGORIES_KEY });
    queryClient.invalidateQueries({ queryKey: ADMIN_SERVICE_ITEMS_KEY });
  };

  const createCategory = useMutation({
    mutationFn: (payload: AdminServiceCategoryPayload) =>
      adminServicesApi.createCategory(payload),
    onSuccess: () => {
      toast.success('Service category created.');
      invalidateAll();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create category.'));
    },
  });

  const updateCategory = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminServiceCategoryPayload>;
    }) => adminServicesApi.updateCategory(id, payload),
    onSuccess: () => {
      toast.success('Service category updated.');
      invalidateAll();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update category.'));
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id: number) => adminServicesApi.removeCategory(id),
    onSuccess: () => {
      toast.success('Service category deleted.');
      invalidateAll();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete category.'));
    },
  });

  const createService = useMutation({
    mutationFn: (payload: AdminServiceItemPayload) =>
      adminServicesApi.createService(payload),
    onSuccess: () => {
      toast.success('Service published.');
      invalidateAll();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to create service.'));
    },
  });

  const updateService = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminServiceItemPayload>;
    }) => adminServicesApi.updateService(id, payload),
    onSuccess: () => {
      toast.success('Service updated.');
      invalidateAll();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update service.'));
    },
  });

  const deleteService = useMutation({
    mutationFn: (id: number) => adminServicesApi.removeService(id),
    onSuccess: () => {
      toast.success('Service deleted.');
      invalidateAll();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete service.'));
    },
  });

  const swapFeaturedService = useMutation({
    mutationFn: ({
      replaceId,
      withId,
    }: {
      replaceId: number;
      withId: number;
    }) => adminServicesApi.swapFeaturedService(replaceId, withId),
    onSuccess: () => {
      toast.success('Home Page featured services updated (4/4).');
      invalidateAll();
    },
    onError: (error) => {
      toast.error(
        getApiErrorMessage(error, 'Failed to swap featured service.')
      );
    },
  });

  return {
    createCategory,
    updateCategory,
    deleteCategory,
    createService,
    updateService,
    deleteService,
    swapFeaturedService,
  };
}
