import { isDemoMode } from '@/lib/demo/config';
import { DEMO_TESTIMONIALS } from '@/lib/demo/content-demo';
import type { PublicTestimonial } from '@/types/testimonial.types';

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export async function getPublicTestimonials(
  country: 'UAE' | 'INDIA' = 'UAE'
): Promise<{
  testimonials: PublicTestimonial[];
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    return { testimonials: DEMO_TESTIMONIALS, unavailable: false };
  }
  try {
    const res = await fetch(
      `${getDjangoOrigin()}/api/v1/testimonials/?country=${encodeURIComponent(country)}`,
      {
        next: { tags: ['testimonials'], revalidate: 1800 },
      }
    );
    if (!res.ok) return { testimonials: [], unavailable: true };
    const data = (await res.json()) as PublicTestimonial[];
    return Array.isArray(data)
      ? { testimonials: data, unavailable: false }
      : { testimonials: [], unavailable: true };
  } catch {
    return { testimonials: [], unavailable: true };
  }
}

export function distributeTestimonialsIntoColumns(
  items: readonly PublicTestimonial[]
): [PublicTestimonial[], PublicTestimonial[], PublicTestimonial[]] {
  const cols: [PublicTestimonial[], PublicTestimonial[], PublicTestimonial[]] = [
    [],
    [],
    [],
  ];

  items.forEach((item, index) => {
    const colIdx =
      item.column === 1 || item.column === 2 || item.column === 3
        ? item.column - 1
        : index % 3;
    cols[colIdx].push(item);
  });

  // Sort strictly within each column by display_order so card sequence matches Admin #1, #2, #3...
  cols.forEach((col) => {
    col.sort((a, b) => a.display_order - b.display_order || a.id - b.id);
  });

  return cols;
}
