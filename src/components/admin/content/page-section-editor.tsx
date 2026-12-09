'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useOptionalAdminSession } from '@/components/admin/admin-shell';
import { AdminContentEditorSkeleton } from '@/components/admin/ui/admin-skeletons';
import { buildAdminHref } from '@/config/admin-nav';
import {
  fetchAdminPageDetail,
  resetAdminPageSection,
  saveAdminPageSection,
  type CmsPageDetail,
  type CmsRepeaterFieldSchema,
  type CmsScalarFieldSchema,
  type CmsSectionContentMap,
  type CmsSectionDetail,
} from '@/lib/api/pages';
import { getApiErrorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';
import {
  SectionImageSlotEditor,
  type PendingMediaEdit,
} from './section-image-slot-editor';

const LINK_PAGE_OPTIONS = [
  { label: 'Home Page', route: '/ae' },
  { label: 'About Us', route: '/ae/about' },
  { label: 'Services', route: '/ae/services' },
  { label: 'Service Categories (Scroll Anchor)', route: '#service-categories' },
  { label: 'Branches', route: '/ae/branches' },
  { label: 'Gallery', route: '/ae/gallery' },
  { label: 'Career', route: '/ae/career' },
  { label: 'Blog & Insights', route: '/ae/blog' },
  { label: 'Contact Us', route: '/ae/contact' },
  { label: 'India Academy', route: '/in' },
] as const;

function CmsPageRouteSelect({
  value,
  maxLength,
  onChange,
}: {
  value: string;
  maxLength: number;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [customMode, setCustomMode] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const matched = LINK_PAGE_OPTIONS.find((opt) => opt.route === value);
  const isCustom = customMode || (!matched && value.length > 0);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative space-y-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-left text-sm text-[#1A241E] transition hover:border-[#146736]/45 focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8] dark:hover:border-[#2EB04B]/45"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#146736]/10 text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#2EB04B]">
            <Link2 className="h-3.5 w-3.5" />
          </span>
          <span className="truncate font-medium">
            {matched
              ? matched.label
              : value
                ? `Custom Link`
                : 'Select destination page'}
          </span>
          {value ? (
            <span className="hidden rounded-md bg-black/5 px-2 py-0.5 font-mono text-[11px] text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B] sm:inline-block">
              {value}
            </span>
          ) : null}
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-[#5D6B62] transition-transform duration-200 dark:text-[#96A49B]',
            open && 'rotate-180 text-[#146736] dark:text-[#2EB04B]'
          )}
        />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 z-40 mt-1 max-h-64 overflow-y-auto rounded-2xl border border-[#146736]/18 bg-white/95 p-1.5 shadow-[0_18px_40px_-14px_rgba(10,35,20,0.28)] backdrop-blur-xl dark:border-white/15 dark:bg-[#0F1B15]/95 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.85)]">
          {LINK_PAGE_OPTIONS.map((option) => {
            const active = !customMode && value === option.route;
            return (
              <button
                key={option.route}
                type="button"
                onClick={() => {
                  setCustomMode(false);
                  onChange(option.route);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition',
                  active
                    ? 'bg-[#146736] text-white dark:bg-[#20B765] dark:text-[#041A0E]'
                    : 'text-[#233128] hover:bg-[#146736]/8 dark:text-[#E8EFEA] dark:hover:bg-white/[0.08]'
                )}
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Check
                    className={cn('h-3.5 w-3.5', active ? 'opacity-100' : 'opacity-0')}
                  />
                  {option.label}
                </span>
                <span
                  className={cn(
                    'font-mono text-[11px]',
                    active
                      ? 'text-white/85 dark:text-[#041A0E]/80'
                      : 'text-[#66756C] dark:text-[#8E9C93]'
                  )}
                >
                  {option.route}
                </span>
              </button>
            );
          })}
          <div className="my-1 border-t border-black/5 dark:border-white/10" />
          <button
            type="button"
            onClick={() => {
              setCustomMode(true);
              setOpen(false);
            }}
            className={cn(
              'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition',
              isCustom
                ? 'bg-[#146736]/12 font-semibold text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#2EB04B]'
                : 'text-[#4F5D54] hover:bg-black/5 dark:text-[#A4B2A9] dark:hover:bg-white/[0.06]'
            )}
          >
            <span className="flex items-center gap-2">
              <Check
                className={cn('h-3.5 w-3.5', isCustom ? 'opacity-100' : 'opacity-0')}
              />
              Custom External URL / Path...
            </span>
          </button>
        </div>
      ) : null}

      {isCustom ? (
        <input
          type="text"
          value={value}
          maxLength={maxLength}
          placeholder="https://... or /ae/..."
          onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
          className="w-full rounded-xl border border-[#146736]/25 bg-white px-3.5 py-2 font-mono text-xs text-[#1A241E] transition focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8] dark:focus:border-[#2EB04B]"
        />
      ) : null}
    </div>
  );
}

