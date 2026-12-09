'use client';

import { Image as ImageIcon, Layers, Star } from 'lucide-react';
import {
  AdminDetailModal,
  DetailField,
} from '@/components/admin/ui/admin-detail-modal';
import type {
  AdminGalleryCategory,
  AdminGalleryItem,
} from '@/types/gallery.types';

interface GalleryItemDetailModalProps {
  item: AdminGalleryItem | null;
  onClose: () => void;
  onEdit: (item: AdminGalleryItem) => void;
}

export function GalleryItemDetailModal({
  item,
  onClose,
  onEdit,
}: GalleryItemDetailModalProps) {
  if (!item) return null;

  return (
    <AdminDetailModal
      open={Boolean(item)}
      onClose={onClose}
      title={item.title}
      subtitle={`Photo #${String(item.sequence_number).padStart(2, '0')} · ${item.category_title}`}
      icon={<ImageIcon className="h-5 w-5" />}
      liveHref="/ae/gallery"
      liveLabel="View Live Gallery"
      onEdit={() => onEdit(item)}
      editLabel="Edit Photo"
      badges={
        <>
          <span
            className={
              item.is_published
                ? 'rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                : 'rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2242B]'
            }
          >
            {item.is_published ? 'Published' : 'Draft'}
          </span>
          {item.is_featured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
              <Star className="h-3 w-3 fill-current" />
              Hero Featured
            </span>
          ) : null}
        </>
      }
    >
      {item.image ? (
        <div className="overflow-hidden rounded-2xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:border-white/10 dark:bg-[#0D2118]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image}
            alt={item.alt_text || item.title}
            className="h-56 w-full object-cover"
            style={{ objectPosition: item.object_position || '50% 35%' }}
          />
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField label="Category" value={item.category_title} />
        <DetailField
          label="Focal Point (object-position)"
          mono
          value={item.object_position || '50% 35%'}
        />
        <DetailField label="Slug" mono value={`/${item.slug}`} />
        <DetailField
          label="Display Sequence"
          value={`#${String(item.sequence_number).padStart(2, '0')}`}
        />
      </div>

      <DetailField label="SEO Alt Text" value={item.alt_text} />
    </AdminDetailModal>
  );
}

interface GalleryCategoryDetailModalProps {
  category: AdminGalleryCategory | null;
  onClose: () => void;
  onEdit: (category: AdminGalleryCategory) => void;
}

export function GalleryCategoryDetailModal({
  category,
  onClose,
  onEdit,
}: GalleryCategoryDetailModalProps) {
  if (!category) return null;

  return (
    <AdminDetailModal
      open={Boolean(category)}
      onClose={onClose}
      title={category.title}
      subtitle={`Category #${String(category.sequence_number).padStart(2, '0')}`}
      icon={<Layers className="h-5 w-5" />}
      liveHref="/ae/gallery"
      liveLabel="View Live Gallery"
      onEdit={() => onEdit(category)}
      editLabel="Edit Category"
      badges={
        <>
          <span
            className={
              category.is_active
                ? 'rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                : 'rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2242B]'
            }
          >
            {category.is_active ? 'Active' : 'Hidden'}
          </span>
          <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
            {category.published_items_count} published photos
          </span>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField label="Slug" mono value={`/${category.slug}`} />
        <DetailField
          label="Display Sequence"
          value={`#${String(category.sequence_number).padStart(2, '0')}`}
        />
      </div>

      {category.description ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Description
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
            {category.description}
          </p>
        </div>
      ) : null}
    </AdminDetailModal>
  );
}
