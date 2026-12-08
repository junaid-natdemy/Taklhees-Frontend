'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { TestimonialDetailModal } from '@/components/admin/testimonials/testimonial-detail-modal';
import { TestimonialFormDrawer } from '@/components/admin/testimonials/testimonial-form-drawer';
import { AdminCardsGridSkeleton } from '@/components/admin/ui/admin-skeletons';
import {
  StarRatingDisplay,
  TESTIMONIAL_SERVICE_ICONS,
} from '@/components/sections/testimonials/testimonial-ui';
import {
  useAdminTestimonialSummary,
  useAdminTestimonials,
  useTestimonialMutations,
} from '@/hooks/useTestimonials';
import {
  TESTIMONIAL_ICON_OPTIONS,
  type AdminTestimonial,
  type TestimonialColumn,
  type TestimonialCountry,
  type TestimonialSource,
  type TestimonialStatus,
} from '@/types/testimonial.types';
import { cn } from '@/lib/utils';

type SourceTab = 'all' | TestimonialSource;
type StatusFilter = 'all' | TestimonialStatus;
type CountryFilter = 'all' | TestimonialCountry;
type ColumnFilter = 'all' | TestimonialColumn;

const ICON_LABEL_MAP = Object.fromEntries(
  TESTIMONIAL_ICON_OPTIONS.map((opt) => [opt.value, opt.label])
);

const INITIAL_VISIBLE_COUNT = 9;
const PAGE_STEP = 9;

