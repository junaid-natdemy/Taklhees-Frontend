import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { galleryService } from '@/services/gallery.service';
import type {
  AdminGalleryCategoryListParams,
  AdminGalleryCategoryPayload,
  AdminGalleryItemListParams,
  AdminGalleryItemPayload,
} from '@/types/gallery.types';

export const ADMIN_GALLERY_CATEGORIES_KEY = [
  'admin-gallery-categories',
] as const;
export const ADMIN_GALLERY_ITEMS_KEY = ['admin-gallery-items'] as const;

async function triggerGalleryRevalidation() {
  try {
    await fetch('/api/revalidate/gallery', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Revalidation best-effort
  }
}

export function useAdminGalleryCategories(
  params: AdminGalleryCategoryListParams = {}
) {
  return useQuery({
    queryKey: [
      ...ADMIN_GALLERY_CATEGORIES_KEY,
      params.search ?? '',
      params.is_active,
    ],
    queryFn: () => galleryService.listCategories(params),
  });
}

export function useAdminGalleryItems(params: AdminGalleryItemListParams = {}) {
  return useQuery({
    queryKey: [
      ...ADMIN_GALLERY_ITEMS_KEY,
      params.search ?? '',
      params.category ?? '',
      params.is_published,
      params.is_featured,
    ],
    queryFn: () => galleryService.listItems(params),
  });
}

export function useGalleryMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    void queryClient.invalidateQueries({
      queryKey: ADMIN_GALLERY_CATEGORIES_KEY,
    });
    void queryClient.invalidateQueries({ queryKey: ADMIN_GALLERY_ITEMS_KEY });
    void triggerGalleryRevalidation();
  };

  const createCategory = useMutation({
    mutationFn: (payload: AdminGalleryCategoryPayload) =>
      galleryService.createCategory(payload),
    onSuccess: () => {
      toast.success('Gallery category created.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not create category.'));
    },
  });

  const updateCategory = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminGalleryCategoryPayload>;
    }) => galleryService.updateCategory(id, payload),
    onSuccess: () => {
      toast.success('Gallery category updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update category.'));
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id: number) => galleryService.removeCategory(id),
    onSuccess: () => {
      toast.success('Gallery category deleted.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not delete category.'));
    },
  });

  const createItem = useMutation({
    mutationFn: (payload: AdminGalleryItemPayload) =>
      galleryService.createItem(payload),
    onSuccess: () => {
      toast.success('Gallery photo added.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not add gallery photo.'));
    },
  });

  const updateItem = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminGalleryItemPayload>;
    }) => galleryService.updateItem(id, payload),
    onSuccess: () => {
      toast.success('Gallery photo updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update gallery photo.'));
    },
  });

  const deleteItem = useMutation({
    mutationFn: (id: number) => galleryService.removeItem(id),
    onSuccess: () => {
      toast.success('Gallery photo deleted.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not delete gallery photo.'));
    },
  });

  const swapFeatured = useMutation({
    mutationFn: ({
      replaceId,
      withId,
    }: {
      replaceId: number;
      withId: number;
    }) => galleryService.swapFeatured(replaceId, withId),
    onSuccess: () => {
      toast.success('Hero Featured photo swapped (8/8 maintained).');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not swap featured photo.'));
    },
  });

  return {
    createCategory,
    updateCategory,
    deleteCategory,
    createItem,
    updateItem,
    deleteItem,
    swapFeatured,
  };
}
