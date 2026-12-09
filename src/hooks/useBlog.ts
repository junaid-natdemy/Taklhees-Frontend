import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/axios';
import { blogService } from '@/services/blog.service';
import type {
  AdminBlogCategoryListParams,
  AdminBlogCategoryPayload,
  AdminBlogPostListParams,
  AdminBlogPostPayload,
} from '@/types/blog.types';

export const ADMIN_BLOG_CATEGORIES_KEY = ['admin-blog-categories'] as const;
export const ADMIN_BLOG_POSTS_KEY = ['admin-blog-posts'] as const;

async function triggerBlogRevalidation() {
  try {
    await fetch('/api/revalidate/blog', {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // Revalidation best-effort
  }
}

export function useAdminBlogCategories(
  params: AdminBlogCategoryListParams = {}
) {
  return useQuery({
    queryKey: [
      ...ADMIN_BLOG_CATEGORIES_KEY,
      params.search ?? '',
      params.is_active,
    ],
    queryFn: () => blogService.listCategories(params),
  });
}

export function useAdminBlogPosts(params: AdminBlogPostListParams = {}) {
  return useQuery({
    queryKey: [
      ...ADMIN_BLOG_POSTS_KEY,
      params.search ?? '',
      params.category ?? '',
      params.is_published,
      params.is_featured,
    ],
    queryFn: () => blogService.listPosts(params),
  });
}

export function useBlogMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ADMIN_BLOG_CATEGORIES_KEY });
    void queryClient.invalidateQueries({ queryKey: ADMIN_BLOG_POSTS_KEY });
    void triggerBlogRevalidation();
  };

  const createCategory = useMutation({
    mutationFn: (payload: AdminBlogCategoryPayload) =>
      blogService.createCategory(payload),
    onSuccess: () => {
      toast.success('Blog category created.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not create blog category.'));
    },
  });

  const updateCategory = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminBlogCategoryPayload>;
    }) => blogService.updateCategory(id, payload),
    onSuccess: () => {
      toast.success('Blog category updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update blog category.'));
    },
  });

  const deleteCategory = useMutation({
    mutationFn: (id: number) => blogService.removeCategory(id),
    onSuccess: () => {
      toast.success('Blog category deleted.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not delete blog category.'));
    },
  });

  const createPost = useMutation({
    mutationFn: (payload: AdminBlogPostPayload) => blogService.createPost(payload),
    onSuccess: () => {
      toast.success('Blog article published.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not create blog article.'));
    },
  });

  const updatePost = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<AdminBlogPostPayload>;
    }) => blogService.updatePost(id, payload),
    onSuccess: () => {
      toast.success('Blog article updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not update blog article.'));
    },
  });

  const deletePost = useMutation({
    mutationFn: (id: number) => blogService.removePost(id),
    onSuccess: () => {
      toast.success('Blog article deleted.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Could not delete blog article.'));
    },
  });

  const swapFeatured = useMutation({
    mutationFn: ({
      replaceId,
      withId,
    }: {
      replaceId: number;
      withId: number;
    }) => blogService.swapFeatured(replaceId, withId),
    onSuccess: () => {
      toast.success('Featured Insight swapped.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Could not swap Featured Insight.')
      );
    },
  });

  const swapHome = useMutation({
    mutationFn: ({
      replaceId,
      withId,
    }: {
      replaceId: number;
      withId: number;
    }) => blogService.swapHome(replaceId, withId),
    onSuccess: () => {
      toast.success('Home Page Journal updated.');
      invalidateAll();
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Could not swap Home Page article.')
      );
    },
  });

  return {
    createCategory,
    updateCategory,
    deleteCategory,
    createPost,
    updatePost,
    deletePost,
    swapFeatured,
    swapHome,
  };
}