function CmsMetricTargetSelect({
  value,
  metrics,
  onChange,
}: {
  value: string;
  metrics: Record<string, string>[];
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedIndex = metrics.findIndex((m) => m.media_key === value);
  const selectedMetric = selectedIndex >= 0 ? metrics[selectedIndex] : null;

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-black/12 bg-white px-3 py-2 text-left text-xs text-[#1A241E] transition hover:border-[#146736]/45 focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
      >
        <span className="truncate font-semibold">
          {selectedMetric
            ? `Card #${selectedIndex + 1} · ${selectedMetric.value} ${selectedMetric.label}`
            : 'Select Target Card'}
        </span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-[#5D6B62] transition-transform duration-200 dark:text-[#96A49B]',
            open && 'rotate-180 text-[#146736] dark:text-[#2EB04B]'
          )}
        />
      </button>

      {open ? (
        <div className="absolute left-0 right-0 z-40 mt-1 max-h-56 overflow-y-auto rounded-2xl border border-[#146736]/18 bg-white/95 p-1.5 shadow-[0_18px_40px_-14px_rgba(10,35,20,0.28)] backdrop-blur-xl dark:border-white/15 dark:bg-[#0F1B15]/95">
          {metrics.map((m, idx) => {
            const key = m.media_key || `card_${idx}`;
            const active = value === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition',
                  active
                    ? 'bg-[#146736] text-white dark:bg-[#20B765] dark:text-[#041A0E]'
                    : 'text-[#233128] hover:bg-[#146736]/8 dark:text-[#E8EFEA] dark:hover:bg-white/[0.08]'
                )}
              >
                <span className="flex items-center gap-2 truncate font-medium">
                  <Check
                    className={cn('h-3.5 w-3.5 shrink-0', active ? 'opacity-100' : 'opacity-0')}
                  />
                  <span className="truncate">
                    #{idx + 1} · {m.value} {m.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

interface ScalarFieldInputProps {
  field: CmsScalarFieldSchema;
  value: string;
  onChange: (next: string) => void;
  metricOptions?: Record<string, string>[];
}

function ScalarFieldInput({
  field,
  value,
  onChange,
  metricOptions,
}: ScalarFieldInputProps) {
  if (field.type === 'hidden_id') {
    return null;
  }

  const len = value.length;
  const ratio = field.max_length > 0 ? len / field.max_length : 0;
  const isNearLimit = ratio >= 0.85;
  const isAtLimit = len >= field.max_length;
  const hideCounter =
    field.type === 'url' ||
    field.type === 'metric_select' ||
    field.type === 'range' ||
    field.type === 'toggle';

  const numericRangeValue = Math.max(
    15,
    Math.min(80, Number(value || field.default || 34) || 34)
  );

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
          {field.label}
          {field.required ? (
            <span className="ml-1 text-[#C2242B]">*</span>
          ) : null}
        </label>
        {!hideCounter ? (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 font-mono text-[11px] font-medium',
              isAtLimit
                ? 'bg-[#C2242B]/12 text-[#C2242B] dark:text-[#F26B71]'
                : isNearLimit
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'bg-black/5 text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B]'
            )}
          >
            {len} / {field.max_length}
          </span>
        ) : null}
      </div>

      {field.type === 'url' ? (
        <CmsPageRouteSelect
          value={value}
          maxLength={field.max_length}
          onChange={onChange}
        />
      ) : field.type === 'range' ? (
        <div className="space-y-2.5 rounded-2xl border border-[#146736]/15 bg-[#FAF9F5] p-3.5 dark:border-white/12 dark:bg-white/[0.03]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1A241E] dark:text-[#F5F1E8]">
              Speed:{' '}
              <span className="font-mono text-[#146736] dark:text-[#6EE7A8]">
                {numericRangeValue}
              </span>{' '}
              <span className="font-normal text-[#66756C] dark:text-[#8E9C93]">
                (
                {numericRangeValue <= 24
                  ? 'Slow & Gentle'
                  : numericRangeValue >= 50
                    ? 'Fast'
                    : 'Balanced'}
                )
              </span>
            </span>
            <div className="flex items-center gap-1.5">
              {[
                { label: 'Slow', val: '18' },
                { label: 'Balanced', val: '34' },
                { label: 'Fast', val: '56' },
              ].map((preset) => (
                <button
                  key={preset.val}
                  type="button"
                  onClick={() => onChange(preset.val)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition',
                    String(numericRangeValue) === preset.val
                      ? 'bg-[#146736] text-white dark:bg-[#20B765] dark:text-[#041A0E]'
                      : 'border border-black/10 bg-white text-[#46534B] hover:border-[#146736]/40 dark:border-white/15 dark:bg-white/[0.06] dark:text-[#B9C5BD]'
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#66756C]">
              Slow
            </span>
            <input
              type="range"
              min={15}
              max={80}
              step={1}
              value={numericRangeValue}
              onChange={(e) => onChange(String(e.target.value))}
              aria-label={field.label}
              className="h-1.5 flex-1 cursor-pointer accent-[#146736] dark:accent-[#2EB04B]"
            />
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#66756C]">
              Fast
            </span>
          </div>
        </div>
      ) : field.type === 'metric_select' ? (
        <CmsMetricTargetSelect
          value={value}
          metrics={metricOptions ?? []}
          onChange={onChange}
        />
      ) : field.type === 'toggle' ? (
        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/25 bg-white/65 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
          <span className="text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
            {value.toLowerCase() === 'false'
              ? 'Hidden on Live Website'
              : 'Visible on Live Website'}
          </span>
          <input
            type="checkbox"
            checked={value.toLowerCase() !== 'false'}
            onChange={(e) => onChange(e.target.checked ? 'true' : 'false')}
            className="h-4 w-4 accent-[#146736]"
          />
        </label>
      ) : field.type === 'textarea' ? (
        <textarea
          rows={3}
          value={value}
          placeholder={field.default}
          maxLength={field.max_length}
          onChange={(e) => onChange(e.target.value.slice(0, field.max_length))}
          className="w-full resize-none rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] placeholder:text-[#98A49C] transition focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8] dark:placeholder:text-[#5E6D63] dark:focus:border-[#2EB04B]"
        />
      ) : (
        <input
          type="text"
          value={value}
          placeholder={field.default}
          maxLength={field.max_length}
          onChange={(e) => onChange(e.target.value.slice(0, field.max_length))}
          className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] placeholder:text-[#98A49C] transition focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8] dark:placeholder:text-[#5E6D63] dark:focus:border-[#2EB04B]"
        />
      )}

      {field.hint ? (
        <p className="text-[11px] text-[#66756C] dark:text-[#8E9C93]">
          {field.hint}
        </p>
      ) : null}
    </div>
  );
}

interface RepeaterFieldEditorProps {
  field: CmsRepeaterFieldSchema;
  items: Record<string, string>[];
  onChange: (next: Record<string, string>[]) => void;
  metricOptions?: Record<string, string>[];
  sectionMedia: Record<string, { url: string; alt: string; zoom: number; focusX: number; focusY: number; is_custom: boolean }>;
  draftMedia: Record<string, PendingMediaEdit>;
  onDraftMediaChange: React.Dispatch<
    React.SetStateAction<Record<string, PendingMediaEdit>>
  >;
}

function RepeaterFieldEditor({
  field,
  items,
  onChange,
  metricOptions,
  sectionMedia,
  draftMedia,
  onDraftMediaChange,
}: RepeaterFieldEditorProps) {
  const [page, setPage] = React.useState(0);
  const perPage = field.per_page && field.per_page > 0 ? field.per_page : 0;
  const totalPages = perPage > 0 ? Math.max(1, Math.ceil(items.length / perPage)) : 1;
  const safePage = Math.min(page, totalPages - 1);
  const startIdx = perPage > 0 ? safePage * perPage : 0;
  const visibleItems =
    perPage > 0 ? items.slice(startIdx, startIdx + perPage) : items;

  const handleItemFieldChange = (
    idx: number,
    subKey: string,
    val: string
  ) => {
    const next = items.map((item, i) =>
      i === idx ? { ...item, [subKey]: val } : item
    );
    onChange(next);
  };

  const handleAddItem = () => {
    if (items.length >= field.max_items) return;
    const newItem: Record<string, string> = {};
    for (const sf of field.item_fields) {
      if (sf.type === 'hidden_id') {
        newItem[sf.key] = `metric_${Date.now()}_${items.length + 1}`;
      } else if (sf.type === 'metric_select') {
        newItem[sf.key] = metricOptions?.[0]?.media_key ?? '';
      } else {
        newItem[sf.key] = '';
      }
    }
    const nextItems = [...items, newItem];
    onChange(nextItems);

    if (field.inline_image && newItem.media_key) {
      onDraftMediaChange((prev) => ({
        ...prev,
        [newItem.media_key]: {
          zoom: 1,
          focusX: 50,
          focusY: 50,
          alt: '',
          reset: false,
        },
      }));
    }

    if (perPage > 0) {
      setPage(Math.max(0, Math.ceil(nextItems.length / perPage) - 1));
    }
  };

  const handleRemoveItem = (idx: number) => {
    if (items.length <= field.min_items) return;
    const removed = items[idx];
    const nextItems = items.filter((_, i) => i !== idx);
    onChange(nextItems);

    if (field.inline_image && removed?.media_key) {
      onDraftMediaChange((prev) => {
        const copy = { ...prev };
        delete copy[removed.media_key];
        return copy;
      });
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#146736]/12 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.02]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#146736] dark:text-[#2EB04B]">
              {field.label}
            </span>
            <span className="rounded-full bg-[#146736]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#2EB04B]">
              {field.allow_add_remove
                ? `${items.length} / ${field.max_items}`
                : `${items.length} fixed slots`}
            </span>
          </div>
          {field.hint ? (
            <p className="mt-0.5 text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
              {field.hint}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          {perPage > 0 && totalPages > 1 ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-2 py-1 dark:border-white/15 dark:bg-[#0D1612]">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
                aria-label="Previous cards"
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[#233128] transition hover:bg-black/5 disabled:opacity-35 dark:text-[#E8EFEA] dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono text-[11px] font-semibold text-[#46534B] dark:text-[#B9C5BD]">
                {startIdx + 1}–{Math.min(items.length, startIdx + perPage)} /{' '}
                {items.length}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={safePage >= totalPages - 1}
                aria-label="Next cards"
                className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[#233128] transition hover:bg-black/5 disabled:opacity-35 dark:text-[#E8EFEA] dark:hover:bg-white/10"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}

          {field.allow_add_remove ? (
            <button
              type="button"
              onClick={handleAddItem}
              disabled={items.length >= field.max_items}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#146736] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#20B765] dark:text-[#041A0E]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add{' '}
              {field.key === 'chapters'
                ? 'Chapter'
                : field.inline_image
                  ? 'Metric Card'
                  : 'Button'}
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          'grid grid-cols-1 gap-3.5',
          perPage === 1 ? 'grid-cols-1' : 'md:grid-cols-2'
        )}
      >
        {visibleItems.map((item, localIdx) => {
          const actualIdx = startIdx + localIdx;
          const mediaKey = item.media_key || '';
          const fallbackSrc = sectionMedia[mediaKey]?.url || '';
          const fallbackAlt = sectionMedia[mediaKey]?.alt || '';

          return (
            <div
              key={mediaKey || actualIdx}
              className="space-y-3 rounded-2xl border border-[#146736]/14 bg-[#FAF9F5] p-4 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#146736] dark:text-[#2EB04B]">
                  {field.key === 'chapters'
                    ? `Chapter #${actualIdx + 1}`
                    : field.key === 'pillars'
                      ? `Pillar #${actualIdx + 1}`
                      : field.inline_image
                        ? `Card #${actualIdx + 1}`
                        : `Button #${actualIdx + 1}`}
                </div>
                {field.allow_add_remove && items.length > field.min_items ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(actualIdx)}
                    aria-label={`Remove item ${actualIdx + 1}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#C2242B] transition hover:bg-[#C2242B]/10 dark:text-[#F26B71]"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                ) : null}
              </div>

              {field.item_fields.map((subField) => (
                <ScalarFieldInput
                  key={subField.key}
                  field={subField}
                  value={String(item[subField.key] ?? '')}
                  metricOptions={metricOptions}
                  onChange={(val) =>
                    handleItemFieldChange(actualIdx, subField.key, val)
                  }
                />
              ))}

              {field.inline_image && !field.separate_media_section && mediaKey ? (
                <div className="border-t border-black/5 pt-3 dark:border-white/10">
                  <SectionImageSlotEditor
                    slot={{
                      key: mediaKey,
                      label: 'Card Photo',
                      aspect_ratio: field.aspect_ratio || '16/10',
                      default_src: fallbackSrc,
                      default_alt: fallbackAlt,
                      alt_max_length: 140,
                      hint: '',
                      default_crop: { zoom: 1, focusX: 50, focusY: 50 },
                    }}
                    initialMedia={
                      sectionMedia[mediaKey] ?? {
                        url: fallbackSrc,
                        alt: fallbackAlt,
                        zoom: 1,
                        focusX: 50,
                        focusY: 50,
                        is_custom: false,
                      }
                    }
                    editState={
                      draftMedia[mediaKey] ?? {
                        zoom: 1,
                        focusX: 50,
                        focusY: 50,
                        alt: fallbackAlt,
                        reset: false,
                      }
                    }
                    onChange={(nextEdit) =>
                      onDraftMediaChange((prev) => ({
                        ...prev,
                        [mediaKey]: nextEdit,
                      }))
                    }
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SeparateMediaSection({
  activeSection,
  draftContent,
  draftMedia,
  onDraftMediaChange,
}: {
  activeSection: CmsSectionDetail;
  draftContent: CmsSectionContentMap;
  draftMedia: Record<string, PendingMediaEdit>;
  onDraftMediaChange: React.Dispatch<
    React.SetStateAction<Record<string, PendingMediaEdit>>
  >;
}) {
  const [photoIndex, setPhotoIndex] = React.useState(0);

  const combinedSlots = React.useMemo(() => {
    const list = [...activeSection.image_slots];
    for (const field of activeSection.fields) {
      if (
        field.type !== 'repeater' ||
        !field.inline_image ||
        !field.separate_media_section
      ) {
        continue;
      }
      const items = Array.isArray(draftContent[field.key])
        ? (draftContent[field.key] as Record<string, string>[])
        : [];
      items.forEach((item, idx) => {
        const mediaKey = item.media_key || '';
        if (!mediaKey) return;
        const existingMedia = activeSection.media[mediaKey];
        const cardTitle = [item.value, item.label].filter(Boolean).join(' ').trim();
        list.push({
          key: mediaKey,
          label: cardTitle
            ? `Card #${idx + 1} · ${cardTitle}`
            : `Card #${idx + 1} Photo`,
          aspect_ratio: field.aspect_ratio || '16/10',
          default_src: existingMedia?.url || '',
          default_alt: existingMedia?.alt || cardTitle || 'Card photo',
          alt_max_length: 140,
          hint: '',
          default_crop: { zoom: 1, focusX: 50, focusY: 50 },
        });
      });
    }
    return list;
  }, [activeSection, draftContent]);

  React.useEffect(() => {
    setPhotoIndex(0);
  }, [activeSection.section_key]);

  if (combinedSlots.length === 0) return null;

  const isSinglePaginated = combinedSlots.length > 2;
  const safeIdx = Math.min(photoIndex, combinedSlots.length - 1);
  const visibleSlots = isSinglePaginated
    ? [combinedSlots[safeIdx]]
    : combinedSlots;

  return (
    <div className="space-y-3 border-t border-black/5 pt-5 dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#2EB04B]">
            Card &amp; Foreground Section Photos
          </h3>
          <p className="mt-0.5 text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
            Background design textures &amp; SVG waves are locked and cannot be
            overwritten here.
          </p>
        </div>

        {isSinglePaginated ? (
          <div className="flex items-center gap-1.5 rounded-xl border border-black/10 bg-white px-2 py-1 dark:border-white/15 dark:bg-[#0D1612]">
            <button
              type="button"
              onClick={() => setPhotoIndex((p) => Math.max(0, p - 1))}
              disabled={safeIdx === 0}
              aria-label="Previous photo"
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[#233128] transition hover:bg-black/5 disabled:opacity-35 dark:text-[#E8EFEA] dark:hover:bg-white/10"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[11px] font-semibold text-[#46534B] dark:text-[#B9C5BD]">
              {safeIdx + 1} / {combinedSlots.length}
            </span>
            <button
              type="button"
              onClick={() =>
                setPhotoIndex((p) => Math.min(combinedSlots.length - 1, p + 1))
              }
              disabled={safeIdx >= combinedSlots.length - 1}
              aria-label="Next photo"
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[#233128] transition hover:bg-black/5 disabled:opacity-35 dark:text-[#E8EFEA] dark:hover:bg-white/10"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>

      <div className="space-y-4">
        {visibleSlots.map((slot) => (
          <SectionImageSlotEditor
            key={slot.key}
            slot={slot}
            initialMedia={
              activeSection.media[slot.key] ?? {
                url: slot.default_src,
                alt: slot.default_alt,
                zoom: 1,
                focusX: 50,
                focusY: 50,
                is_custom: false,
              }
            }
            editState={
              draftMedia[slot.key] ?? {
                zoom: 1,
                focusX: 50,
                focusY: 50,
                alt: slot.default_alt,
                reset: false,
              }
            }
            onChange={(nextEdit) =>
              onDraftMediaChange((prev) => ({
                ...prev,
                [slot.key]: nextEdit,
              }))
            }
          />
        ))}
      </div>
    </div>
  );
}

function initMediaEdits(
  section: CmsSectionDetail
): Record<string, PendingMediaEdit> {
  const map: Record<string, PendingMediaEdit> = {};
  for (const slot of section.image_slots) {
    const current = section.media[slot.key];
    map[slot.key] = {
      zoom: current?.zoom ?? 1,
      focusX: current?.focusX ?? 50,
      focusY: current?.focusY ?? 50,
      alt: current?.alt ?? slot.default_alt,
      reset: false,
    };
  }
  for (const [key, current] of Object.entries(section.media)) {
    if (!map[key]) {
      map[key] = {
        zoom: current.zoom ?? 1,
        focusX: current.focusX ?? 50,
        focusY: current.focusY ?? 50,
        alt: current.alt ?? '',
        reset: false,
      };
    }
  }
  return map;
}

interface PageSectionEditorProps {
  pageSlug: string;
  isSubdomain?: boolean;
}

function SectionNavItem({
  section,
  index,
  isSelected,
  compact = false,
  onSelect,
}: {
  section: CmsSectionDetail;
  index: number;
  isSelected: boolean;
  compact?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex items-center justify-between gap-2 rounded-xl text-left transition',
        compact ? 'px-3.5 py-2' : 'w-full px-3 py-2.5',
        isSelected
          ? 'bg-gradient-to-r from-[#146736] to-[#1A7D43] text-white shadow-xs dark:from-[#20B765] dark:to-[#13743D]'
          : 'text-[#2C3A31] hover:bg-[#146736]/5 dark:text-[#C8D3CC] dark:hover:bg-white/[0.06]'
      )}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'font-mono text-[10px] font-bold',
              isSelected ? 'text-white/80' : 'text-[#146736] dark:text-[#2EB04B]'
            )}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="truncate text-xs font-semibold">{section.title}</span>
        </div>
      </div>
      {section.image_slots.length > 0 ? (
        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium',
            isSelected
              ? 'bg-white/20 text-white'
              : 'bg-black/5 text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B]'
          )}
        >
          <ImageIcon className="h-2.5 w-2.5" />
          {section.image_slots.length}
        </span>
      ) : null}
    </button>
  );
}

export function PageSectionEditor({
  pageSlug,
  isSubdomain: isSubdomainProp,
}: PageSectionEditorProps) {
  const session = useOptionalAdminSession();
  const isSubdomain = isSubdomainProp ?? session?.isSubdomain ?? false;
  const queryClient = useQueryClient();
  const {
    data: pageDetail,
    isLoading: loading,
    isError,
    error: queryError,
  } = useQuery({
    queryKey: ['admin-content-page', pageSlug],
    queryFn: () => fetchAdminPageDetail(pageSlug),
  });

  const [activeKey, setActiveKey] = React.useState<string>('');
  const [draftContent, setDraftContent] =
    React.useState<CmsSectionContentMap>({});
  const [draftMedia, setDraftMedia] = React.useState<
    Record<string, PendingMediaEdit>
  >({});
  const [saving, setSaving] = React.useState(false);
  const [resetting, setResetting] = React.useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = React.useState(false);
  const [sectionsOpen, setSectionsOpen] = React.useState(true);

  React.useEffect(() => {
    if (!resetConfirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !resetting) {
        setResetConfirmOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetConfirmOpen, resetting]);

  const error = isError
    ? getApiErrorMessage(queryError, 'Unable to load page editor.')
    : null;

  React.useEffect(() => {
    if (!pageDetail) return;
    const current = pageDetail.sections.find(
      (s) => s.section_key === activeKey
    );
    if (!current) {
      const first = pageDetail.sections[0];
      if (first) {
        setActiveKey(first.section_key);
        setDraftContent(first.content);
        setDraftMedia(initMediaEdits(first));
      }
    }
  }, [pageDetail, activeKey]);

  const activeSection = React.useMemo(
    () =>
      pageDetail?.sections.find((s) => s.section_key === activeKey) ?? null,
    [pageDetail, activeKey]
  );

  const selectSection = (section: CmsSectionDetail) => {
    setActiveKey(section.section_key);
    setDraftContent(section.content);
    setDraftMedia(initMediaEdits(section));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSection) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('content', JSON.stringify(draftContent));

      for (const [slotKey, edit] of Object.entries(draftMedia)) {
        if (!edit) continue;
        if (edit.reset) {
          formData.append(`reset_image__${slotKey}`, 'true');
        } else {
          if (edit.file) {
            formData.append(`image__${slotKey}`, edit.file);
          }
          formData.append(
            `crop__${slotKey}`,
            JSON.stringify({
              zoom: edit.zoom,
              focusX: edit.focusX,
              focusY: edit.focusY,
            })
          );
          formData.append(`alt__${slotKey}`, edit.alt);
        }
      }

      const updated = await saveAdminPageSection(
        pageSlug,
        activeSection.section_key,
        formData
      );
      queryClient.setQueryData<CmsPageDetail | undefined>(
        ['admin-content-page', pageSlug],
        (prev) =>
          prev
            ? {
                ...prev,
                sections: prev.sections.map((s) =>
                  s.section_key === updated.section_key ? updated : s
                ),
              }
            : prev
      );
      queryClient.invalidateQueries({ queryKey: ['admin-content-pages'] });
      setDraftContent(updated.content);
      setDraftMedia(initMediaEdits(updated));
      toast.success(`${updated.title} saved & published live.`);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save section.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!activeSection) return;
    setResetting(true);
    try {
      const resetSection = await resetAdminPageSection(
        pageSlug,
        activeSection.section_key
      );
      queryClient.setQueryData<CmsPageDetail | undefined>(
        ['admin-content-page', pageSlug],
        (prev) =>
          prev
            ? {
                ...prev,
                sections: prev.sections.map((s) =>
                  s.section_key === resetSection.section_key ? resetSection : s
                ),
              }
            : prev
      );
      queryClient.invalidateQueries({ queryKey: ['admin-content-pages'] });
      setDraftContent(resetSection.content);
      setDraftMedia(initMediaEdits(resetSection));
      setResetConfirmOpen(false);
      toast.success(`${resetSection.title} reset to factory defaults.`);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to reset section.'
      );
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return <AdminContentEditorSkeleton />;
  }

  if (error || !pageDetail) {
    return (
      <div className="rounded-2xl border border-[#C2242B]/25 bg-[#C2242B]/5 p-6 text-sm text-[#C2242B]">
        {error || 'Page not found.'}
      </div>
    );
  }

  const hasSidebar = pageDetail.sections.length >= 5;
  const hasHorizontalTabs =
    pageDetail.sections.length >= 2 && pageDetail.sections.length <= 4;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 rounded-[24px] border border-[#146736]/12 bg-white/85 p-5 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#0D1612]/85 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href={buildAdminHref('/content', isSubdomain)}
            className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-white text-[#233128] transition hover:border-[#146736]/40 hover:text-[#146736] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#E8EFEA]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-xl font-bold text-[#1A241E] dark:text-[#F5F1E8] sm:text-2xl">
                {pageDetail.title}
              </h1>
              <span className="rounded-full border border-black/10 bg-[#F7F6F1] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#46534B] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#B9C5BD]">
                {pageDetail.route}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#5D6B62] dark:text-[#96A49B]">
              {pageDetail.description}
            </p>
          </div>
        </div>

        <Link
          href={pageDetail.route}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#146736]/20 bg-[#146736]/5 px-3.5 py-2 text-xs font-semibold text-[#146736] transition hover:bg-[#146736]/10 dark:border-[#2EB04B]/25 dark:bg-[#2EB04B]/10 dark:text-[#2EB04B]"
        >
          Preview Live Page
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Compact Horizontal Section Switcher for 2–4 section pages */}
      {hasHorizontalTabs ? (
        <nav
          aria-label="Page sections"
          className="sticky top-3 z-20 flex flex-wrap items-center gap-2 rounded-[20px] border border-[#146736]/12 bg-white/90 p-2 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#0D1612]/90"
        >
          <span className="px-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5D6B62] dark:text-[#96A49B]">
            Sections ({pageDetail.sections.length})
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {pageDetail.sections.map((section, idx) => (
              <SectionNavItem
                key={section.section_key}
                section={section}
                index={idx}
                isSelected={section.section_key === activeKey}
                compact
                onSelect={() => selectSection(section)}
              />
            ))}
          </div>
        </nav>
      ) : null}

      {/* Main Layout: 2-column collapsible sticky sidebar for 5+ section pages, full-width otherwise */}
      <div
        className={cn(
          hasSidebar
            ? 'flex flex-col gap-4 lg:flex-row lg:items-start'
            : ''
        )}
      >
        {hasSidebar ? (
          <aside
            className={cn(
              'relative shrink-0 transition-[width] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none lg:self-stretch',
              sectionsOpen
                ? 'w-full lg:w-[295px] xl:w-[310px]'
                : 'w-full lg:w-8'
            )}
          >
            {!sectionsOpen ? (
              <button
                type="button"
                onClick={() => setSectionsOpen(true)}
                aria-label={`Expand Page Sections (${pageDetail.sections.length})`}
                title={`Expand Page Sections (${pageDetail.sections.length})`}
                className="hidden w-8 flex-col items-center justify-center gap-2 rounded-full border border-[#C9A45C]/45 bg-[#FCFBF7]/95 py-3 text-[#146736] shadow-md backdrop-blur-md transition hover:bg-[#146736] hover:text-white dark:border-[#C9A45C]/30 dark:bg-[#0D1612]/95 dark:text-[#6EE7A8] dark:hover:bg-[#2EB04B] dark:hover:text-black lg:sticky lg:top-[48vh] lg:z-20 lg:mx-auto lg:mt-[18vh] lg:flex lg:-translate-y-1/2"
              >
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                <span className="whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.14em] [writing-mode:vertical-rl] rotate-180">
                  Page Sections ({pageDetail.sections.length})
                </span>
              </button>
            ) : null}

            <div
              className={cn(
                'lg:sticky lg:top-4',
                !sectionsOpen && 'lg:hidden'
              )}
            >
              {/* Compact Desktop Vertical-Center Edge Handle attached to Expanded Sidebar */}
              <button
                type="button"
                onClick={() => setSectionsOpen(false)}
                aria-label={`Collapse Page Sections (${pageDetail.sections.length})`}
                title="Collapse Page Sections"
                className="absolute -right-3 top-1/2 z-20 hidden h-12 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-[#FCFBF7]/95 text-[#146736] shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-[#146736] hover:text-white dark:border-[#C9A45C]/30 dark:bg-[#0D1612]/95 dark:text-[#6EE7A8] dark:hover:bg-[#2EB04B] dark:hover:text-black lg:flex"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="overflow-hidden rounded-[22px] border border-[#146736]/12 bg-white/90 shadow-xs backdrop-blur-md transition-all duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/10 dark:bg-[#0D1612]/90">
              <div className="p-3">
                <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#5D6B62] dark:text-[#96A49B]">
                    Page Sections ({pageDetail.sections.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setSectionsOpen((v) => !v)}
                    aria-label={
                      sectionsOpen
                        ? 'Collapse Page Sections'
                        : 'Expand Page Sections'
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#146736]/15 bg-[#146736]/[0.05] text-[#146736] transition hover:bg-[#146736]/15 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#6EE7A8] lg:hidden"
                  >
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 transition-transform duration-300',
                        !sectionsOpen && '-rotate-90'
                      )}
                    />
                  </button>
                </div>

                <div
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    sectionsOpen
                      ? 'mt-1 grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0 lg:hidden'
                  )}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="space-y-1 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto">
                      {pageDetail.sections.map((section, idx) => (
                        <SectionNavItem
                          key={section.section_key}
                          section={section}
                          index={idx}
                          isSelected={section.section_key === activeKey}
                          onSelect={() => selectSection(section)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            </div>
          </aside>
        ) : null}

        {/* Active Section Form */}
        <div
          className={cn(
            'min-w-0 transition-all duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            hasSidebar ? 'flex-1' : 'w-full'
          )}
        >
          {activeSection ? (
            <form
              onSubmit={handleSave}
              className="space-y-6 rounded-[24px] border border-[#146736]/12 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-[#0D1612]/90"
            >
              <div className="flex flex-col gap-3 border-b border-black/5 pb-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#2EB04B]">
                    <Layers className="h-3.5 w-3.5" />
                    Section {activeSection.display_order}
                  </div>
                  <h2 className="mt-1 font-serif text-xl font-bold text-[#1A241E] dark:text-[#F5F1E8]">
                    {activeSection.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5D6B62] dark:text-[#96A49B]">
                    {activeSection.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setResetConfirmOpen(true)}
                  disabled={resetting || saving}
                  className="inline-flex items-center gap-1.5 self-start rounded-xl border border-black/12 px-3 py-2 text-xs font-semibold text-[#56635B] transition hover:bg-black/5 disabled:opacity-50 dark:border-white/15 dark:text-[#A4B2A9] dark:hover:bg-white/[0.06]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {resetting ? 'Resetting...' : 'Reset Default'}
                </button>
              </div>

              {/* Fields */}
              <div className="space-y-4">
                {activeSection.fields.map((field) =>
                  field.type === 'repeater' ? (
                    <RepeaterFieldEditor
                      key={`${activeSection.section_key}-${field.key}`}
                      field={field}
                      items={
                        Array.isArray(draftContent[field.key])
                          ? (draftContent[field.key] as Record<string, string>[])
                          : field.default
                      }
                      metricOptions={
                        Array.isArray(draftContent.metrics)
                          ? (draftContent.metrics as Record<string, string>[])
                          : []
                      }
                      sectionMedia={activeSection.media}
                      draftMedia={draftMedia}
                      onDraftMediaChange={setDraftMedia}
                      onChange={(nextItems) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          [field.key]: nextItems,
                        }))
                      }
                    />
                  ) : (
                    <ScalarFieldInput
                      key={field.key}
                      field={field}
                      value={String(draftContent[field.key] ?? '')}
                      onChange={(val) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          [field.key]: val,
                        }))
                      }
                    />
                  )
                )}
              </div>

              {/* Foreground Image Slots (Static Slots + Separate Card Photos) */}
              <SeparateMediaSection
                activeSection={activeSection}
                draftContent={draftContent}
                draftMedia={draftMedia}
                onDraftMediaChange={setDraftMedia}
              />

              {/* Save Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4 dark:border-white/10">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#5D6B62] dark:text-[#96A49B]">
                  <CheckCircle2 className="h-4 w-4 text-[#146736] dark:text-[#2EB04B]" />
                  Saves directly to PostgreSQL &amp; refreshes live page cache.
                </span>
                <button
                  type="submit"
                  disabled={saving || resetting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#146736] to-[#1D8C4A] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-60 dark:from-[#20B765] dark:to-[#13743D]"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving Section...' : 'Save & Publish Section'}
                </button>
              </div>
            </form>
          ) : null}
        </div>
      </div>

      {/* Reset Default Confirmation Modal */}
      {resetConfirmOpen && activeSection && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-section-modal-title"
            >
              <div
                onClick={() => !resetting && setResetConfirmOpen(false)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[420px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#C2242B]/10 text-[#C2242B] dark:bg-[#C2242B]/20 dark:text-[#F87171]">
                    <RotateCcw className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3
                      id="reset-section-modal-title"
                      className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]"
                    >
                      Reset &ldquo;{activeSection.title}&rdquo; to Default?
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                      This will restore all text fields in this section to their
                      original factory defaults and remove any custom uploaded
                      images. The live website will update immediately.
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={() => setResetConfirmOpen(false)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={handleReset}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {resetting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RotateCcw className="h-3.5 w-3.5" />
                    )}
                    <span>{resetting ? 'Resetting...' : 'Reset Default'}</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
