import { z } from 'zod';

export const BRANCH_FIELD_LIMITS = {
  name: 80,
  location_label: 80,
  description: 280,
  address: 220,
  phone: 30,
  email: 120,
  working_hours: 80,
} as const;

export const branchFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Branch name is required.')
    .max(BRANCH_FIELD_LIMITS.name, `Max ${BRANCH_FIELD_LIMITS.name} characters.`),
  sequence_number: z.coerce
    .number()
    .int()
    .min(1, 'Sequence number must be at least 1.'),
  country: z.enum(['UAE', 'INDIA', 'BOTH']),
  location_label: z
    .string()
    .trim()
    .max(
      BRANCH_FIELD_LIMITS.location_label,
      `Max ${BRANCH_FIELD_LIMITS.location_label} characters.`
    )
    .optional(),
  description: z
    .string()
    .trim()
    .max(
      BRANCH_FIELD_LIMITS.description,
      `Description cannot exceed ${BRANCH_FIELD_LIMITS.description} characters.`
    )
    .optional(),
  phone: z
    .string()
    .trim()
    .max(BRANCH_FIELD_LIMITS.phone, `Max ${BRANCH_FIELD_LIMITS.phone} characters.`)
    .optional(),
  email: z
    .string()
    .trim()
    .max(BRANCH_FIELD_LIMITS.email, `Max ${BRANCH_FIELD_LIMITS.email} characters.`)
    .refine(
      (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Please enter a valid email address.'
    ),
  address: z
    .string()
    .trim()
    .max(
      BRANCH_FIELD_LIMITS.address,
      `Address cannot exceed ${BRANCH_FIELD_LIMITS.address} characters.`
    )
    .optional(),
  working_hours: z
    .string()
    .trim()
    .max(
      BRANCH_FIELD_LIMITS.working_hours,
      `Max ${BRANCH_FIELD_LIMITS.working_hours} characters.`
    )
    .optional(),
  google_maps_url: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\/.+/.test(val),
      'Please enter a valid http/https URL.'
    ),
  hero_image_position: z.string().trim().max(40).optional(),
  image_framing: z
    .object({
      hero: z.object({ position: z.string(), scale: z.number().optional() }).optional(),
      info: z.object({ position: z.string(), scale: z.number().optional() }).optional(),
      card: z.object({ position: z.string(), scale: z.number().optional() }).optional(),
    })
    .optional(),
  is_featured: z.boolean(),
  is_active: z.boolean(),
});

export type BranchFormValues = z.infer<typeof branchFormSchema>;
