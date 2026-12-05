'use client';

import * as React from 'react';
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  FileCheck2,
  Globe,
  Landmark,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TestimonialServiceIcon } from '@/types/testimonial.types';

export const TESTIMONIAL_SERVICE_ICONS: Record<
  TestimonialServiceIcon,
  React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  building: Building2,
  shield: ShieldCheck,
  'file-check': FileCheck2,
  landmark: Landmark,
  award: Award,
  briefcase: Briefcase,
  users: Users,
  globe: Globe,
  'check-circle': CheckCircle2,
};

export function StarRatingDisplay({
  rating,
  size = 'sm',
}: {
  rating: number;
  size?: 'xs' | 'sm';
}) {
  const safeRating = Math.max(1, Math.min(5, Math.round(rating || 5)));
  const iconCls = size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5';

  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${safeRating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= safeRating;
        return (
          <Star
            key={star}
            aria-hidden="true"
            className={cn(
              iconCls,
              filled
                ? 'fill-[#D4A64A] text-[#C89328] dark:fill-[#E5C158] dark:text-[#E5C158]'
                : 'fill-black/[0.06] text-black/20 dark:fill-white/[0.08] dark:text-white/25'
            )}
          />
        );
      })}
    </div>
  );
}

export function StarRatingPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (next: number) => void;
}) {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const displayValue = hovered ?? value;

  return (
    <div className="flex items-center gap-2">
      <div
        className="inline-flex items-center gap-1 rounded-xl border border-[#C9A45C]/30 bg-white px-3 py-2 dark:border-white/15 dark:bg-white/[0.04]"
        role="radiogroup"
        aria-label="Star rating"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const active = star <= displayValue;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onChange(star)}
              className="rounded-md p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]"
            >
              <Star
                className={cn(
                  'h-5 w-5 transition-colors',
                  active
                    ? 'fill-[#D4A64A] text-[#C89328] dark:fill-[#E5C158] dark:text-[#E5C158]'
                    : 'fill-black/[0.05] text-black/25 dark:fill-white/[0.06] dark:text-white/25'
                )}
              />
            </button>
          );
        })}
      </div>
      <span className="text-xs font-semibold text-[#46534B] dark:text-[#B9C5BD]">
        {value}.0 / 5.0
      </span>
    </div>
  );
}
