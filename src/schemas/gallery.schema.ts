import { z } from 'zod';

export const MAX_ACTIVE_GALLERY_CATEGORIES = 6;

export const GALLERY_FIELD_LIMITS = {
  categoryTitle: 28,
  categorySlug: 48,
  categoryDescription: 140,
  itemTitle: 60,
  itemSlug: 80,
  itemAltText: 160,
} as const;

export const galleryCategoryFormSchema = z.object({
  sequence_number: z.coerce.number().int().min(1, 'Sequence must be 1 or more'),
  title: z
    .string()
    .trim()
    .min(2, 'Category title is required')
    .max(
      GALLERY_FIELD_LIMITS.categoryTitle,
      `Keep under ${GALLERY_FIELD_LIMITS.categoryTitle} characters`
    ),
  slug: z
    .string()
    .trim()
    .max(GALLERY_FIELD_LIMITS.categorySlug)
    .optional()
    .or(z.literal('')),
  description: z
    .string()
    .trim()
    .max(
      GALLERY_FIELD_LIMITS.categoryDescription,
      `Keep under ${GALLERY_FIELD_LIMITS.categoryDescription} characters`
    ),
  is_active: z.boolean(),
});

export type GalleryCategoryFormValues = z.infer<
  typeof galleryCategoryFormSchema
>;

export const galleryItemFormSchema = z.object({
  category: z.coerce.number().int().min(1, 'Select a category'),
  sequence_number: z.coerce.number().int().min(1, 'Sequence must be 1 or more'),
  title: z
    .string()
    .trim()
    .min(2, 'Photo title is required')
    .max(
      GALLERY_FIELD_LIMITS.itemTitle,
      `Keep under ${GALLERY_FIELD_LIMITS.itemTitle} characters`
    ),
  slug: z
    .string()
    .trim()
    .max(GALLERY_FIELD_LIMITS.itemSlug)
    .optional()
    .or(z.literal('')),
  alt_text: z
    .string()
    .trim()
    .max(
      GALLERY_FIELD_LIMITS.itemAltText,
      `Keep under ${GALLERY_FIELD_LIMITS.itemAltText} characters`
    ),
  image_url: z.string().trim().optional().or(z.literal('')),
  object_position: z.string().trim().min(3),
  is_featured: z.boolean(),
  is_published: z.boolean(),
});

export type GalleryItemFormValues = z.infer<typeof galleryItemFormSchema>;
