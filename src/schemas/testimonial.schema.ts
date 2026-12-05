import { z } from 'zod';

export const TESTIMONIAL_FIELD_LIMITS = {
  name: 60,
  role: 80,
  quoteMin: 12,
  quoteMax: 280,
} as const;

export const TESTIMONIAL_ICON_ENUM = z.enum([
  'building',
  'users',
  'award',
  'briefcase',
  'shield',
  'file-check',
  'globe',
  'landmark',
  'check-circle',
]);

export const adminTestimonialFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Client name must be at least 2 characters.')
    .max(
      TESTIMONIAL_FIELD_LIMITS.name,
      `Max ${TESTIMONIAL_FIELD_LIMITS.name} characters.`
    ),
  role: z
    .string()
    .trim()
    .max(
      TESTIMONIAL_FIELD_LIMITS.role,
      `Max ${TESTIMONIAL_FIELD_LIMITS.role} characters.`
    )
    .optional(),
  quote: z
    .string()
    .trim()
    .min(
      TESTIMONIAL_FIELD_LIMITS.quoteMin,
      `Please write at least ${TESTIMONIAL_FIELD_LIMITS.quoteMin} characters.`
    )
    .max(
      TESTIMONIAL_FIELD_LIMITS.quoteMax,
      `Review cannot exceed ${TESTIMONIAL_FIELD_LIMITS.quoteMax} characters.`
    ),
  rating: z.coerce.number().int().min(1).max(5),
  icon: TESTIMONIAL_ICON_ENUM,
  country: z.enum(['UAE', 'INDIA', 'BOTH']),
  column: z.coerce.number().int().min(1).max(3),
  status: z.enum(['pending', 'approved', 'rejected']),
  display_order: z.coerce
    .number()
    .int()
    .min(1, 'Display order must be at least 1.')
    .max(9999),
  is_active: z.boolean(),
});

export type AdminTestimonialFormValues = z.infer<typeof adminTestimonialFormSchema>;

export const publicTestimonialSubmitSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(
      TESTIMONIAL_FIELD_LIMITS.name,
      `Max ${TESTIMONIAL_FIELD_LIMITS.name} characters.`
    ),
  role: z
    .string()
    .trim()
    .max(
      TESTIMONIAL_FIELD_LIMITS.role,
      `Max ${TESTIMONIAL_FIELD_LIMITS.role} characters.`
    )
    .optional(),
  quote: z
    .string()
    .trim()
    .min(
      TESTIMONIAL_FIELD_LIMITS.quoteMin,
      `Please share at least ${TESTIMONIAL_FIELD_LIMITS.quoteMin} characters about your experience.`
    )
    .max(
      TESTIMONIAL_FIELD_LIMITS.quoteMax,
      `Review cannot exceed ${TESTIMONIAL_FIELD_LIMITS.quoteMax} characters.`
    ),
  rating: z.coerce.number().int().min(1).max(5),
  icon: TESTIMONIAL_ICON_ENUM,
  website: z.string().optional(),
});

export type PublicTestimonialSubmitValues = z.infer<
  typeof publicTestimonialSubmitSchema
>;
