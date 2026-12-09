'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Crop, Image as ImageIcon, Loader2, Upload, X } from 'lucide-react';
import { GalleryImageCropper } from '@/components/admin/gallery/gallery-image-cropper';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { useGalleryMutations } from '@/hooks/useGallery';
import { getApiErrorMessage } from '@/lib/axios';
import {
  GALLERY_FIELD_LIMITS,
  galleryItemFormSchema,
  type GalleryItemFormValues,
} from '@/schemas/gallery.schema';
import type {
  AdminGalleryCategory,
  AdminGalleryItem,
} from '@/types/gallery.types';

interface GalleryItemFormDrawerProps {
  open: boolean;
  item: AdminGalleryItem | null;
  categories: readonly AdminGalleryCategory[];
  defaultCategoryId?: number;
  nextSequence: number;
  onClose: () => void;
}

const INPUT_CLASS =
  'h-10 w-full rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3.5 text-[13.5px] text-[#171B18] placeholder:text-[#78827B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 focus:border-[#146736]/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#146736]/18 dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA] dark:placeholder:text-white/35 dark:focus:border-[#2EB04B]/65 dark:focus:ring-[#2EB04B]/20';

const LABEL_CLASS =
  'mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]';

export function GalleryItemFormDrawer({
  open,
  item,
  categories,
  defaultCategoryId,
  nextSequence,
  onClose,
}: GalleryItemFormDrawerProps) {
  if (!open) return null;

  return (
    <GalleryItemModalContent
      key={item ? `edit-photo-${item.id}` : 'create-photo'}
      item={item}
      categories={categories}
      defaultCategoryId={defaultCategoryId}
      nextSequence={nextSequence}
      onClose={onClose}
    />
  );
}

