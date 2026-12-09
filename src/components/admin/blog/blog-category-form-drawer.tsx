'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Layers, Loader2, X } from 'lucide-react';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { useBlogMutations } from '@/hooks/useBlog';
import {
  BLOG_CATEGORY_ICON_OPTIONS,
  BLOG_FIELD_LIMITS,
  blogCategoryFormSchema,
  type BlogCategoryFormValues,
} from '@/schemas/blog.schema';
import type { AdminBlogCategory, BlogCategoryIcon } from '@/types/blog.types';

interface BlogCategoryFormDrawerProps {
  open: boolean;
  category: AdminBlogCategory | null;
  nextSequence: number;
  onClose: () => void;
}

const INPUT_CLASS =
  'h-10 w-full rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3.5 text-[13.5px] text-[#171B18] placeholder:text-[#78827B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 focus:border-[#146736]/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#146736]/18 dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA] dark:placeholder:text-white/35 dark:focus:border-[#2EB04B]/65 dark:focus:ring-[#2EB04B]/20';

const LABEL_CLASS =
  'mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]';

export function BlogCategoryFormDrawer({
  open,
  category,
  nextSequence,
  onClose,
}: BlogCategoryFormDrawerProps) {
  if (!open) return null;

  return (
    <BlogCategoryModalContent
      key={category ? `edit-blog-cat-${category.id}` : 'create-blog-cat'}
      category={category}
      nextSequence={nextSequence}
      onClose={onClose}
    />
  );
}

function BlogCategoryModalContent({
  category,
  nextSequence,
  onClose,
}: Omit<BlogCategoryFormDrawerProps, 'open'>) {
  const isEditing = Boolean(category);
  const { createCategory, updateCategory } = useBlogMutations();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BlogCategoryFormValues>({
    resolver: zodResolver(blogCategoryFormSchema),
    defaultValues: category
      ? {
          sequence_number: category.sequence_number,
          name: category.name,
          slug: category.slug,
          icon_name: category.icon_name,
          is_active: category.is_active,
        }
      : {
          sequence_number: nextSequence,
          name: '',
          slug: '',
          icon_name: 'file',
          is_active: true,
        },
  });

  const watchedName = watch('name') ?? '';
  const watchedIcon = watch('icon_name');

  const onSubmit = async (values: BlogCategoryFormValues) => {
    const payload = {
      sequence_number: values.sequence_number,
      name: values.name,
      slug: values.slug || undefined,
      icon_name: values.icon_name,
      is_active: values.is_active,
    };

    if (isEditing && category) {
      await updateCategory.mutateAsync({ id: category.id, payload });
    } else {
      await createCategory.mutateAsync(payload);
    }
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Blog Category' : 'Add Blog Category'}
    >
      <div
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]"
      >
        <div className="flex items-center justify-between border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C9A45C]/30 bg-[#146736]/10 text-[#146736] dark:text-[#6EE7A8]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                {isEditing ? 'Edit Blog Category' : 'Add Blog Category'}
              </h3>
              <p className="text-xs text-[#55635A] dark:text-[#98A69C]">
                Organize journal topics on /ae/blog
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close"
            className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:thin]">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className={LABEL_CLASS}>Category Name *</label>
                <span className="mb-1 text-[10.5px] text-[#78827B]">
                  {watchedName.length}/{BLOG_FIELD_LIMITS.categoryName}
                </span>
              </div>
              <input
                {...register('name')}
                maxLength={BLOG_FIELD_LIMITS.categoryName}
                placeholder="e.g. Trade Licence"
                className={INPUT_CLASS}
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-[#C2242B]">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className={LABEL_CLASS}>Order *</label>
              <input
                type="number"
                min={1}
                {...register('sequence_number')}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className={LABEL_CLASS}>Icon</label>
            <LiquidSelect
              value={watchedIcon}
              options={BLOG_CATEGORY_ICON_OPTIONS}
              onChange={(val) => setValue('icon_name', val as BlogCategoryIcon)}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Slug (Optional)</label>
            <input
              {...register('slug')}
              maxLength={BLOG_FIELD_LIMITS.categorySlug}
              placeholder="auto-generated if blank"
              className={INPUT_CLASS}
            />
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/25 bg-white/65 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
            <div>
              <p className="text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                Active
              </p>
              <p className="text-[11.5px] text-[#55635A] dark:text-[#98A69C]">
                Available when assigning articles
              </p>
            </div>
            <input
              type="checkbox"
              {...register('is_active')}
              className="h-4 w-4 accent-[#146736]"
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="admin-liquid-btn-glass rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
          >
            {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            <span>{isEditing ? 'Save Changes' : 'Create Category'}</span>
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
