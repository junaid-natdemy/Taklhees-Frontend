'use client';

import * as React from 'react';
import {
  Camera,
  RotateCcw,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const STAGE_SIZE = 216;
const OUTPUT_SIZE = 320;
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_INPUT_BYTES = 8 * 1024 * 1024; // 8 MB pre-crop raw photo limit

interface CircleAvatarCropperProps {
  existingUrl?: string;
  initials: string;
  cleared?: boolean;
  onCroppedFile: (file: File | null, previewUrl: string | null) => void;
  onClearExisting?: () => void;
  compact?: boolean;
  label?: string;
}

export function CircleAvatarCropper({
  existingUrl,
  initials,
  cleared = false,
  onCroppedFile,
  onClearExisting,
  compact = false,
  label = 'Client Profile Photo',
}: CircleAvatarCropperProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const loadedImageRef = React.useRef<HTMLImageElement | null>(null);
  const objectUrlRef = React.useRef<string | null>(null);

  const [rawSrc, setRawSrc] = React.useState<string | null>(null);
  const [naturalSize, setNaturalSize] = React.useState<{
    w: number;
    h: number;
  } | null>(null);
  const [zoom, setZoom] = React.useState<number>(1);
  const [offset, setOffset] = React.useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [previewThumbUrl, setPreviewThumbUrl] = React.useState<string | null>(
    null
  );
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const dragStateRef = React.useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  React.useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const clampOffset = React.useCallback(
    (
      nextX: number,
      nextY: number,
      targetZoom: number,
      nat: { w: number; h: number } | null
    ) => {
      if (!nat) return { x: 0, y: 0 };
      const baseScale = Math.max(STAGE_SIZE / nat.w, STAGE_SIZE / nat.h);
      const dispW = nat.w * baseScale * targetZoom;
      const dispH = nat.h * baseScale * targetZoom;
      const maxX = Math.max(0, (dispW - STAGE_SIZE) / 2);
      const maxY = Math.max(0, (dispH - STAGE_SIZE) / 2);
      return {
        x: Math.max(-maxX, Math.min(maxX, nextX)),
        y: Math.max(-maxY, Math.min(maxY, nextY)),
      };
    },
    []
  );

  const exportCroppedWebp = React.useCallback(
    (
      targetZoom: number,
      targetOffset: { x: number; y: number },
      nat: { w: number; h: number } | null,
      imgEl: HTMLImageElement | null
    ) => {
      if (!nat || !imgEl) return;
      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const baseScale = Math.max(STAGE_SIZE / nat.w, STAGE_SIZE / nat.h);
      const ratio = OUTPUT_SIZE / STAGE_SIZE;
      const drawW = nat.w * baseScale * targetZoom * ratio;
      const drawH = nat.h * baseScale * targetZoom * ratio;
      const drawX = OUTPUT_SIZE / 2 - drawW / 2 + targetOffset.x * ratio;
      const drawY = OUTPUT_SIZE / 2 - drawH / 2 + targetOffset.y * ratio;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imgEl, drawX, drawY, drawW, drawH);

      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const file = new File([blob], `avatar-${Date.now()}.webp`, {
            type: 'image/webp',
          });
          const dataUrl = canvas.toDataURL('image/webp', 0.9);
          setPreviewThumbUrl(dataUrl);
          onCroppedFile(file, dataUrl);
        },
        'image/webp',
        0.9
      );
    },
    [onCroppedFile]
  );

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      setErrorMsg('Please select a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_INPUT_BYTES) {
      setErrorMsg('Photo must be smaller than 8 MB.');
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
    }
    const nextUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextUrl;

    const img = new window.Image();
    img.onload = () => {
      const nat = { w: img.naturalWidth || 1, h: img.naturalHeight || 1 };
      loadedImageRef.current = img;
      setNaturalSize(nat);
      setRawSrc(nextUrl);
      setZoom(1);
      const centered = { x: 0, y: 0 };
      setOffset(centered);
      exportCroppedWebp(1, centered, nat, img);
    };
    img.onerror = () => {
      setErrorMsg('Could not decode this image file.');
    };
    img.src = nextUrl;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rawSrc) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !naturalSize) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    const clamped = clampOffset(
      dragStateRef.current.originX + dx,
      dragStateRef.current.originY + dy,
      zoom,
      naturalSize
    );
    setOffset(clamped);
  };

  const handlePointerUp = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    exportCroppedWebp(zoom, offset, naturalSize, loadedImageRef.current);
  };

  const handleZoomChange = (nextZoomRaw: number) => {
    const nextZoom = Math.max(1, Math.min(3, Number(nextZoomRaw.toFixed(2))));
    const clamped = clampOffset(offset.x, offset.y, nextZoom, naturalSize);
    setZoom(nextZoom);
    setOffset(clamped);
    exportCroppedWebp(nextZoom, clamped, naturalSize, loadedImageRef.current);
  };

  const handleResetCrop = () => {
    setZoom(1);
    const centered = { x: 0, y: 0 };
    setOffset(centered);
    exportCroppedWebp(1, centered, naturalSize, loadedImageRef.current);
  };

  const handleClearPhoto = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    loadedImageRef.current = null;
    setRawSrc(null);
    setNaturalSize(null);
    setPreviewThumbUrl(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setErrorMsg(null);
    onCroppedFile(null, null);
    onClearExisting?.();
  };

  const effectivePreview =
    previewThumbUrl ?? (!cleared && existingUrl ? existingUrl : null);

  const stageTransformStyle = React.useMemo(() => {
    if (!naturalSize) return undefined;
    const baseScale = Math.max(
      STAGE_SIZE / naturalSize.w,
      STAGE_SIZE / naturalSize.h
    );
    const dispW = naturalSize.w * baseScale * zoom;
    const dispH = naturalSize.h * baseScale * zoom;
    return {
      width: `${dispW}px`,
      height: `${dispH}px`,
      left: `${STAGE_SIZE / 2 - dispW / 2 + offset.x}px`,
      top: `${STAGE_SIZE / 2 - dispH / 2 + offset.y}px`,
    };
  }, [naturalSize, zoom, offset]);

  return (
    <div className="space-y-3 rounded-2xl border border-[#146736]/15 bg-[#FAF8F2]/90 p-3.5 dark:border-white/12 dark:bg-white/[0.03]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFilePicked}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Live Circular Card Preview Badge */}
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#C9A45C]/65 bg-[#146736]/10 text-sm font-bold text-[#146736] shadow-xs dark:border-[#E5C158]/50 dark:bg-[#20B765]/15 dark:text-[#2EB04B]">
            {effectivePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={effectivePreview}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials || 'TB'}</span>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold text-[#1A241E] dark:text-[#F5F1E8]">
              {label}{' '}
              <span className="font-normal text-[#6C7770] dark:text-[#96A49B]">
                (Optional)
              </span>
            </p>
            <p className="text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
              {effectivePreview
                ? 'Drag & zoom inside circle like WhatsApp/Instagram.'
                : `No photo — auto-uses monogram "${initials || 'TB'}".`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#146736]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#146736] shadow-xs transition hover:bg-[#146736]/5 dark:border-[#2EB04B]/30 dark:bg-white/[0.06] dark:text-[#2EB04B]"
          >
            {effectivePreview ? (
              <>
                <Camera className="h-3.5 w-3.5" />
                Change Photo
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5" />
                Upload Photo
              </>
            )}
          </button>

          {effectivePreview ? (
            <button
              type="button"
              onClick={handleClearPhoto}
              className="inline-flex items-center gap-1 rounded-xl border border-[#C2242B]/20 px-2.5 py-1.5 text-xs font-medium text-[#C2242B] transition hover:bg-[#C2242B]/10 dark:text-[#F26B71]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Use Initials
            </button>
          ) : null}
        </div>
      </div>

      {errorMsg ? (
        <p className="text-xs font-medium text-[#C2242B] dark:text-[#F26B71]">
          {errorMsg}
        </p>
      ) : null}

      {/* WhatsApp / Instagram-Style Interactive Circular Cropper Stage */}
      {rawSrc && stageTransformStyle ? (
        <div
          className={cn(
            'flex flex-col items-center gap-3 rounded-2xl border border-black/10 bg-[#0A130E] p-3.5 dark:border-white/15',
            !compact && 'sm:flex-row sm:items-center sm:justify-center sm:gap-5'
          )}
        >
          <div
            role="application"
            aria-label="Drag photo to position inside circular crop frame"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: STAGE_SIZE, height: STAGE_SIZE }}
            className="relative shrink-0 cursor-grab touch-none select-none overflow-hidden rounded-xl bg-black active:cursor-grabbing"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={rawSrc}
              alt="Crop source"
              draggable={false}
              style={stageTransformStyle}
              className="pointer-events-none absolute max-w-none select-none"
            />

            {/* Circular Vignette Cutout Ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-white/90 shadow-[0_0_0_999px_rgba(5,11,8,0.68)]"
            />
          </div>

          <div className="w-full max-w-[230px] space-y-2.5 text-white">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
              <span>Zoom &amp; Position</span>
              <span className="font-mono text-[#E5C158]">
                {zoom.toFixed(2)}x
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => handleZoomChange(zoom - 0.15)}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                aria-label="Profile photo zoom"
                className="h-1.5 flex-1 cursor-pointer accent-[#2EB04B]"
              />
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => handleZoomChange(zoom + 0.15)}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-white/60">
                Drag photo to center face
              </span>
              <button
                type="button"
                onClick={handleResetCrop}
                className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-medium text-white/90 transition hover:bg-white/20"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
