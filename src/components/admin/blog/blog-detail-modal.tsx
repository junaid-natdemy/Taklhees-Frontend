'use client';

import {
  Calendar,
  CheckCircle2,
  Layers,
  Newspaper,
  Star,
  User,
} from 'lucide-react';
import {
  AdminDetailModal,
  DetailField,
} from '@/components/admin/ui/admin-detail-modal';
import type { AdminBlogCategory, AdminBlogPost } from '@/types/blog.types';

interface BlogPostDetailModalProps {
  post: AdminBlogPost | null;
  onClose: () => void;
  onEdit: (post: AdminBlogPost) => void;
}

export function BlogPostDetailModal({
  post,
  onClose,
  onEdit,
}: BlogPostDetailModalProps) {
  if (!post) return null;

  return (
    <AdminDetailModal
      open={Boolean(post)}
      onClose={onClose}
      title={post.title}
      subtitle={post.category_name}
      icon={<Newspaper className="h-5 w-5" />}
      liveHref={`/ae/blog/${post.slug}`}
      liveLabel="View Live Article"
      onEdit={() => onEdit(post)}
      editLabel="Edit Article"
      badges={
        <>
          <span
            className={
              post.is_published
                ? 'rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                : 'rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2242B]'
            }
          >
            {post.is_published ? 'Published' : 'Draft'}
          </span>
          {post.is_featured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          ) : null}
        </>
      }
    >
      {post.image ? (
        <div className="overflow-hidden rounded-2xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:border-white/10 dark:bg-[#0D2118]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.image}
            alt={post.cover_image_alt || post.title}
            className="h-48 w-full object-cover"
          />
        </div>
      ) : null}

      <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
          Excerpt
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
          {post.excerpt}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField
          label="Author"
          value={
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
              {post.author_name} ({post.author_role})
            </span>
          }
        />
        <DetailField
          label="Published Date"
          value={
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
              {post.published_at}
            </span>
          }
        />
        <DetailField label="Slug" mono value={`/ae/blog/${post.slug}`} />
      </div>

      {post.key_takeaway?.body ? (
        <div className="rounded-2xl border border-[#146736]/25 bg-[#146736]/[0.06] p-4 dark:border-[#2EB04B]/30 dark:bg-[#20B765]/10">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
            {post.key_takeaway.title || 'Key Takeaway'}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[#141A15] dark:text-[#F5F1E8]">
            {post.key_takeaway.body}
          </p>
        </div>
      ) : null}

      {post.key_takeaways && post.key_takeaways.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
            Conclusion Takeaways ({post.key_takeaways.length})
          </p>
          <ul className="mt-2 space-y-1">
            {post.key_takeaways.map((item, idx) => (
              <li
                key={idx}
                className="text-[12.5px] text-[#2F3B33] dark:text-[#D5DFD8]"
              >
                • {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </AdminDetailModal>
  );
}

interface BlogCategoryDetailModalProps {
  category: AdminBlogCategory | null;
  onClose: () => void;
  onEdit: (category: AdminBlogCategory) => void;
}

export function BlogCategoryDetailModal({
  category,
  onClose,
  onEdit,
}: BlogCategoryDetailModalProps) {
  if (!category) return null;

  return (
    <AdminDetailModal
      open={Boolean(category)}
      onClose={onClose}
      title={category.name}
      subtitle={`Category #${String(category.sequence_number).padStart(2, '0')}`}
      icon={<Layers className="h-5 w-5" />}
      liveHref="/ae/blog"
      liveLabel="View Live Journal"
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
            {category.published_posts_count} published articles
          </span>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField label="Slug" mono value={`/${category.slug}`} />
        <DetailField label="Icon Key" mono value={category.icon_name} />
      </div>
    </AdminDetailModal>
  );
}