function GalleryItemModalContent({
  item,
  categories,
  defaultCategoryId,
  nextSequence,
  onClose,
}: Omit<GalleryItemFormDrawerProps, 'open'>) {
  const isEditing = Boolean(item);
  const { createItem, updateItem } = useGalleryMutations();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string>(item?.image || '');
  const [cropSourceUrl, setCropSourceUrl] = React.useState<string>('');
  const [cropFileName, setCropFileName] = React.useState<string>(
    item?.slug ? `${item.slug}.webp` : 'gallery-photo.webp'
  );
  const [cropperOpen, setCropperOpen] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const fallbackCategoryId =
    item?.category ?? defaultCategoryId ?? categories[0]?.id ?? 0;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<GalleryItemFormValues>({
    resolver: zodResolver(galleryItemFormSchema),
    defaultValues: item
      ? {
          category: item.category,
          sequence_number: item.sequence_number,
          title: item.title,
          slug: item.slug,
          alt_text: item.alt_text || '',
          image_url: item.image_url || '',
          object_position: item.object_position || '50% 35%',
          is_featured: item.is_featured,
          is_published: item.is_published,
        }
      : {
          category: fallbackCategoryId,
          sequence_number: nextSequence,
          title: '',
          slug: '',
          alt_text: '',
          image_url: '',
          object_position: '50% 35%',
          is_featured: false,
          is_published: true,
        },
  });

  const watchedCategory = watch('category');
  const watchedTitle = watch('title') ?? '';
  const watchedAlt = watch('alt_text') ?? '';
  const watchedPosition = watch('object_position') || '50% 35%';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const rawUrl = URL.createObjectURL(file);
    setCropSourceUrl(rawUrl);
    setCropFileName(file.name);
    setCropperOpen(true);
    setServerError(null);
    e.target.value = '';
  };

  const handleOpenCropExisting = () => {
    if (!previewUrl) return;
    setCropSourceUrl(previewUrl);
    setCropperOpen(true);
  };

  const handleCropComplete = (croppedFile: File, croppedPreviewUrl: string) => {
    setSelectedFile(croppedFile);
    setPreviewUrl(croppedPreviewUrl);
    setValue('object_position', '50% 50%');
    setCropperOpen(false);
  };

  const onSubmit = async (values: GalleryItemFormValues) => {
    setServerError(null);
    if (!isEditing && !selectedFile && !values.image_url) {
      setServerError('Please upload a photo or provide an image path.');
      return;
    }

    try {
      const payload = {
        category: values.category,
        sequence_number: values.sequence_number,
        title: values.title,
        slug: values.slug || undefined,
        alt_text: values.alt_text || values.title,
        image_url: values.image_url || undefined,
        image_file: selectedFile,
        object_position: values.object_position || '50% 35%',
        is_featured: values.is_featured,
        is_published: values.is_published,
      };

      if (isEditing && item) {
        await updateItem.mutateAsync({ id: item.id, payload });
      } else {
        await createItem.mutateAsync(payload);
      }
      onClose();
    } catch (err) {
      setServerError(
        getApiErrorMessage(err, 'Failed to save gallery photo.')
      );
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
    >
      <div
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]"
      >
        <div className="flex items-center justify-between border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C9A45C]/30 bg-[#146736]/10 text-[#146736] dark:text-[#6EE7A8]">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                {isEditing ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
              </h3>
              <p className="text-xs text-[#55635A] dark:text-[#98A69C]">
                Upload exhibition photography and set focal framing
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
          {serverError ? (
            <div className="rounded-2xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-2.5 text-xs font-semibold text-[#C2242B]">
              {serverError}
            </div>
          ) : null}

          {/* Image Upload & Exact 4:3 Crop Preview */}
          <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={LABEL_CLASS}>Exhibition Photo (4:3 Frame) *</span>
              <div className="flex flex-wrap items-center gap-2">
                {previewUrl ? (
                  <button
                    type="button"
                    onClick={handleOpenCropExisting}
                    className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#35423A] hover:text-[#146736] dark:text-[#D5DFD8] dark:hover:text-[#6EE7A8]"
                  >
                    <Crop className="h-3.5 w-3.5" />
                    <span>Crop / Rotate / Flip</span>
                  </button>
                ) : null}
                <label className="admin-liquid-btn-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{previewUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {previewUrl ? (
              <div className="mt-3 mx-auto aspect-[4/3] w-full max-w-[340px] overflow-hidden rounded-[16px] border border-[#C9A45C]/35 bg-[#F2EFE8] p-[3px] shadow-sm dark:border-[#C9A45C]/25 dark:bg-[#0D2118]">
                <div className="h-full w-full overflow-hidden rounded-[12px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={watchedTitle || 'Gallery preview'}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: watchedPosition }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#78827B]">
                Upload any photo (JPG, PNG, WEBP, AVIF up to 10MB) — the exact
                4:3 crop, rotate &amp; flip editor opens automatically.
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Category *</label>
              <LiquidSelect
                value={String(watchedCategory || '')}
                placeholder="Select category..."
                options={categories.map((c) => ({
                  value: String(c.id),
                  label: c.title,
                }))}
                onChange={(val) => setValue('category', Number(val))}
              />
              {errors.category ? (
                <p className="mt-1 text-xs text-[#C2242B]">
                  {errors.category.message}
                </p>
              ) : null}
            </div>

            <div>
              <label className={LABEL_CLASS}>Sequence *</label>
              <input
                type="number"
                min={1}
                {...register('sequence_number')}
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className={LABEL_CLASS}>Photo Title *</label>
              <span className="mb-1 text-[10.5px] text-[#78827B]">
                {watchedTitle.length}/{GALLERY_FIELD_LIMITS.itemTitle}
              </span>
            </div>
            <input
              {...register('title')}
              maxLength={GALLERY_FIELD_LIMITS.itemTitle}
              placeholder="e.g. Executive Client Consultation"
              className={INPUT_CLASS}
            />
            {errors.title ? (
              <p className="mt-1 text-xs text-[#C2242B]">
                {errors.title.message}
              </p>
            ) : null}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className={LABEL_CLASS}>SEO Alt Text</label>
              <span className="mb-1 text-[10.5px] text-[#78827B]">
                {watchedAlt.length}/{GALLERY_FIELD_LIMITS.itemAltText}
              </span>
            </div>
            <input
              {...register('alt_text')}
              maxLength={GALLERY_FIELD_LIMITS.itemAltText}
              placeholder="Descriptive alt text for accessibility and SEO..."
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/25 bg-white/65 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
              <div>
                <p className="text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Published
                </p>
                <p className="text-[11px] text-[#55635A] dark:text-[#98A69C]">
                  Visible on /ae/gallery
                </p>
              </div>
              <input
                type="checkbox"
                {...register('is_published')}
                className="h-4 w-4 accent-[#146736]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/25 bg-white/65 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
              <div>
                <p className="text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Hero Featured
                </p>
                <p className="text-[11px] text-[#55635A] dark:text-[#98A69C]">
                  Include in top hero constellation
                </p>
              </div>
              <input
                type="checkbox"
                {...register('is_featured')}
                className="h-4 w-4 accent-[#C9A45C]"
              />
            </label>
          </div>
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
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : null}
            <span>{isEditing ? 'Save Changes' : 'Add Photo'}</span>
          </button>
        </div>
      </form>

      <GalleryImageCropper
        open={cropperOpen}
        imageSrc={cropSourceUrl}
        fileName={cropFileName}
        onCancel={() => setCropperOpen(false)}
        onCropComplete={handleCropComplete}
      />
    </div>,
    document.body
  );
}
