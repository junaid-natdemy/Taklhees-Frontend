'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Award, Loader2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { StarRatingPicker } from '@/components/sections/testimonials/testimonial-ui';
import { CircleAvatarCropper } from '@/components/shared/circle-avatar-cropper';
import {
  useAdminTestimonialSummary,
  useTestimonialMutations,
} from '@/hooks/useTestimonials';
import { getApiErrorMessage } from '@/lib/axios';
import {
  TESTIMONIAL_FIELD_LIMITS,
  adminTestimonialFormSchema,
  type AdminTestimonialFormValues,
} from '@/schemas/testimonial.schema';
import {
  TESTIMONIAL_ICON_OPTIONS,
  type AdminTestimonial,
  type AdminTestimonialPayload,
  type TestimonialColumn,
} from '@/types/testimonial.types';
import { cn } from '@/lib/utils';

interface TestimonialFormDrawerProps {
  open: boolean;
  story: AdminTestimonial | null;
  onClose: () => void;
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function TestimonialFormDrawer({
  open,
  story,
  onClose,
}: TestimonialFormDrawerProps) {
  const isEditing = Boolean(story);
  const { data: summary } = useAdminTestimonialSummary();
  const { createTestimonial, updateTestimonial } = useTestimonialMutations();

  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [removeAvatar, setRemoveAvatar] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const columnCounts = React.useMemo(
    () => summary?.column_counts ?? { '1': 0, '2': 0, '3': 0 },
    [summary?.column_counts]
  );

  // Suggest the column with the fewest reviews when creating a new story
  const defaultColumn: TestimonialColumn = React.useMemo(() => {
    const counts: [TestimonialColumn, number][] = [
      [1, columnCounts['1'] ?? 0],
      [2, columnCounts['2'] ?? 0],
      [3, columnCounts['3'] ?? 0],
    ];
    counts.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    return counts[0][0];
  }, [columnCounts]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AdminTestimonialFormValues>({
    resolver: zodResolver(adminTestimonialFormSchema),
    defaultValues: {
      name: '',
      role: '',
      quote: '',
      rating: 5,
      icon: 'building',
      country: 'UAE',
      column: 1,
      status: 'approved',
      display_order: 1,
      is_active: true,
    },
  });

  React.useEffect(() => {
    if (!open) return;
    setServerError(null);
    setAvatarFile(null);
    setRemoveAvatar(false);

    if (story) {
      const col = (story.column || 1) as TestimonialColumn;
      const colKey = String(col) as '1' | '2' | '3';
      const colCount = columnCounts[colKey] ?? 0;
      const initialMax =
        story.status === 'approved' ? Math.max(1, colCount) : colCount + 1;
      reset({
        name: story.name,
        role: story.role || '',
        quote: story.quote,
        rating: story.rating || 5,
        icon: story.icon || 'building',
        country: story.country || 'UAE',
        column: col,
        status: story.status || 'approved',
        display_order: Math.min(story.display_order || initialMax, initialMax),
        is_active: story.is_active ?? true,
      });
    } else {
      const colKey = String(defaultColumn) as '1' | '2' | '3';
      const nextOrd = (columnCounts[colKey] ?? 0) + 1;
      reset({
        name: '',
        role: '',
        quote: '',
        rating: 5,
        icon: 'building',
        country: 'UAE',
        column: defaultColumn,
        status: 'approved',
        display_order: nextOrd,
        is_active: true,
      });
    }
    // Intentionally initialize only when modal opens for a story
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, story]);

  const watchedColumn = Number(watch('column') || 1) as TestimonialColumn;
  const colKey = String(watchedColumn) as '1' | '2' | '3';
  const latestOrderInCol = columnCounts[colKey] ?? 0;
  const isNewInSelectedColumn =
    !story || story.column !== watchedColumn || story.status !== 'approved';
  const maxOrderInCol = isNewInSelectedColumn
    ? latestOrderInCol + 1
    : Math.max(1, latestOrderInCol);

  const orderOptions = React.useMemo(
    () =>
      Array.from({ length: maxOrderInCol }, (_, idx) => {
        const pos = idx + 1;
        const isAppendSlot = isNewInSelectedColumn && pos === maxOrderInCol;
        return {
          value: String(pos),
          label: isAppendSlot ? `#${pos} (Next / Latest)` : `#${pos}`,
        };
      }),
    [maxOrderInCol, isNewInSelectedColumn]
  );

  if (!open || typeof document === 'undefined') return null;

  const watchedName = watch('name') || '';
  const watchedRole = watch('role') || '';
  const watchedQuote = watch('quote') || '';
  const watchedOrder = Number(watch('display_order') || 1);
  const isUserSubmitted = story?.source === 'user';

  const onSubmit = async (values: AdminTestimonialFormValues) => {
    setServerError(null);
    const chosenCol = Number(values.column || 1) as TestimonialColumn;
    const clampedOrder = Math.max(1, Math.min(maxOrderInCol, values.display_order));

    const payload: AdminTestimonialPayload = {
      name: values.name.trim(),
      role: (values.role || '').trim(),
      quote: values.quote.trim(),
      rating: values.rating,
      icon: values.icon,
      country: values.country,
      column: chosenCol,
      source: story?.source ?? 'admin',
      status: isUserSubmitted ? values.status : 'approved',
      display_order: clampedOrder,
      is_active: values.is_active,
      avatar_file: avatarFile,
      remove_avatar: removeAvatar && !avatarFile,
    };

    try {
      if (story) {
        await updateTestimonial.mutateAsync({ id: story.id, payload });
        toast.success('Success story updated.');
      } else {
        await createTestimonial.mutateAsync(payload);
      }
      onClose();
    } catch (error: unknown) {
      setServerError(
        getApiErrorMessage(error, 'Could not save success story.')
      );
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="testimonial-drawer-title"
    >
      <div
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md transition-opacity"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-[660px] flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.96] shadow-[0_32px_90px_-18px_rgba(4,48,29,0.38)] backdrop-blur-2xl animate-in fade-in-0 zoom-in-95 duration-200 dark:border-[#C9A45C]/25 dark:bg-[#08150F]/[0.96] dark:shadow-[0_36px_96px_-16px_rgba(0,0,0,0.92)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#146736] via-[#C9A45C] to-[#146736]"
        />

        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C9A45C]/35 bg-[#146736]/10 text-[#146736] dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
              <Award className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="testimonial-drawer-title"
                className="font-serif text-[20px] font-semibold text-[#141A15] dark:text-[#F5F1E8]"
              >
                {isEditing ? `Edit Story — ${story?.name}` : 'Add Success Story'}
              </h2>
              <p className="text-[11.5px] text-[#5C6A61] dark:text-[#8E9B92]">
                Appears in &ldquo;Trusted by Businesses Across the UAE.&rdquo;
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#171B18] dark:text-[#F4F1EA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {serverError ? (
              <div
                role="alert"
                className="rounded-2xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-3 text-[13px] font-medium text-[#A31C1B] dark:border-[#F87171]/30 dark:text-[#FCA5A5]"
              >
                {serverError}
              </div>
            ) : null}

            {/* Client Name + Optional Role */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  <label htmlFor="story-name">
                    Client Name <span className="text-[#C2242B]">*</span>
                  </label>
                  <span className="font-mono text-[10.5px] text-[#6B7770]">
                    {watchedName.length} / {TESTIMONIAL_FIELD_LIMITS.name}
                  </span>
                </div>
                <input
                  id="story-name"
                  type="text"
                  maxLength={TESTIMONIAL_FIELD_LIMITS.name}
                  placeholder="e.g. Khalid Al Mansoori"
                  {...register('name')}
                  className={cn(
                    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1A241E] transition focus:outline-none dark:bg-[#0B130F] dark:text-[#F5F1E8]',
                    errors.name
                      ? 'border-[#C2242B]'
                      : 'border-black/12 focus:border-[#146736] dark:border-white/15'
                  )}
                />
                {errors.name ? (
                  <p className="text-xs text-[#C2242B]">{errors.name.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  <label htmlFor="story-role">
                    Role / Company{' '}
                    <span className="font-normal text-[#6B7770]">
                      (Optional)
                    </span>
                  </label>
                  <span className="font-mono text-[10.5px] text-[#6B7770]">
                    {watchedRole.length} / {TESTIMONIAL_FIELD_LIMITS.role}
                  </span>
                </div>
                <input
                  id="story-role"
                  type="text"
                  maxLength={TESTIMONIAL_FIELD_LIMITS.role}
                  placeholder="e.g. Managing Partner • Abu Dhabi"
                  {...register('role')}
                  className={cn(
                    'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1A241E] transition focus:outline-none dark:bg-[#0B130F] dark:text-[#F5F1E8]',
                    errors.role
                      ? 'border-[#C2242B]'
                      : 'border-black/12 focus:border-[#146736] dark:border-white/15'
                  )}
                />
                {errors.role ? (
                  <p className="text-xs text-[#C2242B]">{errors.role.message}</p>
                ) : null}
              </div>
            </div>

            {/* Star Rating + Service Icon */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  Star Rating <span className="text-[#C2242B]">*</span>
                </span>
                <Controller
                  name="rating"
                  control={control}
                  render={({ field }) => (
                    <StarRatingPicker
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  Service Category Badge
                </span>
                <Controller
                  name="icon"
                  control={control}
                  render={({ field }) => (
                    <LiquidSelect
                      value={field.value}
                      onChange={field.onChange}
                      options={TESTIMONIAL_ICON_OPTIONS.map((opt) => ({
                        value: opt.value,
                        label: opt.label,
                      }))}
                    />
                  )}
                />
              </div>
            </div>

            {/* Review Text */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                <label htmlFor="story-quote">
                  Client Review <span className="text-[#C2242B]">*</span>
                </label>
                <span
                  className={cn(
                    'font-mono text-[10.5px]',
                    watchedQuote.length > TESTIMONIAL_FIELD_LIMITS.quoteMax - 25
                      ? 'font-bold text-[#C2242B]'
                      : 'text-[#6B7770]'
                  )}
                >
                  {watchedQuote.length} / {TESTIMONIAL_FIELD_LIMITS.quoteMax}
                </span>
              </div>
              <textarea
                id="story-quote"
                rows={3}
                maxLength={TESTIMONIAL_FIELD_LIMITS.quoteMax}
                placeholder="Share what the client experienced with Takhlees Business..."
                {...register('quote')}
                className={cn(
                  'w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1A241E] transition focus:outline-none dark:bg-[#0B130F] dark:text-[#F5F1E8]',
                  errors.quote
                    ? 'border-[#C2242B]'
                    : 'border-black/12 focus:border-[#146736] dark:border-white/15'
                )}
              />
              {errors.quote ? (
                <p className="text-xs text-[#C2242B]">{errors.quote.message}</p>
              ) : null}
            </div>

            {/* WhatsApp/Instagram Circular Cropper */}
            <CircleAvatarCropper
              existingUrl={story?.avatar || ''}
              initials={deriveInitials(watchedName || story?.name || 'TB')}
              cleared={removeAvatar}
              onCroppedFile={(file) => {
                setAvatarFile(file);
                if (file) setRemoveAvatar(false);
              }}
              onClearExisting={() => {
                setAvatarFile(null);
                setRemoveAvatar(true);
              }}
            />

            {/* Column Placement & Strict Sequential Order Picker */}
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#146736]/15 bg-[#FAF9F5] p-3.5 dark:border-white/10 dark:bg-white/[0.03] sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  Column Placement
                </span>
                <Controller
                  name="column"
                  control={control}
                  render={({ field }) => (
                    <LiquidSelect
                      value={String(field.value)}
                      onChange={(nextVal) => {
                        const nextCol = Number(nextVal) as TestimonialColumn;
                        field.onChange(nextCol);
                        const k = String(nextCol) as '1' | '2' | '3';
                        const colCnt = columnCounts[k] ?? 0;
                        const nextNewInCol =
                          !story ||
                          story.column !== nextCol ||
                          story.status !== 'approved';
                        const nextMax = nextNewInCol
                          ? colCnt + 1
                          : Math.max(1, colCnt);
                        setValue(
                          'display_order',
                          nextNewInCol ? nextMax : Math.min(watchedOrder, nextMax)
                        );
                      }}
                      options={[
                        {
                          value: '1',
                          label: `Column 1 (Left ↑ · ${columnCounts['1']} items)`,
                        },
                        {
                          value: '2',
                          label: `Column 2 (Middle ↓ · ${columnCounts['2']} items)`,
                        },
                        {
                          value: '3',
                          label: `Column 3 (Right ↑ · ${columnCounts['3']} items)`,
                        },
                      ]}
                    />
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  <span>Position Order</span>
                  <span className="rounded-full bg-[#146736]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#146736] dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
                    Last in Col {watchedColumn}: #{latestOrderInCol}
                  </span>
                </div>
                <Controller
                  name="display_order"
                  control={control}
                  render={({ field }) => (
                    <LiquidSelect
                      value={String(
                        Math.min(maxOrderInCol, Math.max(1, field.value || 1))
                      )}
                      onChange={(val) => field.onChange(Number(val))}
                      options={orderOptions}
                    />
                  )}
                />
                <p className="text-[10.5px] text-[#5D6B62] dark:text-[#96A49B]">
                  Sequential only (1–{maxOrderInCol}) — cannot skip numbers.
                </p>
              </div>
            </div>

            {/* Region & (Client Submitted Only) Moderation Status */}
            <div
              className={cn(
                'grid grid-cols-1 gap-4',
                isUserSubmitted ? 'sm:grid-cols-2' : 'sm:grid-cols-1'
              )}
            >
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  Region
                </span>
                <Controller
                  name="country"
                  control={control}
                  render={({ field }) => (
                    <LiquidSelect
                      value={field.value}
                      onChange={field.onChange}
                      options={[
                        { value: 'UAE', label: 'UAE Website (/ae)' },
                        { value: 'BOTH', label: 'Both Websites (/ae & /in)' },
                        { value: 'INDIA', label: 'India Academy (/in only)' },
                      ]}
                    />
                  )}
                />
              </div>

              {isUserSubmitted ? (
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                    Moderation Status
                  </span>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <LiquidSelect
                        value={field.value}
                        onChange={field.onChange}
                        options={[
                          { value: 'approved', label: 'Approved & Live' },
                          { value: 'pending', label: 'Pending Review' },
                          { value: 'rejected', label: 'Hidden / Rejected' },
                        ]}
                      />
                    )}
                  />
                </div>
              ) : null}
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-black/10 bg-white/75 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
              <div>
                <p className="text-xs font-semibold text-[#1A241E] dark:text-[#F5F1E8]">
                  Show on Public Website
                </p>
                <p className="text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
                  {isUserSubmitted
                    ? 'Visible on live website when Approved AND Active.'
                    : 'Toggle off anytime to temporarily hide from the live website.'}
                </p>
              </div>
              <input
                type="checkbox"
                {...register('is_active')}
                className="h-4 w-4 accent-[#146736]"
              />
            </label>
          </div>

          {/* Sticky Modal Footer */}
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-black/12 px-4 py-2 text-xs font-semibold text-[#46534B] transition hover:bg-black/5 dark:border-white/15 dark:text-[#B9C5BD]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#146736] to-[#1D8C4A] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60 dark:from-[#20B765] dark:to-[#13743D]"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isEditing ? 'Save Changes' : 'Publish Story'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
