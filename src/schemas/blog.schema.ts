import { z } from 'zod';

export const BLOG_FIELD_LIMITS = {
  categoryName: 36,
  categorySlug: 60,
  title: 140,
  slug: 140,
  excerpt: 300,
  altText: 200,
  authorName: 100,
  authorRole: 100,
  overviewHeading: 140,
  conclusionHeading: 140,
} as const;

export const BLOG_CATEGORY_ICON_OPTIONS = [
  { value: 'shield', label: 'Shield (Compliance / Permits)' },
  { value: 'file', label: 'File (Licensing / PRO)' },
  { value: 'stethoscope', label: 'Stethoscope (Healthcare)' },
  { value: 'briefcase', label: 'Briefcase (Business Setup)' },
  { value: 'building', label: 'Building (Corporate / Free Zone)' },
] as const;

export const blogCategoryFormSchema = z.object({
  sequence_number: z.coerce.number().int().min(1, 'Sequence must be 1 or more'),
  name: z
    .string()
    .trim()
    .min(2, 'Category name is required')
    .max(
      BLOG_FIELD_LIMITS.categoryName,
      `Keep under ${BLOG_FIELD_LIMITS.categoryName} characters`
    ),
  slug: z
    .string()
    .trim()
    .max(BLOG_FIELD_LIMITS.categorySlug)
    .optional()
    .or(z.literal('')),
  icon_name: z.enum(['shield', 'file', 'stethoscope', 'briefcase', 'building']),
  is_active: z.boolean(),
});

export type BlogCategoryFormValues = z.infer<typeof blogCategoryFormSchema>;

export const blogPostFormSchema = z.object({
  category: z.coerce.number().int().min(1, 'Select a category'),
  sequence_number: z.coerce.number().int().min(1),
  title: z
    .string()
    .trim()
    .min(4, 'Article title is required')
    .max(
      BLOG_FIELD_LIMITS.title,
      `Keep under ${BLOG_FIELD_LIMITS.title} characters`
    ),
  slug: z
    .string()
    .trim()
    .max(BLOG_FIELD_LIMITS.slug)
    .optional()
    .or(z.literal('')),
  excerpt: z
    .string()
    .trim()
    .min(10, 'Excerpt is required')
    .max(
      BLOG_FIELD_LIMITS.excerpt,
      `Keep under ${BLOG_FIELD_LIMITS.excerpt} characters`
    ),
  cover_image_url: z.string().trim().optional().or(z.literal('')),
  cover_image_alt: z.string().trim().max(BLOG_FIELD_LIMITS.altText),
  published_at: z.string().trim().min(4, 'Publish date is required'),
  reading_time_minutes: z.coerce.number().int().min(1).max(60).optional(),
  author_name: z.string().trim().min(2).max(BLOG_FIELD_LIMITS.authorName),
  author_role: z.string().trim().max(BLOG_FIELD_LIMITS.authorRole),
  author_type: z.enum(['person', 'organization']),
  author_bio: z.string().trim(),
  overview_heading: z.string().trim().max(BLOG_FIELD_LIMITS.overviewHeading),
  conclusion_heading: z.string().trim().max(BLOG_FIELD_LIMITS.conclusionHeading),
  conclusion_content: z.string().trim(),
  is_featured: z.boolean(),
  show_on_home: z.boolean(),
  is_published: z.boolean(),
  show_in_listing: z.boolean(),
  scheduled_for: z.string().nullable().optional(),
});

export type BlogPostFormValues = z.infer<typeof blogPostFormSchema>;
