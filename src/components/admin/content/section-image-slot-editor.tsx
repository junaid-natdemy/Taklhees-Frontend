'use client';

import * as React from 'react';
import { ImagePlus, RotateCcw, ZoomIn } from 'lucide-react';
import type { CmsImageSlotSchema, CmsMediaValue } from '@/lib/api/pages';
import { cn } from '@/lib/utils';

export interface PendingMediaEdit {
  file?: File;
  previewUrl?: string;
  zoom: number;
  focusX: number;
  focusY: number;
  alt: string;
  reset: boolean;
}

interface SectionImageSlotEditorProps {
  slot: CmsImageSlotSchema;
  initialMedia: CmsMediaValue;
  editState: PendingMediaEdit;
  onChange: (next: PendingMediaEdit) => void;
}

export function SectionImageSlotEditor({
  slot,
  initialMedia,
  editState,
  onChange,
}: SectionImageSlotEditorProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const frameRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<{
    startX: number;
    startY: number;
    origFocusX: number;
    origFocusY: number;
  } | null>(null);

  const isPortraitSlot = slot.key.includes('portrait');

  const displayUrl = editState.reset
    ? slot.default_src
    : editState.previewUrl || initialMedia.url || slot.default_src;

  const aspectClass =
    slot.aspect_ratio === '3/4'
      ? 'aspect-[3/4] max-w-[220px]'
      : slot.aspect_ratio === '4/3'
        ? 'aspect-[4/3] max-w-[340px]'
        : 'aspect-[16/10] max-w-[380px]';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    onChange({
      ...editState,
      file,
      previewUrl,
      reset: false,
      zoom: 1,
      focusX: 50,
      focusY: 50,
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origFocusX: editState.focusX,
      origFocusY: editState.focusY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const dx = ((e.clientX - dragRef.current.startX) / rect.width) * 100;
    const dy = ((e.clientY - dragRef.current.startY) / rect.height) * 100;
    const nextX = Math.min(100, Math.max(0, Math.round(dragRef.current.origFocusX - dx)));
    const nextY = Math.min(100, Math.max(0, Math.round(dragRef.current.origFocusY - dy)));
    onChange({ ...editState, focusX: nextX, focusY: nextY });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const altRemaining = slot.alt_max_length - editState.alt.length;

  return (
    <div className="rounded-2xl border border-[#146736]/15 bg-[#FAF9F5] p-4 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-semibold text-[#1A241E] dark:text-[#F5F1E8]">
            {slot.label}
          </h4>
          <p className="text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
            Locked frame ratio: {slot.aspect_ratio} · Drag image to pan, use slider
            to zoom (0.5x – 3.0x)
          </p>
          {isPortraitSlot ? (
            <p className="mt-0.5 text-[11px] font-medium text-[#146736] dark:text-[#6EE7A8]">
              Tip: Upload a background-removed transparent PNG/WebP portrait for the cleanest look.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#146736]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#146736] transition hover:bg-[#146736]/5 dark:border-[#2EB04B]/30 dark:bg-white/[0.06] dark:text-[#2EB04B]"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            {displayUrl ? 'Replace Photo' : 'Upload Photo'}
          </button>
          {slot.default_src ? (
            <button
              type="button"
              onClick={() =>
                onChange({
                  file: undefined,
                  previewUrl: undefined,
                  zoom: 1,
                  focusX: 50,
                  focusY: 50,
                  alt: slot.default_alt,
                  reset: true,
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-black/10 px-2.5 py-1.5 text-xs font-medium text-[#5D6B62] transition hover:bg-black/5 dark:border-white/10 dark:text-[#96A49B] dark:hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Default
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-[auto_1fr] md:items-start">
        {displayUrl ? (
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={cn(
              'relative w-full cursor-grab overflow-hidden rounded-xl border border-black/10 active:cursor-grabbing dark:border-white/15',
              isPortraitSlot
                ? 'bg-[repeating-conic-gradient(#EFECE4_0%_25%,#FFFFFF_0%_50%)] bg-[length:16px_16px] dark:bg-[repeating-conic-gradient(#0E1913_0%_25%,#14231B_0%_50%)]'
                : 'bg-[#EAE6DA] dark:bg-[#09110D]',
              aspectClass
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayUrl}
              alt={editState.alt || slot.default_alt}
              draggable={false}
              className="h-full w-full select-none object-cover transition-transform duration-75"
              style={{
                objectPosition: `${editState.focusX}% ${editState.focusY}%`,
                transform: `scale(${editState.zoom})`,
                transformOrigin: `${editState.focusX}% ${editState.focusY}%`,
              }}
            />

            <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
              {editState.zoom.toFixed(2)}x · {editState.focusX}% {editState.focusY}%
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              'flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#146736]/25 bg-white/60 p-4 text-center text-xs font-medium text-[#5D6B62] transition hover:border-[#146736]/50 hover:bg-white dark:border-white/15 dark:bg-white/[0.03] dark:text-[#96A49B]',
              aspectClass
            )}
          >
            <ImagePlus className="h-6 w-6 text-[#146736] dark:text-[#2EB04B]" />
            <span>Upload card photo</span>
          </button>
        )}

        <div className="space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#3F4D44] dark:text-[#B9C5BD]">
              <span className="inline-flex items-center gap-1.5">
                <ZoomIn className="h-3.5 w-3.5 text-[#146736] dark:text-[#2EB04B]" />
                Zoom Level
              </span>
              <span className="font-mono">{editState.zoom.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.05}
              value={editState.zoom}
              onChange={(e) =>
                onChange({
                  ...editState,
                  zoom: Number.parseFloat(e.target.value),
                  reset: false,
                })
              }
              className="w-full accent-[#146736] dark:accent-[#2EB04B]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#3F4D44] dark:text-[#B9C5BD]">
              <span>Image Alt Text (SEO &amp; Accessibility)</span>
              <span
                className={cn(
                  'font-mono text-[11px]',
                  altRemaining <= 15
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-[#6A7870]'
                )}
              >
                {editState.alt.length} / {slot.alt_max_length}
              </span>
            </div>
            <input
              type="text"
              value={editState.alt}
              maxLength={slot.alt_max_length}
              onChange={(e) =>
                onChange({
                  ...editState,
                  alt: e.target.value,
                  reset: false,
                })
              }
              className="w-full rounded-xl border border-black/12 bg-white px-3 py-2 text-xs text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0D1612] dark:text-[#F5F1E8] dark:focus:border-[#2EB04B]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
