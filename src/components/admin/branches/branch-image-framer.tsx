'use client';

import * as React from 'react';
import { Crop, Crosshair, RotateCcw, ZoomIn } from 'lucide-react';
import type {
  BranchFrameSetting,
  BranchImageFraming,
} from '@/features/branches/branches-data';
import { cn } from '@/lib/utils';

type FrameKey = 'hero' | 'info' | 'card';
type CropAspect = '16:9' | '4:3';

const FRAME_TABS: readonly { key: FrameKey; label: string }[] = [
  { key: 'hero', label: 'Hero Frame' },
  { key: 'info', label: 'Info Frame' },
  { key: 'card', label: 'Directory Card' },
];

const PRESETS = [
  { label: 'Top / Portrait', value: '50% 20%' },
  { label: 'Center', value: '50% 50%' },
  { label: 'Bottom', value: '50% 80%' },
] as const;

function parsePosition(pos: string): { x: number; y: number } {
  const parts = pos.trim().split(/\s+/);
  const x = Number.parseFloat(parts[0] ?? '50');
  const y = Number.parseFloat(parts[1] ?? '35');
  return {
    x: Number.isFinite(x) ? Math.min(100, Math.max(0, Math.round(x))) : 50,
    y: Number.isFinite(y) ? Math.min(100, Math.max(0, Math.round(y))) : 35,
  };
}

function resolveFrame(
  framing: BranchImageFraming | undefined,
  key: FrameKey,
  fallbackPosition: string
): Required<BranchFrameSetting> {
  const entry = framing?.[key];
  return {
    position: entry?.position || fallbackPosition || '50% 35%',
    scale: typeof entry?.scale === 'number' ? entry.scale : 1,
  };
}

interface BranchImageFramerProps {
  previewUrl: string;
  hasLocalFile: boolean;
  fallbackPosition: string;
  framing: BranchImageFraming;
  onFramingChange: (next: BranchImageFraming) => void;
  onCroppedFile: (file: File, nextPreviewUrl: string) => void;
}

