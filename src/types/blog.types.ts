import type {
  ArticleContentBlock,
  ArticleKeyTakeawayData,
  ArticleQuickFact,
  ArticleSectionBlock,
} from '@/features/blog/types';

export type BlogCategoryIcon =
  | 'shield'
  | 'file'
  | 'stethoscope'
  | 'briefcase'
  | 'building';

export type BlogAuthorType = 'person' | 'organization';

export interface AdminBlogCategory {
  id: number;
  sequence_number: number;
  slug: string;
  name: string;
  icon_name: BlogCategoryIcon;
  is_active: boolean;
  published_posts_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminBlogPost {
  id: number;
  category: number;
  category_name: string;
  category_slug: string;
  category_icon: BlogCategoryIcon;
  sequence_number: number;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  cover_image_url: string;
  cover_image_alt: string;
  published_at: string;
  scheduled_for: string | null;
  reading_time_minutes: number;
  author_name: string;
  author_role: string;
  author_type: BlogAuthorType;
  author_bio: string;
  overview_heading: string;
  introduction: string[];
  quick_facts: ArticleQuickFact[];
  key_takeaway: Partial<ArticleKeyTakeawayData>;
  sections: ArticleSectionBlock[];
  blocks: ArticleContentBlock[];
  conclusion_heading: string;
  conclusion_content: string;
  key_takeaways: string[];
  is_featured: boolean;
  show_on_home: boolean;
  is_published: boolean;
  show_in_listing: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminBlogCategoryPayload {
  sequence_number: number;
  slug?: string;
  name: string;
  icon_name: BlogCategoryIcon;
  is_active: boolean;
}

export interface AdminBlogPostPayload {
  category: number;
  sequence_number: number;
  slug?: string;
  title: string;
  excerpt: string;
  cover_image?: File | null;
  cover_image_url?: string;
  cover_image_alt: string;
  published_at: string;
  scheduled_for?: string | null;
  reading_time_minutes: number;
  author_name: string;
  author_role: string;
  author_type: BlogAuthorType;
  author_bio: string;
  overview_heading: string;
  introduction: string[];
  quick_facts: ArticleQuickFact[];
  key_takeaway: Partial<ArticleKeyTakeawayData>;
  sections: ArticleSectionBlock[];
  blocks: ArticleContentBlock[];
  conclusion_heading: string;
  conclusion_content: string;
  key_takeaways: string[];
  is_featured: boolean;
  show_on_home?: boolean;
  is_published: boolean;
  show_in_listing?: boolean;
}

export interface AdminBlogCategoryListParams {
  search?: string;
  is_active?: boolean;
}

export interface AdminBlogPostListParams {
  search?: string;
  category?: number;
  is_published?: boolean;
  is_featured?: boolean;
}
