'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { BranchDetailModal } from '@/components/admin/branches/branch-detail-modal';
import { BranchFormDrawer } from '@/components/admin/branches/branch-form-drawer';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import {
  useAdminAllBranches,
  useBranchMutations,
} from '@/hooks/useBranches';
import type { AdminBranch } from '@/types/branch.types';
import { cn } from '@/lib/utils';

type BranchFilter = 'ALL' | 'ACTIVE' | 'FEATURED';

const INITIAL_VISIBLE_COUNT = 10;
const PAGE_STEP = 10;

export function BranchesManager() {
  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [filterMode, setFilterMode] = React.useState<BranchFilter>('ALL');
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE_COUNT);

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [viewingBranch, setViewingBranch] =
    React.useState<AdminBranch | null>(null);
  const [editingBranch, setEditingBranch] = React.useState<AdminBranch | null>(
    null
  );
  const [deletingBranch, setDeletingBranch] =
    React.useState<AdminBranch | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setVisibleCount(INITIAL_VISIBLE_COUNT);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const queryParams = React.useMemo(
    () => ({
      search: debouncedSearch || undefined,
      is_active: filterMode === 'ACTIVE' ? true : undefined,
      is_featured: filterMode === 'FEATURED' ? true : undefined,
    }),
    [debouncedSearch, filterMode]
  );

  const {
    data: branches = [],
    isLoading,
    isError,
    refetch,
  } = useAdminAllBranches(queryParams);
  const { toggleBranch: toggleMutation, deleteBranch: deleteMutation } =
    useBranchMutations();

  const totalCount = branches.length;
  const visibleBranches = branches.slice(0, visibleCount);
  const remainingCount = Math.max(0, totalCount - visibleBranches.length);
  const featuredCount = branches.filter((b) => b.is_featured).length;
  const activeCount = branches.filter((b) => b.is_active).length;

  const nextSequence =
    branches.length > 0
      ? Math.max(...branches.map((b) => b.sequence_number)) + 1
      : totalCount + 1;

  const handleOpenCreate = () => {
    setEditingBranch(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (branch: AdminBranch) => {
    setEditingBranch(branch);
    setDrawerOpen(true);
  };

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Top Header & KPI Capsule */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              Branch Network
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Manage UAE &amp; India office locations, display order, featured
              highlights, and contact details.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            data-testid="add-branch-button"
            className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Add Branch</span>
          </button>
        </div>

        {/* Toolbar: Search + Filter Pills + Stats */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#C9A45C]/20 pt-4 lg:flex-row lg:items-center lg:justify-between dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-[270px] sm:flex-initial">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search branches..."
                data-testid="branch-search-input"
                className="h-9.5 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 py-2 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736]/60 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
              />
            </div>

            <div className="flex items-center rounded-full border border-[#C9A45C]/25 bg-white/60 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
              {(['ALL', 'ACTIVE', 'FEATURED'] as const).map((mode) => {
                const active = filterMode === mode;
                const label =
                  mode === 'ALL'
                    ? 'All'
                    : mode === 'ACTIVE'
                      ? 'Active'
                      : 'Featured';
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setFilterMode(mode);
                      setVisibleCount(INITIAL_VISIBLE_COUNT);
                    }}
                    className={cn(
                      'rounded-full px-3.5 py-1 text-[11.5px] font-semibold transition-all',
                      active
                        ? 'admin-liquid-btn-emerald'
                        : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
            <span className="rounded-full border border-[#C9A45C]/30 bg-white/70 px-3 py-1 text-[#2E3A32] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#DCE5DF]">
              Total: {totalCount}
            </span>
            <span className="rounded-full border border-[#146736]/25 bg-[#146736]/10 px-3 py-1 text-[#146736] dark:border-[#2EB04B]/30 dark:text-[#6EE7A8]">
              Active: {activeCount}
            </span>
            <span className="rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-3 py-1 text-[#8A6721] dark:text-[#E5C158]">
              Featured: {featuredCount}
            </span>
          </div>
        </div>
      </div>

      {/* Main List / Table */}
      <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        {isLoading ? (
          <AdminRowsSkeleton count={6} />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <p className="text-sm font-medium text-[#A31C1B] dark:text-[#FCA5A5]">
              Could not load branches from Django API.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#171B18] dark:text-white"
            >
              Retry
            </button>
          </div>
        ) : branches.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <Building2 className="h-8 w-8 text-[#8A988F]" />
            <p className="font-serif text-lg font-semibold text-[#171B18] dark:text-[#F5F1E8]">
              No branches matched
            </p>
            <p className="text-xs text-[#5C6A61] dark:text-[#8E9B92]">
              Try adjusting your search or add a new branch location.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#C9A45C]/20 text-[10px] font-bold uppercase tracking-[0.18em] text-[#7D6C4A] dark:border-white/[0.08] dark:text-[#B8A474]">
                    <th className="py-3.5 pl-6 pr-3">#</th>
                    <th className="px-3 py-3.5">Branch</th>
                    <th className="px-3 py-3.5">Region</th>
                    <th className="px-3 py-3.5">Contact</th>
                    <th className="px-3 py-3.5">Featured</th>
                    <th className="px-3 py-3.5">Status</th>
                    <th className="py-3.5 pl-3 pr-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
                  {visibleBranches.map((branch) => (
                    <tr
                      key={branch.id}
                      data-testid={`branch-row-${branch.slug}`}
                      className="transition-colors hover:bg-white/55 dark:hover:bg-white/[0.03]"
                    >
                      <td className="py-3.5 pl-6 pr-3 text-xs font-semibold text-[#7A877E] dark:text-[#8E9B92]">
                        {String(branch.sequence_number).padStart(2, '0')}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:bg-[#0D2118]">
                            {branch.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={branch.image}
                                alt={branch.name}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Building2 className="h-4 w-4 text-[#7A877E]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-serif text-[15px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                              {branch.name}
                            </p>
                            <p className="truncate text-[11px] text-[#66736A] dark:text-[#8E9B92]">
                              /{branch.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <span className="rounded-full border border-[#C9A45C]/30 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#35423A] dark:border-white/10 dark:bg-white/[0.05] dark:text-[#D5DFD8]">
                          {branch.country === 'BOTH'
                            ? 'Both'
                            : branch.country === 'INDIA'
                              ? 'India'
                              : 'UAE'}
                        </span>
                      </td>

                      <td className="px-3 py-3.5 text-[12px] text-[#4F5D54] dark:text-[#A9B7AE]">
                        <div className="max-w-[200px] space-y-0.5 truncate">
                          {branch.phone && <p className="truncate">{branch.phone}</p>}
                          {branch.address && (
                            <p className="truncate text-[11px] text-[#7A877E]">
                              {branch.address}
                            </p>
                          )}
                          {!branch.phone && !branch.address && (
                            <span className="text-[11px] text-[#8E9B92]">—</span>
                          )}
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: branch.id,
                              patch: { is_featured: !branch.is_featured },
                            })
                          }
                          className={cn(
                            'admin-liquid-btn-glass inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                            branch.is_featured
                              ? 'border-[#C9A45C]/50 bg-[#C9A45C]/15 text-[#8A6721] dark:text-[#E5C158]'
                              : 'text-[#6B786F] dark:text-[#8E9B92]'
                          )}
                        >
                          <Star
                            className={cn(
                              'h-3 w-3',
                              branch.is_featured && 'fill-current'
                            )}
                          />
                          <span>{branch.is_featured ? 'Featured' : 'Standard'}</span>
                        </button>
                      </td>

                      <td className="px-3 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: branch.id,
                              patch: { is_active: !branch.is_active },
                            })
                          }
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold',
                            branch.is_active
                              ? 'admin-liquid-btn-glass border-[#146736]/30 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                              : 'admin-liquid-btn-danger'
                          )}
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              branch.is_active
                                ? 'bg-[#146736] dark:bg-[#2EB04B]'
                                : 'bg-[#C2242B]'
                            )}
                          />
                          <span>{branch.is_active ? 'Active' : 'Hidden'}</span>
                        </button>
                      </td>

                      <td className="py-3.5 pl-3 pr-6 text-center">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          {branch.google_maps_url && (
                            <a
                              href={branch.google_maps_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open in Google Maps"
                              aria-label={`Open ${branch.name} on Google Maps`}
                              className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#4E5B52] hover:text-[#146736] dark:text-[#B8C4BC]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setViewingBranch(branch)}
                            aria-label={`View ${branch.name} details`}
                            data-testid={`view-branch-${branch.slug}`}
                            className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(branch)}
                            aria-label={`Edit ${branch.name}`}
                            data-testid={`edit-branch-${branch.slug}`}
                            className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingBranch(branch)}
                            aria-label={`Delete ${branch.name}`}
                            data-testid={`delete-branch-${branch.slug}`}
                            className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-[#C9A45C]/15 md:hidden dark:divide-white/[0.06]">
              {visibleBranches.map((branch) => (
                <div key={branch.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-[#7A877E]">
                        {String(branch.sequence_number).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="font-serif text-base font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                          {branch.name}
                        </p>
                        <p className="text-[11px] text-[#66736A]">
                          /{branch.slug} · {branch.country}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setViewingBranch(branch)}
                        aria-label={`View ${branch.name} details`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(branch)}
                        aria-label={`Edit ${branch.name}`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] dark:text-[#6EE7A8]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingBranch(branch)}
                        aria-label={`Delete ${branch.name}`}
                        className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {branch.address && (
                    <p className="flex items-center gap-1.5 text-xs text-[#55635A] dark:text-[#98A69C]">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      <span>{branch.address}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Load More / Show Less Footer */}
            {branches.length > INITIAL_VISIBLE_COUNT && (
              <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[#C9A45C]/20 px-6 py-4 text-xs font-semibold dark:border-white/[0.08]">
                {remainingCount > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(branches.length, prev + PAGE_STEP)
                      )
                    }
                    className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[#146736] dark:text-[#6EE7A8]"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>
                      Load More ({Math.min(PAGE_STEP, remainingCount)} of{' '}
                      {remainingCount} remaining)
                    </span>
                  </button>
                )}

                {visibleCount > INITIAL_VISIBLE_COUNT && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount(INITIAL_VISIBLE_COUNT)}
                    className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>Show Less</span>
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Full Branch Details Modal */}
      <BranchDetailModal
        branch={viewingBranch}
        onClose={() => setViewingBranch(null)}
        onEdit={handleOpenEdit}
      />

      {/* Create / Edit Slide-Over Drawer */}
      <BranchFormDrawer
        open={drawerOpen}
        branch={editingBranch}
        nextSequence={nextSequence}
        onClose={() => setDrawerOpen(false)}
        onSaved={() => void refetch()}
      />

      {/* Delete Confirmation Modal (Portaled above sidebar/navbar) */}
      {deletingBranch &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div
              onClick={() =>
                !deleteMutation.isPending && setDeletingBranch(null)
              }
              className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
            />
            <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
              <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                Delete {deletingBranch.name}?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                This permanently removes the branch from the database. You can
                hide it instead by toggling its Active status.
              </p>
              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => setDeletingBranch(null)}
                  className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  data-testid="confirm-delete-branch"
                  onClick={() =>
                    deleteMutation.mutate(deletingBranch.id, {
                      onSuccess: () => setDeletingBranch(null),
                    })
                  }
                  className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                >
                  {deleteMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
