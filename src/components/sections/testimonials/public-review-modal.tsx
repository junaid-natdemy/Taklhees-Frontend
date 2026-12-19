'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Award, CheckCircle2, Loader2, Send, X } from 'lucide-react';
import { StarRatingPicker } from '@/components/sections/testimonials/testimonial-ui';
import { CircleAvatarCropper } from '@/components/shared/circle-avatar-cropper';
import { getApiErrorMessage } from '@/lib/axios';
import {
  TESTIMONIAL_FIELD_LIMITS,
  publicTestimonialSubmitSchema,
  type PublicTestimonialSubmitValues,
} from '@/schemas/testimonial.schema';
import { testimonialService } from '@/services/testimonial.service';
import { TESTIMONIAL_ICON_OPTIONS } from '@/types/testimonial.types';
import { cn } from '@/lib/utils';

interface PublicReviewModalProps {
  open: boolean;
  onClose: () => void;
  country?: 'UAE' | 'INDIA';
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PublicReviewModal({
  open,
  onClose,
  country = 'UAE',
}: PublicReviewModalProps) {
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PublicTestimonialSubmitValues>({
    resolver: zodResolver(publicTestimonialSubmitSchema),
    defaultValues: {
      name: '',
      role: '',
      quote: '',
      rating: 5,
      icon: 'building',
      website: '',
    },
  });

  React.useEffect(() => {
    if (!open) return;
    setSubmitted(false);
    setServerError(null);
    setAvatarFile(null);
    reset({
      name: '',
      role: '',
      quote: '',
      rating: 5,
      icon: 'building',
      website: '',
    });
  }, [open, reset]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, isSubmitting, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const watchedName = watch('name') || '';
  const watchedRole = watch('role') || '';
  const watchedQuote = watch('quote') || '';

  const onSubmit = async (values: PublicTestimonialSubmitValues) => {
    setServerError(null);
    try {
      await testimonialService.publicSubmit({
        name: values.name.trim(),
        role: (values.role || '').trim(),
        quote: values.quote.trim(),
        rating: values.rating,
        icon: values.icon,
        country,
        avatar_file: avatarFile,
        website: values.website || '',
      });
      setSubmitted(true);
    } catch (error: unknown) {
      setServerError(
        getApiErrorMessage(
          error,
          'Could not submit your review right now. Please try again.'
        )
      );
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="public-review-modal-title"
    >
      <div
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-[#050B08]/60 backdrop-blur-sm md:backdrop-blur-md transition-opacity"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-[580px] flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.97] shadow-[0_32px_90px_-18px_rgba(4,48,29,0.42)] backdrop-blur-sm md:backdrop-blur-2xl animate-in fade-in-0 zoom-in-95 duration-200 dark:border-[#C9A45C]/25 dark:bg-[#08150F]/[0.97] dark:shadow-[0_36px_96px_-16px_rgba(0,0,0,0.92)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#087A42] via-[#C9A45C] to-[#C2242B]"
        />

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C9A45C]/35 bg-[#087A42]/10 text-[#087A42] dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
              <Award className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="public-review-modal-title"
                className="font-serif text-[20px] font-bold text-[#141A15] dark:text-[#F5F1E8]"
              >
                Share Your Takhlees Experience
              </h2>
              <p className="text-[11.5px] text-[#5C6A61] dark:text-[#8E9B92]">
                Your feedback helps businesses across the UAE choose with
                confidence.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close review modal"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white/80 text-[#171B18] transition hover:bg-black/5 dark:border-white/15 dark:bg-white/[0.06] dark:text-[#F4F1EA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#087A42]/12 text-[#087A42] dark:bg-[#20B765]/20 dark:text-[#6EE7A8]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-[#141A15] dark:text-[#F5F1E8]">
              Thank You for Sharing Your Review!
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#4E5A53] dark:text-[#B9C5BD]">
              Your story has been received and sent to our team. Once verified,
              it will be published in our{' '}
              <span className="font-semibold text-[#087A42] dark:text-[#6EE7A8]">
                Trusted by Businesses Across the UAE
              </span>{' '}
              wall.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-xl bg-gradient-to-r from-[#087A42] to-[#129955] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
            >
              Back to Website
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex min-h-0 flex-1 flex-col"
            noValidate
          >
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {/* Hidden honeypot field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                {...register('website')}
                className="sr-only"
              />

              {serverError ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-3 text-[13px] font-medium text-[#A31C1B] dark:text-[#FCA5A5]"
                >
                  {serverError}
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                    <label htmlFor="pub-review-name">
                      Your Name <span className="text-[#C2242B]">*</span>
                    </label>
                    <span className="font-mono text-[10.5px] text-[#6B7770]">
                      {watchedName.length} / {TESTIMONIAL_FIELD_LIMITS.name}
                    </span>
                  </div>
                  <input
                    id="pub-review-name"
                    type="text"
                    maxLength={TESTIMONIAL_FIELD_LIMITS.name}
                    placeholder="e.g. Tariq Al Suwaidi"
                    {...register('name')}
                    className={cn(
                      'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#1A241E] transition focus:outline-none dark:bg-[#0B130F] dark:text-[#F5F1E8]',
                      errors.name
                        ? 'border-[#C2242B]'
                        : 'border-black/12 focus:border-[#087A42] dark:border-white/15'
                    )}
                  />
                  {errors.name ? (
                    <p className="text-xs text-[#C2242B]">
                      {errors.name.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                    <label htmlFor="pub-review-role">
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
                    id="pub-review-role"
                    type="text"
                    maxLength={TESTIMONIAL_FIELD_LIMITS.role}
                    placeholder="e.g. Founder • Abu Dhabi"
                    {...register('role')}
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] transition focus:border-[#087A42] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                    Your Rating <span className="text-[#C2242B]">*</span>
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
                  <label
                    htmlFor="pub-review-service"
                    className="block text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]"
                  >
                    Service Used{' '}
                    <span className="font-normal text-[#6B7770]">
                      (Optional)
                    </span>
                  </label>
                  <select
                    id="pub-review-service"
                    {...register('icon')}
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] transition focus:border-[#087A42] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  >
                    {TESTIMONIAL_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                  <label htmlFor="pub-review-quote">
                    Your Experience <span className="text-[#C2242B]">*</span>
                  </label>
                  <span className="font-mono text-[10.5px] text-[#6B7770]">
                    {watchedQuote.length} / {TESTIMONIAL_FIELD_LIMITS.quoteMax}
                  </span>
                </div>
                <textarea
                  id="pub-review-quote"
                  rows={3}
                  maxLength={TESTIMONIAL_FIELD_LIMITS.quoteMax}
                  placeholder="Tell us how Takhlees helped your business or family..."
                  {...register('quote')}
                  className={cn(
                    'w-full resize-none rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1A241E] transition focus:outline-none dark:bg-[#0B130F] dark:text-[#F5F1E8]',
                    errors.quote
                      ? 'border-[#C2242B]'
                      : 'border-black/12 focus:border-[#087A42] dark:border-white/15'
                  )}
                />
                {errors.quote ? (
                  <p className="text-xs text-[#C2242B]">
                    {errors.quote.message}
                  </p>
                ) : null}
              </div>

              {/* Optional Circular Avatar Cropper */}
              <CircleAvatarCropper
                compact
                label="Your Profile Photo"
                initials={deriveInitials(watchedName || 'TB')}
                onCroppedFile={(file) => setAvatarFile(file)}
              />
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
              <span className="text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
                Reviews are published after quick team verification.
              </span>
              <div className="flex items-center gap-2">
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#087A42] to-[#129955] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
