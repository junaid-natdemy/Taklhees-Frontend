'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  FlipHorizontal2,
  FlipVertical2,
  Loader2,
  Move,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface GalleryImageCropperProps {
  open: boolean;
  imageSrc: string;
  fileName?: string;
  outputWidth?: number;
  outputHeight?: number;
  frameLabel?: string;
  applyLabel?: string;
  onCancel: () => void;
  onCropComplete: (croppedFile: File, previewUrl: string) => void;
}

export function GalleryImageCropper({
  open,
  imageSrc,
  fileName = 'gallery-photo.webp',
  outputWidth = 1600,
  outputHeight = 1200,
  frameLabel = 'Exact 4:3 Exhibition Frame',
  applyLabel = 'Apply 4:3 Crop',
  onCancel,
  onCropComplete,
}: GalleryImageCropperProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  const [naturalSize, setNaturalSize] = React.useState<{
    w: number;
    h: number;
  } | null>(null);
  const [boxSize, setBoxSize] = React.useState<{ w: number; h: number }>({
    w: 480,
    h: 360,
  });

  const [zoom, setZoom] = React.useState(1);
  const [rotation, setRotation] = React.useState(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = React.useState(false);
  const [flipV, setFlipV] = React.useState(false);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);

  const dragStartRef = React.useRef<{
    clientX: number;
    clientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  // Measure the 4:3 viewport box responsively
  React.useEffect(() => {
    if (!open) return;
    const measure = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoxSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [open]);

  // Reset transform state when imageSrc changes
  React.useEffect(() => {
    if (!open || !imageSrc) return;
    setZoom(1);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setOffset({ x: 0, y: 0 });
    setLoadError(null);
    setNaturalSize(null);

    let cancelled = false;
    let objectUrlToRevoke: string | null = null;

    const loadImage = async () => {
      try {
        let usableSrc = imageSrc;
        // Fetch remote/media URLs as blob so canvas export stays untainted
        if (!imageSrc.startsWith('blob:') && !imageSrc.startsWith('data:')) {
          const res = await fetch(imageSrc);
          if (res.ok) {
            const blob = await res.blob();
            usableSrc = URL.createObjectURL(blob);
            objectUrlToRevoke = usableSrc;
          }
        }

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (cancelled) return;
          imgRef.current = img;
          setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
        };
        img.onerror = () => {
          if (cancelled) return;
          setLoadError('Could not load image for cropping.');
        };
        img.src = usableSrc;
      } catch {
        if (!cancelled) {
          setLoadError('Could not load image for cropping.');
        }
      }
    };

    void loadImage();

    return () => {
      cancelled = true;
      if (objectUrlToRevoke) {
        URL.revokeObjectURL(objectUrlToRevoke);
      }
    };
  }, [open, imageSrc]);

  // Base scale so the rotated image always covers the 4:3 box at zoom = 1
  const { baseScale, maxOffsetX, maxOffsetY } = React.useMemo(() => {
    if (!naturalSize) {
      return { baseScale: 1, maxOffsetX: 0, maxOffsetY: 0 };
    }
    const swapped = rotation % 180 !== 0;
    const effW = swapped ? naturalSize.h : naturalSize.w;
    const effH = swapped ? naturalSize.w : naturalSize.h;
    const scale = Math.max(boxSize.w / effW, boxSize.h / effH);
    const renderedW = effW * scale * zoom;
    const renderedH = effH * scale * zoom;
    return {
      baseScale: scale,
      maxOffsetX: Math.max(0, (renderedW - boxSize.w) / 2),
      maxOffsetY: Math.max(0, (renderedH - boxSize.h) / 2),
    };
  }, [naturalSize, rotation, boxSize, zoom]);

  const clampOffset = React.useCallback(
    (x: number, y: number) => ({
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, x)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, y)),
    }),
    [maxOffsetX, maxOffsetY]
  );

  // Re-clamp whenever zoom/rotation changes
  React.useEffect(() => {
    setOffset((prev) => clampOffset(prev.x, prev.y));
  }, [clampOffset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!naturalSize) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    setOffset(
      clampOffset(
        dragStartRef.current.startX + dx,
        dragStartRef.current.startY + dy
      )
    );
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => Math.max(1, Math.min(3, Number((z + delta).toFixed(2)))));
  };

  const handleApplyCrop = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize) return;

    setExporting(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      // Scale factor from preview box to target output canvas
      const ratioX = outputWidth / boxSize.w;
      const ratioY = outputHeight / boxSize.h;
      const drawScale = baseScale * zoom * ratioX;

      ctx.clearRect(0, 0, outputWidth, outputHeight);
      ctx.save();
      ctx.translate(
        outputWidth / 2 + offset.x * ratioX,
        outputHeight / 2 + offset.y * ratioY
      );
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -drawScale : drawScale, flipV ? -drawScale : drawScale);
      ctx.drawImage(img, -naturalSize.w / 2, -naturalSize.h / 2);
      ctx.restore();

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/webp', 0.92)
      );
      if (!blob) throw new Error('Failed to encode cropped image');

      const baseName = fileName.replace(/\.[^.]+$/, '') || 'photo';
      const croppedFile = new File([blob], `${baseName}-cropped.webp`, {
        type: 'image/webp',
      });
      const croppedPreviewUrl = URL.createObjectURL(croppedFile);
      onCropComplete(croppedFile, croppedPreviewUrl);
    } catch {
      setLoadError('Could not export cropped image. Try uploading a local file.');
    } finally {
      setExporting(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={frameLabel}
    >
      <div
        onClick={() => !exporting && onCancel()}
        className="fixed inset-0 bg-[#050B08]/35 backdrop-blur-sm"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[26px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.98] shadow-2xl dark:border-[#C9A45C]/30 dark:bg-[#08140F]/[0.98]">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#C9A45C]/20 px-5 py-3.5 dark:border-white/[0.08]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8E794E] dark:text-[#D4B46A]">
              {frameLabel}
            </p>
            <h3 className="font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              Crop, Rotate &amp; Flip Photo
            </h3>
          </div>
          <button
            type="button"
            disabled={exporting}
            onClick={onCancel}
            aria-label="Close cropper"
            className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Crop Viewport */}
        <div className="flex flex-1 flex-col items-center gap-3 overflow-y-auto bg-[#101814]/[0.04] px-5 py-4 dark:bg-black/30">
          {loadError ? (
            <div
              style={{
                aspectRatio: `${outputWidth} / ${outputHeight}`,
                width:
                  outputHeight > outputWidth
                    ? 'min(100%, 280px)'
                    : 'min(100%, 440px)',
                maxHeight: '46vh',
              }}
              className="flex items-center justify-center rounded-[16px] border border-[#C2242B]/30 bg-[#C2242B]/10 p-6 text-center text-xs font-semibold text-[#C2242B]"
            >
              {loadError}
            </div>
          ) : (
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
              style={{
                aspectRatio: `${outputWidth} / ${outputHeight}`,
                width:
                  outputHeight > outputWidth
                    ? 'min(100%, 280px)'
                    : 'min(100%, 440px)',
                maxHeight: '46vh',
              }}
              className={cn(
                'relative shrink-0 select-none overflow-hidden rounded-[16px] border-2 border-[#C9A45C] bg-[#0B1410] shadow-xl touch-none',
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              )}
            >
              {naturalSize ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={imgRef.current?.src || imageSrc}
                  alt="Crop preview"
                  draggable={false}
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '50%',
                    width: `${naturalSize.w}px`,
                    height: `${naturalSize.h}px`,
                    maxWidth: 'none',
                    maxHeight: 'none',
                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${rotation}deg) scale(${
                      baseScale * zoom * (flipH ? -1 : 1)
                    }, ${baseScale * zoom * (flipV ? -1 : 1)})`,
                  }}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-white/70">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              )}

              {/* Subtle 3x3 Rule-of-Thirds Grid (like WhatsApp cropper) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
              >
                {Array.from({ length: 9 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="border border-white/15"
                  />
                ))}
              </div>

              <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-[10.5px] font-medium text-white backdrop-blur-xs">
                <Move className="h-3 w-3" />
                <span>Drag to position · Scroll to zoom</span>
              </div>
            </div>
          )}

          {/* Controls: Zoom + Rotate + Flip */}
          <div className="flex w-full max-w-[480px] flex-col gap-3">
            {/* Zoom Slider */}
            <div className="flex items-center gap-3 rounded-2xl border border-[#C9A45C]/25 bg-white/80 px-4 py-2 dark:border-white/10 dark:bg-white/[0.04]">
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))
                }
                aria-label="Zoom out"
                className="text-[#35423A] hover:text-[#146736] dark:text-[#D5DFD8]"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="Zoom level"
                className="h-1.5 flex-1 cursor-pointer accent-[#146736]"
              />
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))
                }
                aria-label="Zoom in"
                className="text-[#35423A] hover:text-[#146736] dark:text-[#D5DFD8]"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <span className="w-10 text-right font-mono text-[11px] font-semibold text-[#55635A] dark:text-[#98A69C]">
                {zoom.toFixed(1)}x
              </span>
            </div>

            {/* Rotate & Flip Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 270) % 360)}
                  className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>-90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>+90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((f) => !f)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition',
                    flipH
                      ? 'admin-liquid-btn-emerald'
                      : 'admin-liquid-btn-glass text-[#35423A] dark:text-[#D5DFD8]'
                  )}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  <span>Flip H</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((f) => !f)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition',
                    flipV
                      ? 'admin-liquid-btn-emerald'
                      : 'admin-liquid-btn-glass text-[#35423A] dark:text-[#D5DFD8]'
                  )}
                >
                  <FlipVertical2 className="h-3.5 w-3.5" />
                  <span>Flip V</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setRotation(0);
                  setFlipH(false);
                  setFlipV(false);
                  setOffset({ x: 0, y: 0 });
                }}
                className="text-xs font-semibold text-[#66736A] hover:text-[#146736] dark:text-[#98A69C]"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <button
            type="button"
            disabled={exporting}
            onClick={onCancel}
            className="admin-liquid-btn-glass rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={exporting || !naturalSize || Boolean(loadError)}
            onClick={handleApplyCrop}
            className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
          >
            {exporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Check className="h-3.5 w-3.5" />
            )}
            <span>{applyLabel}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
