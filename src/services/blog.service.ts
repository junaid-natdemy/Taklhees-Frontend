import { apiClient } from '@/lib/axios';
import type {
  AdminBlogCategory,
  AdminBlogCategoryListParams,
  AdminBlogCategoryPayload,
  AdminBlogPost,
  AdminBlogPostListParams,
  AdminBlogPostPayload,
} from '@/types/blog.types';

function buildBlogPostFormData(payload: Partial<AdminBlogPostPayload>): FormData {
  const formData = new FormData();
  const appendStr = (key: string, val: unknown) => {
    if (val !== undefined) formData.append(key, String(val));
  };
  const appendJson = (key: string, val: unknown) => {
    if (val !== undefined) formData.append(key, JSON.stringify(val));
  };

  appendStr('category', payload.category);
  appendStr('sequence_number', payload.sequence_number);
  appendStr('slug', payload.slug);
  appendStr('title', payload.title);
  appendStr('excerpt', payload.excerpt);
  appendStr('cover_image_url', payload.cover_image_url);
  appendStr('cover_image_alt', payload.cover_image_alt);
  appendStr('published_at', payload.published_at);
  if (payload.scheduled_for !== undefined) {
    formData.append('scheduled_for', payload.scheduled_for ?? '');
  }
  appendStr('reading_time_minutes', payload.reading_time_minutes);
  appendStr('author_name', payload.author_name);
  appendStr('author_role', payload.author_role);
  appendStr('author_type', payload.author_type);
  appendStr('author_bio', payload.author_bio);
  appendStr('overview_heading', payload.overview_heading);
  appendStr('conclusion_heading', payload.conclusion_heading);
  appendStr('conclusion_content', payload.conclusion_content);
  appendStr('is_featured', payload.is_featured);
  appendStr('show_on_home', payload.show_on_home);
  appendStr('is_published', payload.is_published);
  appendStr('show_in_listing', payload.show_in_listing);

  appendJson('introduction', payload.introduction);
  appendJson('quick_facts', payload.quick_facts);
  appendJson('key_takeaway', payload.key_takeaway);
  appendJson('sections', payload.sections);
  appendJson('blocks', payload.blocks);
  appendJson('key_takeaways', payload.key_takeaways);

  if (payload.cover_image) {
    formData.append('cover_image', payload.cover_image);
  }
  return formData;
}

export const blogService = {
  listCategories: async (
    params: AdminBlogCategoryListParams = {}
  ): Promise<AdminBlogCategory[]> => {
    const response = await apiClient.get<AdminBlogCategory[]>(
      '/blog/admin/category-list',
      {
        params: {
          search: params.search || undefined,
          is_active: params.is_active,
        },
      }
    );
    return response.data;
  },

  createCategory: async (
    payload: AdminBlogCategoryPayload
  ): Promise<AdminBlogCategory> => {
    const response = await apiClient.post<AdminBlogCategory>(
      '/blog/admin/category-list',
      payload
    );
    return response.data;
  },

  updateCategory: async (
    id: number,
    payload: Partial<AdminBlogCategoryPayload>
  ): Promise<AdminBlogCategory> => {
    const response = await apiClient.patch<AdminBlogCategory>(
      `/blog/admin/categories/${id}`,
      payload
    );
    return response.data;
  },

  removeCategory: async (id: number): Promise<void> => {
    await apiClient.delete(`/blog/admin/categories/${id}`);
  },

  listPosts: async (
    params: AdminBlogPostListParams = {}
  ): Promise<AdminBlogPost[]> => {
    const response = await apiClient.get<AdminBlogPost[]>(
      '/blog/admin/posts',
      {
        params: {
          search: params.search || undefined,
          category: params.category,
          is_published: params.is_published,
          is_featured: params.is_featured,
        },
      }
    );
    return response.data;
  },

  createPost: async (
    payload: AdminBlogPostPayload
  ): Promise<AdminBlogPost> => {
    const body = payload.cover_image
      ? buildBlogPostFormData(payload)
      : payload;
    const response = await apiClient.post<AdminBlogPost>(
      '/blog/admin/posts',
      body
    );
    return response.data;
  },

  updatePost: async (
    id: number,
    payload: Partial<AdminBlogPostPayload>
  ): Promise<AdminBlogPost> => {
    const body = payload.cover_image
      ? buildBlogPostFormData(payload)
      : payload;
    const response = await apiClient.patch<AdminBlogPost>(
      `/blog/admin/posts/${id}`,
      body
    );
    return response.data;
  },

  removePost: async (id: number): Promise<void> => {
    await apiClient.delete(`/blog/admin/posts/${id}`);
  },

  swapFeatured: async (
    replaceId: number,
    withId: number
  ): Promise<{ replaced_id: number; featured_id: number }> => {
    const response = await apiClient.post<{
      replaced_id: number;
      featured_id: number;
    }>('/blog/admin/posts/swap-featured', {
      replace_id: replaceId,
      with_id: withId,
    });
    return response.data;
  },

  swapHome: async (
    replaceId: number,
    withId: number
  ): Promise<{ swapped: boolean; replace_id: number; with_id: number }> => {
    const response = await apiClient.post<{
      swapped: boolean;
      replace_id: number;
      with_id: number;
    }>('/blog/admin/posts/swap-home', {
      replace_id: replaceId,
      with_id: withId,
    });
    return response.data;
  },

  uploadInlineImage: async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('image', file);
    const response = await apiClient.post<{ url: string }>(
      '/blog/admin/upload-image',
      fd
    );
    return response.data.url;
  },
};
