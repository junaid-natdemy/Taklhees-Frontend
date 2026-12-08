'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Briefcase,
  Building2,
  FileText,
  GraduationCap,
  HeartPulse,
  IdCard,
  Landmark,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useServiceMutations } from '@/hooks/useServices';
import { getApiErrorMessage } from '@/lib/axios';
import {
  LANDMARK_MOTIF_OPTIONS,
  SERVICE_CATEGORY_ICON_OPTIONS,
  type AdminServiceCategory,
  type AdminServiceCategoryPayload,
} from '@/types/service.types';
import { cn } from '@/lib/utils';

const CATEGORY_LIMITS = {
  name: 80,
  shortTabLabel: 32,
  description: 240,
  searchKeywords: 240,
} as const;

const categorySchema = z.object({
  sequence_number: z.number().int().min(1).max(999),
  name: z
    .string()
    .trim()
    .min(2, 'Category name is required.')
    .max(CATEGORY_LIMITS.name, `Keep name under ${CATEGORY_LIMITS.name} characters.`),
  short_tab_label: z
    .string()
    .trim()
    .max(CATEGORY_LIMITS.shortTabLabel, `Keep tab label under ${CATEGORY_LIMITS.shortTabLabel} characters.`)
    .optional(),
  slug: z.string().trim().max(140).optional(),
  description: z
    .string()
    .trim()
    .max(CATEGORY_LIMITS.description, `Keep description under ${CATEGORY_LIMITS.description} characters.`)
    .optional(),
  icon_name: z.string().trim().max(40),
  landmark_motif: z.string().trim().max(40),
  search_keywords: z.string().trim().max(CATEGORY_LIMITS.searchKeywords).optional(),
  is_active: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

const CATEGORY_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  briefcase: Briefcase,
  building: Building2,
  shield: ShieldCheck,
  'file-text': FileText,
  'heart-pulse': HeartPulse,
  'graduation-cap': GraduationCap,
  'id-card': IdCard,
  landmark: Landmark,
};

interface ServiceCategoryFormDrawerProps {
  open: boolean;
  category: AdminServiceCategory | null;
  nextSequence: number;
  onClose: () => void;
}

export function ServiceCategoryFormDrawer({
  open,
  category,
  nextSequence,
  onClose,
}: ServiceCategoryFormDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const { createCategory, updateCategory } = useServiceMutations();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const headingId = React.useId();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      sequence_number: nextSequence,
      name: '',
      short_tab_label: '',
      slug: '',
      description: '',
      icon_name: 'briefcase',
      landmark_motif: 'burj-khalifa',
      search_keywords: '',
      is_active: true,
    },
  });

  const currentName = watch('name') || '';
  const currentTabLabel = watch('short_tab_label') || '';
  const currentDesc = watch('description') || '';
  const currentIcon = watch('icon_name');
  const currentLandmark = watch('landmark_motif');

  React.useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (category) {
      reset({
        sequence_number: category.sequence_number || 1,
        name: category.name,
        short_tab_label: category.short_tab_label || '',
        slug: category.slug,
        description: category.description || '',
        icon_name: category.icon_name || 'briefcase',
        landmark_motif: category.landmark_motif || 'burj-khalifa',
        search_keywords: category.search_keywords || '',
        is_active: category.is_active,
      });
    } else {
      reset({
        sequence_number: nextSequence,
        name: '',
        short_tab_label: '',
        slug: '',
        description: '',
        icon_name: 'briefcase',
        landmark_motif: 'burj-khalifa',
        search_keywords: '',
        is_active: true,
      });
    }
  }, [open, category, nextSequence, reset]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const onSubmit = async (values: CategoryFormValues) => {
    setServerError(null);
    const payload: AdminServiceCategoryPayload = {
      sequence_number: values.sequence_number,
      name: values.name,
      short_tab_label: values.short_tab_label?.trim() || '',
      slug: values.slug?.trim() || undefined,
      description: values.description?.trim() || '',
      icon_name: values.icon_name || 'briefcase',
      landmark_motif: values.landmark_motif || 'burj-khalifa',
      search_keywords: values.search_keywords?.trim() || '',
      is_active: values.is_active,
    };

    try {
      if (category) {
        await updateCategory.mutateAsync({ id: category.id, payload });
      } else {
        await createCategory.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      setServerError(
        getApiErrorMessage(
          error,
          'Could not save service category. Please review fields.'
        )
      );
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <m.div
          key="service-category-drawer-root"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <m.div
            initial={{ opacity: 0.65 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
          />

          <m.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.46,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#C9A45C]/30 bg-[#FAF8F4] shadow-2xl dark:border-white/10 dark:bg-[#0D1310]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#C9A45C]/25 px-5 py-4 dark:border-white/10 sm:px-6">
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#146736] dark:text-[#6EE7A8]">
                  Service Category
                </p>
                <h3
                  id={headingId}
                  className="mt-0.5 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]"
                >
                  {category
                    ? `Edit: ${category.name}`
                    : 'Add Service Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close category drawer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#D5DDD7]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                {serverError ? (
                  <div className="rounded-xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-3 text-[12.5px] font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {serverError}
                  </div>
                ) : null}

                <div className="space-y-4 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="cat-name"
                        className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Category Name *
                      </label>
                      <span className="text-[11px] font-medium text-[#6B786F]">
                        {currentName.length} / {CATEGORY_LIMITS.name}
                      </span>
                    </div>
                    <input
                      id="cat-name"
                      type="text"
                      maxLength={CATEGORY_LIMITS.name}
                      {...register('name')}
                      placeholder="e.g. Business Setup & Licensing"
                      className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                    {errors.name ? (
                      <p className="mt-1 text-[11.5px] text-[#C2242B]">
                        {errors.name.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <label
                          htmlFor="cat-tab-label"
                          className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                        >
                          Short Tab Label
                        </label>
                        <span className="text-[11px] font-medium text-[#6B786F]">
                          {currentTabLabel.length} / {CATEGORY_LIMITS.shortTabLabel}
                        </span>
                      </div>
                      <input
                        id="cat-tab-label"
                        type="text"
                        maxLength={CATEGORY_LIMITS.shortTabLabel}
                        {...register('short_tab_label')}
                        placeholder="e.g. Business Setup"
                        className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cat-sequence"
                        className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Display Order *
                      </label>
                      <input
                        id="cat-sequence"
                        type="number"
                        min={1}
                        {...register('sequence_number', {
                          valueAsNumber: true,
                        })}
                        className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="cat-desc"
                        className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Description
                      </label>
                      <span className="text-[11px] font-medium text-[#6B786F]">
                        {currentDesc.length} / {CATEGORY_LIMITS.description}
                      </span>
                    </div>
                    <textarea
                      id="cat-desc"
                      rows={3}
                      maxLength={CATEGORY_LIMITS.description}
                      {...register('description')}
                      placeholder="Short category overview shown on /ae/services..."
                      className="w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 py-3 text-[13px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                  </div>
                </div>

                {/* Visual Icon & Landmark Motif */}
                <div className="space-y-4 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <div>
                    <span className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                      Category Icon
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {SERVICE_CATEGORY_ICON_OPTIONS.map((opt) => {
                        const IconComp =
                          CATEGORY_ICON_MAP[opt.value] ?? Briefcase;
                        const active = currentIcon === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setValue('icon_name', opt.value)}
                            className={cn(
                              'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-[12px] font-medium transition',
                              active
                                ? 'border-[#146736] bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B] dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]'
                                : 'border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] dark:border-white/10 dark:bg-white/[0.03] dark:text-[#C5D0C9]'
                            )}
                          >
                            <IconComp className="h-4 w-4 shrink-0" />
                            <span className="truncate">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                      UAE Landmark Motif
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {LANDMARK_MOTIF_OPTIONS.map((motif) => (
                        <button
                          key={motif.value}
                          type="button"
                          onClick={() =>
                            setValue('landmark_motif', motif.value)
                          }
                          className={cn(
                            'rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition',
                            currentLandmark === motif.value
                              ? 'border-[#C9A45C] bg-[#C9A45C]/20 text-[#6F5216] dark:text-[#F3D78F]'
                              : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                          )}
                        >
                          {motif.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cat-keywords"
                      className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                    >
                      Search Keywords (comma separated)
                    </label>
                    <input
                      id="cat-keywords"
                      type="text"
                      {...register('search_keywords')}
                      placeholder="trade license, ded, mainland, freezone"
                      className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                  </div>
                </div>

                {/* Visibility & Optional Slug */}
                <div className="space-y-3 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#146736]/15 bg-white/90 px-4 py-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <span className="text-[13px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                      Active on Website
                    </span>
                    <input
                      type="checkbox"
                      {...register('is_active')}
                      className="h-4 w-4 accent-[#146736]"
                    />
                  </label>

                  <details className="rounded-xl border border-[#C9A45C]/20 bg-white/60 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.02]">
                    <summary className="cursor-pointer text-[12px] font-semibold text-[#55635A] dark:text-[#98A69C]">
                      Optional Settings (Custom URL Slug)
                    </summary>
                    <div className="mt-2.5">
                      <label
                        htmlFor="cat-slug"
                        className="mb-1 block text-[11.5px] font-medium text-[#3F4D44] dark:text-[#B4BEB7]"
                      >
                        URL Slug (auto-generated from name if blank)
                      </label>
                      <input
                        id="cat-slug"
                        type="text"
                        {...register('slug')}
                        placeholder="business-setup"
                        className="h-10 w-full rounded-xl border border-[#C9A45C]/25 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                      />
                    </div>
                  </details>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 border-t border-[#C9A45C]/25 bg-[#FAF8F4]/95 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#0D1310]/95 sm:px-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-10 rounded-full border border-[#C9A45C]/30 bg-white/80 px-5 text-[13px] font-semibold text-[#3F4D44] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#D5DDD7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="admin-liquid-btn-emerald inline-flex h-10 items-center justify-center gap-2 rounded-full px-6 text-[13px] font-semibold disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {category ? 'Save Category' : 'Create Category'}
                    </span>
                  )}
                </button>
              </div>
            </form>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