export function TestimonialsManager() {
  const [sourceTab, setSourceTab] = React.useState<SourceTab>('all');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');
  const [countryFilter, setCountryFilter] =
    React.useState<CountryFilter>('all');
  const [columnFilter, setColumnFilter] = React.useState<ColumnFilter>('all');
  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE_COUNT);

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [viewingStory, setViewingStory] =
    React.useState<AdminTestimonial | null>(null);
  const [editingStory, setEditingStory] =
    React.useState<AdminTestimonial | null>(null);
  const [deletingStory, setDeletingStory] =
    React.useState<AdminTestimonial | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setVisibleCount(INITIAL_VISIBLE_COUNT);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const effectiveStatus = sourceTab === 'user' ? statusFilter : 'all';

  const { data: summary } = useAdminTestimonialSummary();
  const { data, isLoading } = useAdminTestimonials({
    search: debouncedSearch || undefined,
    column: columnFilter === 'all' ? undefined : columnFilter,
    source: sourceTab === 'all' ? undefined : sourceTab,
    status: effectiveStatus === 'all' ? undefined : effectiveStatus,
    country: countryFilter === 'all' ? undefined : countryFilter,
  });

  const { quickModerateTestimonial, deleteTestimonial } =
    useTestimonialMutations();

  const stories = data?.results ?? [];
  const totalCount = data?.count ?? stories.length;
  const visibleStories = stories.slice(0, visibleCount);
  const remainingCount = Math.max(0, stories.length - visibleCount);

  const openCreate = () => {
    setEditingStory(null);
    setDrawerOpen(true);
  };

  const openEdit = (item: AdminTestimonial) => {
    setEditingStory(item);
    setDrawerOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingStory) return;
    await deleteTestimonial.mutateAsync(deletingStory.id);
    setDeletingStory(null);
  };

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="flex flex-col gap-4 rounded-[24px] border border-[#146736]/12 bg-white/85 p-5 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#0D1612]/85 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#2EB04B]">
            <Award className="h-3.5 w-3.5" />
            Trusted by Businesses Across the UAE
          </div>
          <h1 className="mt-1 font-serif text-xl font-bold text-[#1A241E] dark:text-[#F5F1E8] sm:text-2xl">
            Success Stories &amp; Client Reviews
          </h1>
          <p className="mt-0.5 text-xs text-[#5D6B62] dark:text-[#96A49B]">
            Manage team-curated stories and approve new reviews submitted directly
            by website visitors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          <a
            href="/ae#testimonials"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#146736]/20 bg-[#146736]/5 px-3.5 py-2 text-xs font-semibold text-[#146736] transition hover:bg-[#146736]/10 dark:border-[#2EB04B]/25 dark:bg-[#2EB04B]/10 dark:text-[#2EB04B]"
          >
            Preview Live Section
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#146736] to-[#1D8C4A] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-105 dark:from-[#20B765] dark:to-[#13743D]"
          >
            <Plus className="h-4 w-4" />
            Add Success Story
          </button>
        </div>
      </div>

      {/* Source Separation Bar: All vs Admin Added vs Client Submitted */}
      <div className="flex flex-col gap-3 rounded-[22px] border border-[#146736]/12 bg-white/90 p-3.5 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#0D1612]/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Primary Source Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSourceTab('all');
                setStatusFilter('all');
                setVisibleCount(INITIAL_VISIBLE_COUNT);
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                sourceTab === 'all'
                  ? 'bg-gradient-to-r from-[#146736] to-[#1A7D43] text-white shadow-xs dark:from-[#20B765] dark:to-[#13743D]'
                  : 'text-[#2C3A31] hover:bg-[#146736]/5 dark:text-[#C8D3CC] dark:hover:bg-white/[0.06]'
              )}
            >
              <Users className="h-3.5 w-3.5" />
              All Stories
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                  sourceTab === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-black/5 text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B]'
                )}
              >
                {summary?.total ?? totalCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSourceTab('admin');
                setStatusFilter('all');
                setVisibleCount(INITIAL_VISIBLE_COUNT);
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                sourceTab === 'admin'
                  ? 'bg-gradient-to-r from-[#146736] to-[#1A7D43] text-white shadow-xs dark:from-[#20B765] dark:to-[#13743D]'
                  : 'text-[#2C3A31] hover:bg-[#146736]/5 dark:text-[#C8D3CC] dark:hover:bg-white/[0.06]'
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Added
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                  sourceTab === 'admin'
                    ? 'bg-white/20 text-white'
                    : 'bg-black/5 text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B]'
                )}
              >
                {summary?.admin_count ?? 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSourceTab('user');
                setVisibleCount(INITIAL_VISIBLE_COUNT);
              }}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                sourceTab === 'user'
                  ? 'bg-gradient-to-r from-[#146736] to-[#1A7D43] text-white shadow-xs dark:from-[#20B765] dark:to-[#13743D]'
                  : 'text-[#2C3A31] hover:bg-[#146736]/5 dark:text-[#C8D3CC] dark:hover:bg-white/[0.06]'
              )}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Client Submitted
              <span
                className={cn(
                  'rounded-full px-1.5 py-0.5 font-mono text-[10px]',
                  sourceTab === 'user'
                    ? 'bg-white/20 text-white'
                    : 'bg-black/5 text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B]'
                )}
              >
                {summary?.user_count ?? 0}
              </span>
              {(summary?.user_pending_count ?? 0) > 0 ? (
                <span className="rounded-full bg-[#D97706] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  {summary?.user_pending_count} Pending
                </span>
              ) : null}
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B7770]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search client, role or quote..."
              className="w-full rounded-xl border border-black/10 bg-[#FAF9F5] py-2 pl-8 pr-3 text-xs text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.04] dark:text-[#F5F1E8]"
            />
          </div>
        </div>

        {/* Secondary Filters: Status Pills (Client Submitted Only) & Regions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2.5 dark:border-white/10">
          {sourceTab === 'user' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'all', label: 'All Statuses' },
                  { key: 'pending', label: 'Pending Review' },
                  { key: 'approved', label: 'Approved' },
                  { key: 'rejected', label: 'Hidden / Rejected' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    setStatusFilter(opt.key);
                    setVisibleCount(INITIAL_VISIBLE_COUNT);
                  }}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition',
                    statusFilter === opt.key
                      ? 'bg-[#146736]/12 text-[#146736] dark:bg-[#2EB04B]/18 dark:text-[#6EE7A8]'
                      : 'text-[#5D6B62] hover:bg-black/5 dark:text-[#96A49B] dark:hover:bg-white/[0.05]'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-[11px] font-medium text-[#6B7770] dark:text-[#96A49B]">
              Showing {visibleStories.length} of {stories.length} stories
            </span>
          )}

          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 1, 2, 3] as const).map((col) => {
              const colLabel =
                col === 'all'
                  ? 'All Columns'
                  : `Col ${col} (${summary?.column_counts?.[String(col) as '1' | '2' | '3'] ?? 0})`;
              return (
                <button
                  key={String(col)}
                  type="button"
                  onClick={() => {
                    setColumnFilter(col);
                    setVisibleCount(INITIAL_VISIBLE_COUNT);
                  }}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition',
                    columnFilter === col
                      ? 'bg-[#146736] text-white dark:bg-[#20B765] dark:text-[#041A0E]'
                      : 'text-[#5D6B62] hover:bg-black/5 dark:text-[#96A49B] dark:hover:bg-white/[0.05]'
                  )}
                >
                  {colLabel}
                </button>
              );
            })}
            <span className="mx-1 h-3.5 w-px bg-black/10 dark:bg-white/15" />
            {(['all', 'UAE', 'INDIA', 'BOTH'] as const).map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => {
                  setCountryFilter(region);
                  setVisibleCount(INITIAL_VISIBLE_COUNT);
                }}
                className={cn(
                  'rounded-lg px-2.5 py-1 text-[11px] font-semibold transition',
                  countryFilter === region
                    ? 'bg-[#C9A45C]/20 text-[#876214] dark:bg-[#E5C158]/20 dark:text-[#E5C158]'
                    : 'text-[#5D6B62] hover:bg-black/5 dark:text-[#96A49B] dark:hover:bg-white/[0.05]'
                )}
              >
                {region === 'all' ? 'All Regions' : region}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stories Grid */}
      {isLoading ? (
        <AdminCardsGridSkeleton
          count={9}
          columns={3}
          variant="testimonial"
        />
      ) : stories.length === 0 ? (
        <div className="rounded-[24px] border border-[#146736]/12 bg-white/85 p-10 text-center dark:border-white/10 dark:bg-[#0D1612]/85">
          <p className="font-serif text-lg font-semibold text-[#1A241E] dark:text-[#F5F1E8]">
            No success stories match these filters
          </p>
          <p className="mt-1 text-xs text-[#5D6B62] dark:text-[#96A49B]">
            Try switching tabs or click &ldquo;Add Success Story&rdquo; to publish a
            new client experience.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleStories.map((item) => {
            const Icon = TESTIMONIAL_SERVICE_ICONS[item.icon] ?? Award;
            const isUser = item.source === 'user';
            const isPending = isUser && item.status === 'pending';

            return (
              <article
                key={item.id}
                className={cn(
                  'flex flex-col justify-between gap-4 rounded-[22px] border bg-white/90 p-5 shadow-xs transition dark:bg-[#0D1612]/90',
                  isPending
                    ? 'border-[#D97706]/45 ring-1 ring-[#D97706]/15'
                    : 'border-[#146736]/12 dark:border-white/10'
                )}
              >
                <div className="space-y-3">
                  {/* Top Badges Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-black/5 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#46534B] dark:bg-white/10 dark:text-[#B9C5BD]">
                        Col {item.column || 1} • #{String(item.display_order).padStart(2, '0')}
                      </span>

                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                          isUser
                            ? 'bg-sky-500/12 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                            : 'bg-[#146736]/10 text-[#146736] dark:bg-[#20B765]/15 dark:text-[#6EE7A8]'
                        )}
                      >
                        {isUser ? 'Client Submitted' : 'Admin Added'}
                      </span>

                      {isUser ? (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            item.status === 'approved' && item.is_active
                              ? 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                              : item.status === 'pending'
                                ? 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/20 dark:text-amber-300'
                                : 'bg-neutral-500/15 text-neutral-600 dark:text-neutral-300'
                          )}
                        >
                          {item.status === 'pending' ? (
                            <Clock className="h-2.5 w-2.5" />
                          ) : null}
                          {item.status === 'approved'
                            ? item.is_active
                              ? 'Live'
                              : 'Hidden'
                            : item.status === 'pending'
                              ? 'Pending Review'
                              : 'Hidden'}
                        </span>
                      ) : !item.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-neutral-500/15 px-2 py-0.5 text-[10px] font-semibold text-neutral-600 dark:text-neutral-300">
                          Hidden
                        </span>
                      ) : null}
                    </div>

                    <StarRatingDisplay rating={item.rating} size="xs" />
                  </div>

                  {/* Quote */}
                  <p className="line-clamp-4 text-[13px] leading-relaxed text-[#2C3A31] dark:text-[#D7E0DA]">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                {/* Footer Identity & Actions */}
                <div className="space-y-3 border-t border-black/5 pt-3 dark:border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C9A45C]/45 bg-[#146736]/10 text-xs font-bold text-[#146736] dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
                        {item.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.avatar}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span>{item.initials}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#1A241E] dark:text-[#F5F1E8]">
                          {item.name}
                        </p>
                        {item.role ? (
                          <p className="truncate text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
                            {item.role}
                          </p>
                        ) : (
                          <p className="truncate text-[11px] italic text-[#8A968E]">
                            No role specified
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      title={ICON_LABEL_MAP[item.icon] || item.icon}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/[0.04] px-2 py-1 text-[10px] font-medium text-[#46534B] dark:bg-white/[0.06] dark:text-[#B9C5BD]"
                    >
                      <Icon className="h-3 w-3" />
                      {item.country === 'INDIA' ? 'IN (/in)' : item.country}
                    </span>
                  </div>

                  {/* Quick Moderation + Edit/Delete */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {isPending ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={quickModerateTestimonial.isPending}
                          onClick={() =>
                            quickModerateTestimonial.mutate({
                              id: item.id,
                              patch: { status: 'approved', is_active: true },
                              message: `${item.name}'s review approved & published!`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#146736] px-2.5 py-1 text-[11px] font-bold text-white transition hover:brightness-110 dark:bg-[#20B765] dark:text-[#041A0E]"
                        >
                          <Check className="h-3 w-3" />
                          Approve &amp; Publish
                        </button>
                        <button
                          type="button"
                          disabled={quickModerateTestimonial.isPending}
                          onClick={() =>
                            quickModerateTestimonial.mutate({
                              id: item.id,
                              patch: { status: 'rejected', is_active: false },
                              message: 'Review hidden.',
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-black/12 px-2 py-1 text-[11px] font-semibold text-[#5D6B62] transition hover:bg-black/5 dark:border-white/15 dark:text-[#B9C5BD]"
                        >
                          <EyeOff className="h-3 w-3" />
                          Hide
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10.5px] text-[#6B7770]">
                        {ICON_LABEL_MAP[item.icon] || item.icon}
                      </span>
                    )}

                    <div className="ml-auto flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingStory(item)}
                        aria-label={`View ${item.name} details`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        aria-label={`Edit ${item.name}`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingStory(item)}
                        aria-label={`Delete ${item.name}`}
                        className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Show 9 Stories + Show More / Show Less */}
      {stories.length > INITIAL_VISIBLE_COUNT ? (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {remainingCount > 0 ? (
            <button
              type="button"
              onClick={() =>
                setVisibleCount((prev) =>
                  Math.min(stories.length, prev + PAGE_STEP)
                )
              }
              className="inline-flex items-center gap-2 rounded-xl border border-[#146736]/25 bg-white/90 px-5 py-2.5 text-xs font-bold text-[#146736] shadow-xs transition hover:bg-[#146736]/5 dark:border-[#2EB04B]/30 dark:bg-[#0D1612]/90 dark:text-[#6EE7A8] dark:hover:bg-[#20B765]/10"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              Show More ({Math.min(PAGE_STEP, remainingCount)} of {remainingCount}{' '}
              more)
            </button>
          ) : null}

          {visibleCount > INITIAL_VISIBLE_COUNT ? (
            <button
              type="button"
              onClick={() => setVisibleCount(INITIAL_VISIBLE_COUNT)}
              className="inline-flex items-center gap-2 rounded-xl border border-black/12 bg-white/80 px-4 py-2.5 text-xs font-semibold text-[#46534B] transition hover:bg-black/5 dark:border-white/15 dark:bg-[#0D1612]/80 dark:text-[#B9C5BD]"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              Show Less
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Add / Edit Modal */}
      <TestimonialFormDrawer
        open={drawerOpen}
        story={editingStory}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Full Story Details Modal */}
      <TestimonialDetailModal
        story={viewingStory}
        onClose={() => setViewingStory(null)}
        onEdit={openEdit}
      />

      {/* Delete Confirmation Modal */}
      {deletingStory && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() =>
                  !deleteTestimonial.isPending && setDeletingStory(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete {deletingStory.name}&rsquo;s Story?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  This permanently removes the testimonial from PostgreSQL and
                  from the live website.
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteTestimonial.isPending}
                    onClick={() => setDeletingStory(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteTestimonial.isPending}
                    onClick={handleConfirmDelete}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteTestimonial.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    <span>Delete Story</span>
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
