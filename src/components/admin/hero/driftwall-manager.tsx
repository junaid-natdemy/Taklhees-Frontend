'use client';

import * as React from 'react';
import { ExternalLink, LayoutGrid, Link2, Pencil } from 'lucide-react';
import { DriftWallCardDrawer } from '@/components/admin/hero/driftwall-card-drawer';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import { useAdminDriftWall } from '@/hooks/useDriftWall';
import {
  useAdminServiceCategories,
  useAdminServiceItems,
} from '@/hooks/useServices';
import type { AdminDriftWallCard } from '@/types/driftwall.types';
import { cn } from '@/lib/utils';

const COLUMN_META: ReadonlyArray<{
  index: 1 | 2 | 3;
  title: string;
  subtitle: string;
}> = [
  {
    index: 1,
    title: 'Column 1 — Left Compact Rail',
    subtitle: '4 compact floating cards on the left rail.',
  },
  {
    index: 2,
    title: 'Column 2 — Center Wide Showcase',
    subtitle: '4 flagship featured cards in the center column.',
  },
  {
    index: 3,
    title: 'Column 3 — Right Compact Rail',
    subtitle: '4 compact floating cards on the right rail.',
  },
];

const TONE_DOT: Record<'emerald' | 'gold' | 'crimson', string> = {
  emerald: 'bg-[#146736]',
  gold: 'bg-[#C9A45C]',
  crimson: 'bg-[#C2242B]',
};

export function DriftWallManager() {
  const { data: cards = [], isLoading, isError, refetch } = useAdminDriftWall();
  const { data: serviceCategories = [] } = useAdminServiceCategories();
  const { data: serviceItems = [] } = useAdminServiceItems();
  const [editingCard, setEditingCard] =
    React.useState<AdminDriftWallCard | null>(null);

  const destinationOptions = React.useMemo(() => {
    const core = [
      { value: '/ae/services', label: 'Services Directory (All UAE Services)' },
      { value: '/ae/branches', label: 'UAE Branches Locator' },
      { value: '/ae/contact', label: 'Contact & Consultation Page' },
      { value: '/ae/about', label: 'About Takhlees' },
      { value: '/ae/blog', label: 'Blog & Regulatory Journal' },
    ];

    const categoryMap = new Map<number, { slug: string; name: string }>();
    for (const cat of serviceCategories) {
      categoryMap.set(cat.id, { slug: cat.slug, name: cat.name });
    }

    const categoryOpts = serviceCategories.map((cat) => ({
      value: `/ae/services/${cat.slug}`,
      label: `Category: ${cat.name}`,
    }));

    const itemOpts = serviceItems
      .map((item) => {
        const cat = categoryMap.get(item.category);
        if (!cat) return null;
        return {
          value: `/ae/services/${cat.slug}/${item.slug}`,
          label: `Service: ${item.title}`,
        };
      })
      .filter((x): x is { value: string; label: string } => Boolean(x));

    const seen = new Set<string>();
    const combined: Array<{ value: string; label: string }> = [];
    for (const opt of [...core, ...categoryOpts, ...itemOpts]) {
      if (!seen.has(opt.value)) {
        seen.add(opt.value);
        combined.push(opt);
      }
    }
    return combined;
  }, [serviceCategories, serviceItems]);

  const destinationLabelMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const opt of destinationOptions) {
      map.set(opt.value, opt.label);
    }
    return map;
  }, [destinationOptions]);

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8A6721] dark:text-[#E5C158]">
              <LayoutGrid className="h-3 w-3" />
              <span>UAE Homepage Hero · 12 Cards (4 × 3)</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              Hero Showcase (DriftWall)
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Customize photos, titles, badge captions, and click destinations for the 3D homepage hero wall.
            </p>
          </div>

          <a
            href="/ae"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-liquid-btn-glass inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold text-[#146736] dark:text-[#6EE7A8]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Live Hero</span>
          </a>
        </div>
      </div>

      {/* Column Grid */}
      {isLoading ? (
        <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-4 dark:border-[#C9A45C]/25">
          <AdminRowsSkeleton count={6} />
        </div>
      ) : isError ? (
        <div className="admin-glass-surface flex flex-col items-center justify-center gap-3 rounded-[26px] border border-[#C9A45C]/35 py-16 text-center dark:border-[#C9A45C]/25">
          <p className="text-sm font-semibold text-[#C2242B]">
            Could not load Hero DriftWall cards.
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="admin-liquid-btn-emerald rounded-full px-4 py-1.5 text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          {COLUMN_META.map((col) => {
            const colCards = cards.filter((c) => c.column_index === col.index);
            return (
              <div
                key={col.index}
                className="admin-glass-surface flex flex-col overflow-hidden rounded-[24px] border border-[#C9A45C]/35 shadow-sm dark:border-[#C9A45C]/25"
              >
                <div className="border-b border-[#C9A45C]/20 bg-white/55 px-5 py-3.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
                  <h3 className="font-serif text-base font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                    {col.title}
                  </h3>
                  <p className="text-[11.5px] text-[#55635A] dark:text-[#98A69C]">
                    {col.subtitle}
                  </p>
                </div>

                <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
                  {colCards.map((card) => {
                    const imgSrc = card.image_preview || card.image_url;
                    const destLabel =
                      destinationLabelMap.get(card.target_href) ||
                      card.target_href;
                    return (
                      <div
                        key={card.id}
                        className="flex items-center gap-3 p-4 transition-colors hover:bg-white/55 dark:hover:bg-white/[0.03]"
                      >
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#C9A45C]/30 bg-[#0D1E15]">
                          {imgSrc ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={imgSrc}
                              alt={card.title}
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                          <span className="absolute left-1.5 top-1.5 rounded-full bg-black/65 px-1.5 py-0.5 text-[9px] font-bold text-white">
                            #{card.sequence_number}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                'h-2 w-2 shrink-0 rounded-full',
                                TONE_DOT[card.tone]
                              )}
                            />
                            <p className="truncate text-[13.5px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                              {card.title}
                            </p>
                          </div>
                          {card.category_caption ? (
                            <p className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A6721] dark:text-[#E5C158]">
                              {card.category_caption}
                            </p>
                          ) : null}
                          <p className="flex items-center gap-1 truncate text-[11px] text-[#55635A] dark:text-[#98A69C]">
                            <Link2 className="h-3 w-3 shrink-0 text-[#146736] dark:text-[#6EE7A8]" />
                            <span className="truncate">{destLabel}</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEditingCard(card)}
                          aria-label={`Edit ${card.title}`}
                          className="admin-liquid-btn-glass flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DriftWallCardDrawer
        card={editingCard}
        destinationOptions={destinationOptions}
        onClose={() => setEditingCard(null)}
      />
    </section>
  );
}
