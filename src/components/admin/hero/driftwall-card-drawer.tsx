'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { Crop, Loader2, Save, Upload, X } from 'lucide-react';
import { GalleryImageCropper } from '@/components/admin/gallery/gallery-image-cropper';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { useDriftWallMutations } from '@/hooks/useDriftWall';
import type {
  AdminDriftWallCard,
  DriftWallTone,
} from '@/types/driftwall.types';
import { cn } from '@/lib/utils';

interface DriftWallCardDrawerProps {
  card: AdminDriftWallCard | null;
  destinationOptions: ReadonlyArray<{ value: string; label: string }>;
  onClose: () => void;
}

const COLUMN_LABEL: Record<1 | 2 | 3, string> = {
  1: 'Column 1 · Left Compact',
  2: 'Column 2 · Center Wide Showcase',
  3: 'Column 3 · Right Compact',
};

const TONE_OPTIONS: ReadonlyArray<{
  value: DriftWallTone;
  label: string;
  swatch: string;
}> = [
  { value: 'emerald', label: 'Emerald', swatch: 'bg-[#146736]' },
  { value: 'gold', label: 'Gold', swatch: 'bg-[#C9A45C]' },
  { value: 'crimson', label: 'Crimson', swatch: 'bg-[#C2242B]' },
];

export function DriftWallCardDrawer({
  card,
  destinationOptions,
  onClose,
}: DriftWallCardDrawerProps) {
  const { updateCard } = useDriftWallMutations();

  const [title, setTitle] = React.useState('');
  const [caption, setCaption] = React.useState('');
  const [tone, setTone] = React.useState<DriftWallTone>('emerald');
  const [targetHref, setTargetHref] = React.useState('/ae/services');
  const [isActive, setIsActive] = React.useState(true);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState('');
  const [cropSourceUrl, setCropSourceUrl] = React.useState('');
  const [cropFileName, setCropFileName] = React.useState('driftwall-card.webp');
  const [cropperOpen, setCropperOpen] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (card) {
      setTitle(card.title);
      setCaption(card.category_caption);
      setTone(card.tone);
      setTargetHref(card.target_href || '/ae/services');
      setIsActive(card.is_active);
      setSelectedFile(null);
      setPreviewUrl(card.image_preview || card.image_url || '');
      setError(null);
    }
  }, [card]);

  if (!card || typeof document === 'undefined') return null;

  const isWide = card.column_index === 2;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropSourceUrl(URL.createObjectURL(file));
    setCropFileName(file.name);
    setCropperOpen(true);
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Card title is required.');
      return;
    }
    await updateCard.mutateAsync({
      id: card.id,
      payload: {
        title: title.trim(),
        category_caption: caption.trim(),
        tone,
        target_href: targetHref,
        is_active: isActive,
        image: selectedFile,
      },
    });
    onClose();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit Hero Card #${card.sequence_number}`}
    >
      <div
        onClick={() => !updateCard.isPending && onClose()}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.98] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.98]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <span className="rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A6721] dark:text-[#E5C158]">
              {COLUMN_LABEL[card.column_index]} · Slot #{card.sequence_number}
            </span>
            <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              Edit Hero DriftWall Card
            </h3>
          </div>
          <button
            type="button"
            disabled={updateCard.isPending}
            onClick={onClose}
            aria-label="Close"
            className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:thin]">
          {error ? (
            <div className="rounded-xl border border-[#C2242B]/35 bg-[#C2242B]/10 px-4 py-2 text-xs font-semibold text-[#C2242B]">
              {error}
            </div>
          ) : null}

          {/* Image Upload & Crop */}
          <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]">
                Card Photo
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {previewUrl ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCropSourceUrl(previewUrl);
                      setCropFileName(`driftwall-col${card.column_index}.webp`);
                      setCropperOpen(true);
                    }}
                    className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#8A6721] dark:text-[#E5C158]"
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
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {previewUrl ? (
              <div className="mt-3 overflow-hidden rounded-2xl border border-[#C9A45C]/25 bg-[#0D1E15]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt={title || 'DriftWall preview'}
                  className="h-44 w-full object-cover"
                />
              </div>
            ) : null}
          </div>

          {/* Title & Caption */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]">
                  Card Title *
                </label>
                <span className="text-[10.5px] text-[#78827B]">
                  {title.length}/32
                </span>
              </div>
              <input
                value={title}
                maxLength={32}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Company Formation UAE"
                className="h-10 w-full rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3.5 text-sm text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA]"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]">
                  Badge Caption
                </label>
                <span className="text-[10.5px] text-[#78827B]">
                  {caption.length}/28
                </span>
              </div>
              <input
                value={caption}
                maxLength={28}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. MAINLAND & FREE ZONE"
                className="h-10 w-full rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3.5 text-sm text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA]"
              />
            </div>
          </div>

          {/* Destination Service Picker */}
          <div>
            <label className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]">
              Opens When Clicked (Destination Service / Page)
            </label>
            <LiquidSelect
              value={targetHref}
              placeholder="Choose a service or page..."
              options={destinationOptions}
              onChange={setTargetHref}
            />
          </div>

          {/* Accent Tone */}
          <div>
            <span className="mb-2 block text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]">
              Accent Bar Color
            </span>
            <div className="flex flex-wrap gap-2">
              {TONE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTone(opt.value)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                    tone === opt.value
                      ? 'border-[#146736] bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B] dark:text-[#6EE7A8]'
                      : 'border-black/10 bg-white/75 text-[#55635A] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#98A69C]'
                  )}
                >
                  <span className={cn('h-2.5 w-2.5 rounded-full', opt.swatch)} />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <button
            type="button"
            disabled={updateCard.isPending}
            onClick={onClose}
            className="admin-liquid-btn-glass rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateCard.isPending}
            className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
          >
            {updateCard.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save Card</span>
          </button>
        </div>
      </form>

      <GalleryImageCropper
        open={cropperOpen}
        imageSrc={cropSourceUrl}
        fileName={cropFileName}
        outputWidth={1600}
        outputHeight={isWide ? 1200 : 1340}
        frameLabel={
          isWide
            ? 'Exact 4:3 Center Showcase Frame'
            : 'Exact Compact Rail Card Frame'
        }
        applyLabel="Apply Frame Crop"
        onCancel={() => setCropperOpen(false)}
        onCropComplete={(croppedFile, croppedUrl) => {
          setSelectedFile(croppedFile);
          setPreviewUrl(croppedUrl);
          setCropperOpen(false);
        }}
      />
    </div>,
    document.body
  );
}
