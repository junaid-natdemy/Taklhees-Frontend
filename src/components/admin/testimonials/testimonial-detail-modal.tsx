'use client';

import { MessageSquareQuote } from 'lucide-react';
import {
  AdminDetailModal,
  DetailField,
} from '@/components/admin/ui/admin-detail-modal';
import { StarRatingDisplay } from '@/components/sections/testimonials/testimonial-ui';
import {
  TESTIMONIAL_ICON_OPTIONS,
  type AdminTestimonial,
} from '@/types/testimonial.types';

const ICON_LABEL_MAP = Object.fromEntries(
  TESTIMONIAL_ICON_OPTIONS.map((opt) => [opt.value, opt.label])
);

interface TestimonialDetailModalProps {
  story: AdminTestimonial | null;
  onClose: () => void;
  onEdit: (story: AdminTestimonial) => void;
}

export function TestimonialDetailModal({
  story,
  onClose,
  onEdit,
}: TestimonialDetailModalProps) {
  if (!story) return null;

  return (
    <AdminDetailModal
      open={Boolean(story)}
      onClose={onClose}
      title={story.name}
      subtitle={`${story.role || 'Client'} · ${story.country}`}
      icon={<MessageSquareQuote className="h-5 w-5" />}
      onEdit={() => onEdit(story)}
      editLabel="Edit Story"
      badges={
        <>
          <span className="rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]">
            {story.status}
          </span>
          <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
            {ICON_LABEL_MAP[story.icon] || story.icon}
          </span>
          <span className="rounded-full border border-black/10 bg-white/70 px-2.5 py-0.5 text-[11px] font-medium text-[#55635A] dark:border-white/10 dark:bg-white/[0.05] dark:text-[#98A69C]">
            Column {story.column} · Order #{story.display_order}
          </span>
        </>
      }
    >
      <div className="flex items-center gap-4 rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
        {story.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={story.avatar}
            alt={story.name}
            className="h-14 w-14 shrink-0 rounded-full border border-[#C9A45C]/35 object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#146736]/25 bg-[#146736]/10 font-serif text-lg font-bold text-[#146736] dark:border-[#2EB04B]/30 dark:text-[#6EE7A8]">
            {story.initials}
          </div>
        )}
        <div className="min-w-0">
          <StarRatingDisplay rating={story.rating} />
          <p className="mt-1 text-xs font-medium text-[#55635A] dark:text-[#98A69C]">
            Source: <span className="capitalize">{story.source}</span> ·{' '}
            {story.is_active ? 'Visible on site' : 'Hidden'}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
          Full Testimonial Quote
        </p>
        <p className="mt-2 font-serif text-[15px] italic leading-relaxed text-[#141A15] dark:text-[#F5F1E8]">
          &ldquo;{story.quote}&rdquo;
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField label="Country" value={story.country} />
        <DetailField
          label="Service Category"
          value={ICON_LABEL_MAP[story.icon] || story.icon}
        />
        <DetailField label="Display Column" value={`Column ${story.column}`} />
        <DetailField
          label="Display Order"
          value={`#${story.display_order}`}
        />
      </div>
    </AdminDetailModal>
  );
}