export function BranchImageFramer({
  previewUrl,
  hasLocalFile,
  fallbackPosition,
  framing,
  onFramingChange,
  onCroppedFile,
}: BranchImageFramerProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = React.useState<FrameKey>('hero');
  const [dragging, setDragging] = React.useState(false);
  const [cropAspect, setCropAspect] = React.useState<CropAspect>('16:9');
  const [isApplyingCrop, setIsApplyingCrop] = React.useState(false);

  const heroFrame = resolveFrame(framing, 'hero', fallbackPosition);
  const infoFrame = resolveFrame(framing, 'info', fallbackPosition);
  const cardFrame = resolveFrame(framing, 'card', fallbackPosition);

  const activeFrame =
    activeTab === 'hero'
      ? heroFrame
      : activeTab === 'info'
        ? infoFrame
        : cardFrame;

  const focal = parsePosition(activeFrame.position);

  const updateActiveFrame = (patch: Partial<BranchFrameSetting>) => {
    const nextEntry: BranchFrameSetting = {
      position: patch.position ?? activeFrame.position,
      scale: patch.scale ?? activeFrame.scale,
    };
    onFramingChange({
      hero: heroFrame,
      info: infoFrame,
      card: cardFrame,
      [activeTab]: nextEntry,
    });
  };

  const updateFocalFromPointer = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(100, Math.max(0, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const y = Math.min(100, Math.max(0, Math.round(((clientY - rect.top) / rect.height) * 100)));
    updateActiveFrame({ position: `${x}% ${y}%` });
  };

  const handleApplyCrop = async () => {
    if (!previewUrl || !hasLocalFile) return;
    setIsApplyingCrop(true);
    try {
      const img = new window.Image();
      img.src = previewUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Image load failed'));
      });

      const targetWidth = 1280;
      const targetHeight = cropAspect === '16:9' ? 720 : 960;
      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const targetRatio = targetWidth / targetHeight;
      const srcRatio = img.naturalWidth / img.naturalHeight;

      let baseCropW: number;
      let baseCropH: number;
      if (srcRatio > targetRatio) {
        baseCropH = img.naturalHeight;
        baseCropW = baseCropH * targetRatio;
      } else {
        baseCropW = img.naturalWidth;
        baseCropH = baseCropW / targetRatio;
      }

      if (activeFrame.scale < 1) {
        ctx.save();
        ctx.filter = 'blur(24px)';
        ctx.globalAlpha = 0.55;
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        ctx.restore();

        const containScale = Math.min(
          targetWidth / img.naturalWidth,
          targetHeight / img.naturalHeight
        ) * activeFrame.scale;
        const drawW = img.naturalWidth * containScale;
        const drawH = img.naturalHeight * containScale;
        const dx = (targetWidth - drawW) / 2;
        const dy = (targetHeight - drawH) / 2;
        ctx.drawImage(img, dx, dy, drawW, drawH);
      } else {
        const cropW = baseCropW / activeFrame.scale;
        const cropH = baseCropH / activeFrame.scale;
        const maxOffsetX = Math.max(0, img.naturalWidth - cropW);
        const maxOffsetY = Math.max(0, img.naturalHeight - cropH);
        const sx = (focal.x / 100) * maxOffsetX;
        const sy = (focal.y / 100) * maxOffsetY;

        ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, targetWidth, targetHeight);
      }

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/webp', 0.9)
      );
      if (!blob) return;

      const croppedFile = new File([blob], `branch-framed-${Date.now()}.webp`, {
        type: 'image/webp',
      });
      const nextUrl = URL.createObjectURL(croppedFile);
      onFramingChange({
        hero: { position: '50% 50%', scale: 1 },
        info: { position: '50% 50%', scale: 1 },
        card: { position: '50% 50%', scale: 1 },
      });
      onCroppedFile(croppedFile, nextUrl);
    } finally {
      setIsApplyingCrop(false);
    }
  };

  if (!previewUrl) return null;

  return (
    <div className="mt-4 space-y-3.5 border-t border-[#C9A45C]/25 pt-4 dark:border-white/10">
      <svg aria-hidden="true" className="absolute h-0 w-0 overflow-hidden">
        <defs>
          <clipPath id="adminPreviewInfoClip" clipPathUnits="objectBoundingBox">
            <path d="M 0.03,0.40 C 0.03,0.17 0.28,0.04 0.56,0.03 C 0.77,0.02 0.97,0.15 0.97,0.34 L 0.97,0.96 C 0.75,0.98 0.34,0.95 0.03,0.98 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Header + Per-Frame Edit Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#146736] dark:text-[#6EE7A8]">
          <Crosshair className="h-3.5 w-3.5" />
          <span>Per-Frame Image Editor</span>
        </span>

        <div className="inline-flex rounded-full border border-[#C9A45C]/30 bg-white/75 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
          {FRAME_TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                data-testid={`frame-tab-${tab.key}`}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-semibold transition-all',
                  active
                    ? 'admin-liquid-btn-emerald'
                    : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-white'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Focal-Point Stage + Controls for Active Frame */}
      <div className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <div
            ref={stageRef}
            data-testid="focal-point-stage"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
              updateFocalFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (dragging) updateFocalFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => setDragging(false)}
            className="relative aspect-[16/10] w-full cursor-crosshair select-none overflow-hidden rounded-xl border border-[#C9A45C]/40 bg-[#EAE5D9] dark:border-white/15 dark:bg-[#0B1D15]"
          >
            {activeFrame.scale < 1 && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-xl"
              />
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt={`Edit ${activeTab} focal point`}
              draggable={false}
              style={{
                objectPosition:
                  activeFrame.scale < 1 ? '50% 50%' : `${focal.x}% ${focal.y}%`,
                transform: `scale(${activeFrame.scale})`,
                transformOrigin:
                  activeFrame.scale < 1 ? '50% 50%' : `${focal.x}% ${focal.y}%`,
              }}
              className={cn(
                'relative h-full w-full transition-transform duration-150',
                activeFrame.scale < 1 ? 'object-contain' : 'object-cover'
              )}
            />
            <div
              style={{ left: `${focal.x}%`, top: `${focal.y}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#146736]/90 shadow-lg ring-2 ring-[#C9A45C]/80">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </span>
            </div>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[#5C6A61] dark:text-[#8E9B92]">
            <span>Drag focal dot for {FRAME_TABS.find((t) => t.key === activeTab)?.label}</span>
            <span data-testid="focal-point-value" className="font-mono font-semibold">
              {focal.x}% {focal.y}% · {activeFrame.scale.toFixed(1)}x
            </span>
          </div>
        </div>

        {/* Active Frame Controls */}
        <div className="flex flex-col justify-between gap-2.5 sm:col-span-6">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#5C6A61] dark:text-[#8E9B92]">
              Quick Position ({FRAME_TABS.find((t) => t.key === activeTab)?.label})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  data-testid={`focal-preset-${preset.value.replace(/[^a-zA-Z0-9]/g, '-')}`}
                  onClick={() => updateActiveFrame({ position: preset.value })}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all',
                    activeFrame.position === preset.value
                      ? 'admin-liquid-btn-emerald'
                      : 'admin-liquid-btn-glass text-[#35423A] dark:text-[#D5DFD8]'
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[#C9A45C]/25 bg-white/70 p-2.5 dark:border-white/10 dark:bg-white/[0.04]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#5C6A61] dark:text-[#8E9B92]">
                <ZoomIn className="h-3 w-3" />
                <span>Frame Zoom {activeFrame.scale.toFixed(1)}x</span>
              </span>
              <button
                type="button"
                onClick={() => updateActiveFrame({ position: '50% 35%', scale: 1 })}
                title="Reset active frame"
                className="admin-liquid-btn-glass flex h-6 w-6 items-center justify-center rounded-full text-[#4E5B52] dark:text-[#B8C4BC]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>

            <input
              type="range"
              min={0.5}
              max={1.8}
              step={0.1}
              value={activeFrame.scale}
              data-testid="frame-zoom-slider"
              onChange={(e) =>
                updateActiveFrame({ scale: Number(e.target.value) })
              }
              aria-label="Frame zoom"
              className="w-full accent-[#146736]"
            />

            {hasLocalFile && (
              <div className="flex items-center gap-2 border-t border-[#C9A45C]/20 pt-2 dark:border-white/10">
                <div className="inline-flex gap-1">
                  {(['16:9', '4:3'] as const).map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setCropAspect(ratio)}
                      className={cn(
                        'rounded-md px-2 py-0.5 text-[10px] font-bold',
                        cropAspect === ratio
                          ? 'bg-[#146736] text-white'
                          : 'bg-black/5 text-[#5C6A61] dark:bg-white/10 dark:text-[#B8C4BC]'
                      )}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={isApplyingCrop}
                  onClick={handleApplyCrop}
                  data-testid="apply-image-crop"
                  className="admin-liquid-btn-emerald inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
                >
                  <Crop className="h-3 w-3" />
                  <span>{isApplyingCrop ? 'Cropping...' : `Crop Source (${cropAspect})`}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Multi-Frame Previews (Click any card to edit that frame) */}
      <div>
        <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#5C6A61] dark:text-[#8E9B92]">
          Click Any Frame Preview to Edit Individually
        </span>
        <div className="grid grid-cols-3 gap-2.5">
          {/* 1. Redesigned Hero Architectural Window Frame */}
          <button
            type="button"
            onClick={() => setActiveTab('hero')}
            className={cn(
              'rounded-xl border p-2 text-left transition-all',
              activeTab === 'hero'
                ? 'border-[#146736] bg-[#146736]/[0.06] ring-2 ring-[#146736]/20 dark:border-[#2EB04B]'
                : 'border-[#C9A45C]/30 bg-[#F7F5F0] dark:border-white/10 dark:bg-[#080909]'
            )}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-tl-[10px] rounded-tr-[34px] rounded-br-[10px] rounded-bl-[24px] border border-[#C9A45C]/60 bg-[#E9E4D8] p-0.5 dark:bg-[#0B2017]">
              <div className="relative h-full w-full overflow-hidden rounded-tl-[8px] rounded-tr-[30px] rounded-br-[8px] rounded-bl-[20px]">
                {heroFrame.scale < 1 && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-md"
                  />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Hero frame preview"
                  style={{
                    objectPosition:
                      heroFrame.scale < 1 ? '50% 50%' : heroFrame.position,
                    transform:
                      heroFrame.scale !== 1
                        ? `scale(${heroFrame.scale})`
                        : undefined,
                    transformOrigin:
                      heroFrame.scale < 1 ? '50% 50%' : heroFrame.position,
                  }}
                  className={cn(
                    'relative h-full w-full',
                    heroFrame.scale < 1 ? 'object-contain' : 'object-cover'
                  )}
                />
              </div>
            </div>
            <p className="mt-1 text-center text-[10px] font-semibold text-[#4E5B52] dark:text-[#B8C4BC]">
              Hero Frame
            </p>
          </button>

          {/* 2. Info Sculpted Arch Preview */}
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={cn(
              'rounded-xl border p-2 text-left transition-all',
              activeTab === 'info'
                ? 'border-[#146736] bg-[#146736]/[0.06] ring-2 ring-[#146736]/20 dark:border-[#2EB04B]'
                : 'border-[#C9A45C]/30 bg-[#F7F3EA] dark:border-white/10 dark:bg-[#05110B]'
            )}
          >
            <div className="relative mx-auto aspect-[4/3] w-4/5 overflow-hidden">
              <div
                style={{ clipPath: 'url(#adminPreviewInfoClip)' }}
                className="relative h-full w-full overflow-hidden bg-[#EAE2D0] dark:bg-[#091A12]"
              >
                {infoFrame.scale < 1 && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-md"
                  />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Info frame preview"
                  style={{
                    objectPosition:
                      infoFrame.scale < 1 ? '50% 50%' : infoFrame.position,
                    transform:
                      infoFrame.scale !== 1
                        ? `scale(${infoFrame.scale})`
                        : undefined,
                    transformOrigin:
                      infoFrame.scale < 1 ? '50% 50%' : infoFrame.position,
                  }}
                  className={cn(
                    'relative h-full w-full',
                    infoFrame.scale < 1 ? 'object-contain' : 'object-cover'
                  )}
                />
              </div>
            </div>
            <p className="mt-1 text-center text-[10px] font-semibold text-[#4E5B52] dark:text-[#B8C4BC]">
              Info Frame
            </p>
          </button>

          {/* 3. Directory 16:9 Card Preview */}
          <button
            type="button"
            onClick={() => setActiveTab('card')}
            className={cn(
              'rounded-xl border p-2 text-left transition-all',
              activeTab === 'card'
                ? 'border-[#146736] bg-[#146736]/[0.06] ring-2 ring-[#146736]/20 dark:border-[#2EB04B]'
                : 'border-[#C9A45C]/30 bg-[#FAF9F5] dark:border-white/10 dark:bg-[#0B1D15]'
            )}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#E9E4D8] dark:bg-[#0B2017]">
              {cardFrame.scale < 1 && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-md"
                />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Directory card preview"
                style={{
                  objectPosition:
                    cardFrame.scale < 1 ? '50% 50%' : cardFrame.position,
                  transform:
                    cardFrame.scale !== 1
                      ? `scale(${cardFrame.scale})`
                      : undefined,
                  transformOrigin:
                    cardFrame.scale < 1 ? '50% 50%' : cardFrame.position,
                }}
                className={cn(
                  'relative h-full w-full',
                  cardFrame.scale < 1 ? 'object-contain' : 'object-cover'
                )}
              />
            </div>
            <p className="mt-1 text-center text-[10px] font-semibold text-[#4E5B52] dark:text-[#B8C4BC]">
              Directory Card
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
