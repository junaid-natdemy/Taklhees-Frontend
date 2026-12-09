'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  BriefcaseBusiness,
  ExternalLink,
  Eye,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { ServiceCategoryFormDrawer } from '@/components/admin/services/service-category-form-drawer';
import {
  ServiceCategoryDetailModal,
  ServiceItemDetailModal,
} from '@/components/admin/services/service-detail-modal';
import { ServiceItemFormDrawer } from '@/components/admin/services/service-item-form-drawer';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import {
  useAdminServiceCategories,
  useAdminServiceItems,
  useServiceMutations,
} from '@/hooks/useServices';
import type {
  AdminServiceCategory,
  AdminServiceItem,
} from '@/types/service.types';
import { cn } from '@/lib/utils';

type WorkspaceTab = 'services' | 'categories';
type ServiceVisibilityFilter = 'ALL' | 'PUBLISHED' | 'DRAFT';
type CategoryStatusFilter = 'ALL' | 'ACTIVE' | 'HIDDEN';

export function ServicesManager() {
  const [activeTab, setActiveTab] = React.useState<WorkspaceTab>('services');

  // Services state
  const [svcSearchInput, setSvcSearchInput] = React.useState('');
  const [svcSearch, setSvcSearch] = React.useState('');
  const [svcCategoryFilter, setSvcCategoryFilter] = React.useState('');
  const [svcVisibility, setSvcVisibility] =
    React.useState<ServiceVisibilityFilter>('ALL');
  const [svcDrawerOpen, setSvcDrawerOpen] = React.useState(false);
  const [viewingService, setViewingService] =
    React.useState<AdminServiceItem | null>(null);
  const [editingService, setEditingService] =
    React.useState<AdminServiceItem | null>(null);
  const [deletingService, setDeletingService] =
    React.useState<AdminServiceItem | null>(null);

  // Categories state
  const [catSearchInput, setCatSearchInput] = React.useState('');
  const [catSearch, setCatSearch] = React.useState('');
  const [catStatus, setCatStatus] =
    React.useState<CategoryStatusFilter>('ALL');
  const [catDrawerOpen, setCatDrawerOpen] = React.useState(false);
  const [viewingCategory, setViewingCategory] =
    React.useState<AdminServiceCategory | null>(null);
  const [editingCategory, setEditingCategory] =
    React.useState<AdminServiceCategory | null>(null);
  const [deletingCategory, setDeletingCategory] =
    React.useState<AdminServiceCategory | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => setSvcSearch(svcSearchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [svcSearchInput]);

  React.useEffect(() => {
    const t = setTimeout(() => setCatSearch(catSearchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [catSearchInput]);

  const { data: allCategoriesData } = useAdminServiceCategories();
  const {
    data: filteredCategoriesData,
    isLoading: catsLoading,
    isError: catsError,
    refetch: refetchCats,
  } = useAdminServiceCategories({
    search: catSearch || undefined,
    is_active:
      catStatus === 'ACTIVE'
        ? true
        : catStatus === 'HIDDEN'
          ? false
          : undefined,
  });

  const {
    data: servicesData,
    isLoading: svcsLoading,
    isError: svcsError,
    refetch: refetchSvcs,
  } = useAdminServiceItems({
    search: svcSearch || undefined,
    category: svcCategoryFilter ? Number(svcCategoryFilter) : undefined,
    is_published:
      svcVisibility === 'PUBLISHED'
        ? true
        : svcVisibility === 'DRAFT'
          ? false
          : undefined,
  });

  const {
    updateService,
    deleteService,
    updateCategory,
    deleteCategory,
    swapFeaturedService,
  } = useServiceMutations();
  const [swapCandidate, setSwapCandidate] =
    React.useState<AdminServiceItem | null>(null);

  const allCategories = React.useMemo(
    () => allCategoriesData ?? [],
    [allCategoriesData]
  );
  const filteredCategories = filteredCategoriesData ?? [];
  const services = React.useMemo(() => servicesData ?? [], [servicesData]);

  const featuredServices = React.useMemo(
    () => services.filter((s) => Boolean(s.is_featured) && s.is_published),
    [services]
  );

  const handleToggleFeatured = (svc: AdminServiceItem) => {
    if (svc.is_featured) {
      updateService.mutate({ id: svc.id, payload: { is_featured: false } });
      return;
    }
    if (featuredServices.length >= 4) {
      setSwapCandidate(svc);
      return;
    }
    updateService.mutate({
      id: svc.id,
      payload: { is_featured: true, is_published: true },
    });
  };

  const categoryMap = React.useMemo(() => {
    const map = new Map<number, AdminServiceCategory>();
    for (const c of allCategories) {
      map.set(c.id, c);
    }
    return map;
  }, [allCategories]);

  const nextServiceSequence =
    services.length > 0
      ? Math.max(...services.map((s) => s.sequence_number || 1)) + 1
      : 1;

  const nextCategorySequence =
    allCategories.length > 0
      ? Math.max(...allCategories.map((c) => c.sequence_number || 1)) + 1
      : 1;

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header & Workspace Tabs */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              UAE Services &amp; Categories
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Manage corporate services, deliverables, required documents,
              eligibility, process steps, and service categories.
            </p>
          </div>

          {activeTab === 'services' ? (
            <button
              type="button"
              onClick={() => {
                setEditingService(null);
                setSvcDrawerOpen(true);
              }}
              className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Service</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setCatDrawerOpen(true);
              }}
              className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Category</span>
            </button>
          )}
        </div>

        {/* Dual Workspace Tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/20 pt-4 dark:border-white/[0.08]">
          <div
            role="tablist"
            aria-label="Services workspace sections"
            className="inline-flex rounded-full border border-[#C9A45C]/30 bg-white/70 p-1 dark:border-white/15 dark:bg-white/[0.04]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'services'}
              onClick={() => setActiveTab('services')}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold transition',
                activeTab === 'services'
                  ? 'bg-[#146736] text-white shadow-sm'
                  : 'text-[#3F4D44] hover:text-[#146736] dark:text-[#B3C0B7]'
              )}
            >
              <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Services ({services.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'categories'}
              onClick={() => setActiveTab('categories')}
              className={cn(
                'inline-flex h-9 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold transition',
                activeTab === 'categories'
                  ? 'bg-[#146736] text-white shadow-sm'
                  : 'text-[#3F4D44] hover:text-[#146736] dark:text-[#B3C0B7]'
              )}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Categories ({allCategories.length})</span>
            </button>
          </div>

          <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/12 px-3 py-1 text-[11px] font-semibold text-[#7B5D20] dark:text-[#F0D18A]">
            Home Page: {featuredServices.length}/4
          </span>
        </div>

        {/* Filter Toolbar */}
        {activeTab === 'services' ? (
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-[260px] sm:flex-initial">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={svcSearchInput}
                  onChange={(e) => setSvcSearchInput(e.target.value)}
                  placeholder="Search services, authority..."
                  aria-label="Search services"
                  className="h-10 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 py-2 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
                />
              </div>

              <div className="w-60">
                <LiquidSelect
                  value={svcCategoryFilter}
                  onChange={setSvcCategoryFilter}
                  options={[
                    { value: '', label: 'All Categories' },
                    ...allCategories.map((c) => ({
                      value: String(c.id),
                      label: c.name,
                    })),
                  ]}
                  ariaLabel="Filter by service category"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#C9A45C]/25 bg-white/60 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'PUBLISHED', label: 'Published' },
                  { id: 'DRAFT', label: 'Drafts' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setSvcVisibility(pill.id)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                    svcVisibility === pill.id
                      ? 'bg-[#146736] text-white'
                      : 'text-[#3F4D44] hover:text-[#146736] dark:text-[#B3C0B7]'
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 sm:max-w-[300px]">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B786F]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={catSearchInput}
                onChange={(e) => setCatSearchInput(e.target.value)}
                placeholder="Search categories..."
                aria-label="Search service categories"
                className="h-10 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 py-2 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#C9A45C]/25 bg-white/60 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'ACTIVE', label: 'Active' },
                  { id: 'HIDDEN', label: 'Hidden' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setCatStatus(pill.id)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[12px] font-semibold transition',
                    catStatus === pill.id
                      ? 'bg-[#146736] text-white'
                      : 'text-[#3F4D44] hover:text-[#146736] dark:text-[#B3C0B7]'
                  )}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'services' ? (
        svcsLoading ? (
          <AdminRowsSkeleton count={6} />
        ) : svcsError ? (
          <div className="admin-glass-surface rounded-[24px] border border-[#C2242B]/25 p-8 text-center">
            <p className="text-[14px] font-semibold text-[#C2242B]">
              Unable to load services.
            </p>
            <button
              type="button"
              onClick={() => refetchSvcs()}
              className="mt-3 rounded-full border border-[#146736]/30 px-4 py-1.5 text-[12.5px] font-semibold text-[#146736]"
            >
              Retry
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/30 p-10 text-center">
            <BriefcaseBusiness
              className="mx-auto h-9 w-9 text-[#146736]/70"
              aria-hidden="true"
            />
            <h3 className="mt-3 font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              No services match your filters
            </h3>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Create a new UAE service to publish it under /ae/services.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {services.map((svc) => {
              const cat = categoryMap.get(svc.category);
              const docsCount = svc.required_documents?.length ?? 0;
              const delivCount = svc.deliverables?.length ?? 0;
              return (
                <div
                  key={svc.id}
                  className="admin-glass-surface flex flex-col gap-4 rounded-[22px] border border-[#C9A45C]/28 p-4 transition hover:border-[#146736]/40 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-white/10"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-[#C9A45C]/30 bg-white/80 px-2 py-0.5 text-[10.5px] font-bold text-[#55635A] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#C5D0C9]">
                        #{String(svc.sequence_number).padStart(2, '0')}
                      </span>
                      <h3 className="font-serif text-[16.5px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {svc.title}
                      </h3>
                      {svc.is_published ? (
                        <span className="rounded-full border border-[#146736]/25 bg-[#146736]/12 px-2.5 py-0.5 text-[10.5px] font-bold text-[#146736] dark:text-[#6EE7A8]">
                          Published
                        </span>
                      ) : (
                        <span className="rounded-full border border-neutral-400/30 bg-neutral-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-neutral-600 dark:text-[#98A69C]">
                          Draft
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-[#55635A] dark:text-[#98A69C]">
                      {cat ? (
                        <span className="font-semibold text-[#146736] dark:text-[#6EE7A8]">
                          {cat.name}
                        </span>
                      ) : null}
                      {svc.authority ? <span>{svc.authority}</span> : null}
                      <span>{delivCount} deliverables</span>
                      <span>{docsCount} documents</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateService.mutate({
                          id: svc.id,
                          payload: { is_published: !svc.is_published },
                        })
                      }
                      className={cn(
                        'h-9 rounded-full border px-3 text-[12px] font-semibold transition',
                        svc.is_published
                          ? 'border-[#146736]/25 bg-[#146736]/10 text-[#146736] dark:text-[#6EE7A8]'
                          : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#C5D0C9]'
                      )}
                    >
                      {svc.is_published ? 'Unpublish' : 'Publish'}
                    </button>

                    {cat ? (
                      <a
                        href={`/ae/services/${cat.slug}/${svc.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${svc.title} live`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] transition hover:border-[#146736]/50 hover:text-[#146736] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#C5D0C9]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(svc)}
                      title={
                        svc.is_featured
                          ? 'Remove from Home Page'
                          : 'Show on Home Page (max 4)'
                      }
                      aria-label={
                        svc.is_featured
                          ? `Remove ${svc.title} from Home Page`
                          : `Show ${svc.title} on Home Page`
                      }
                      className={cn(
                        'admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full transition',
                        svc.is_featured
                          ? 'border-[#C9A45C]/50 bg-[#C9A45C]/15 text-[#9A711D] dark:text-[#F0D18A]'
                          : 'text-[#6B786F] hover:text-[#9A711D] dark:text-[#96A49B]'
                      )}
                    >
                      <Star
                        className={cn(
                          'h-3.5 w-3.5',
                          svc.is_featured && 'fill-current'
                        )}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewingService(svc)}
                      aria-label={`View ${svc.title} details`}
                      className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingService(svc);
                        setSvcDrawerOpen(true);
                      }}
                      aria-label={`Edit ${svc.title}`}
                      className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingService(svc)}
                      aria-label={`Delete ${svc.title}`}
                      className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : catsLoading ? (
        <AdminRowsSkeleton count={6} />
      ) : catsError ? (
        <div className="admin-glass-surface rounded-[24px] border border-[#C2242B]/25 p-8 text-center">
          <p className="text-[14px] font-semibold text-[#C2242B]">
            Unable to load service categories.
          </p>
          <button
            type="button"
            onClick={() => refetchCats()}
            className="mt-3 rounded-full border border-[#146736]/30 px-4 py-1.5 text-[12.5px] font-semibold text-[#146736]"
          >
            Retry
          </button>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/30 p-10 text-center">
          <Layers
            className="mx-auto h-9 w-9 text-[#146736]/70"
            aria-hidden="true"
          />
          <h3 className="mt-3 font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
            No service categories found
          </h3>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredCategories.map((cat) => (
            <div
              key={cat.id}
              className="admin-glass-surface flex flex-col gap-4 rounded-[22px] border border-[#C9A45C]/28 p-4 transition hover:border-[#146736]/40 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-white/10"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#C9A45C]/30 bg-white/80 px-2 py-0.5 text-[10.5px] font-bold text-[#55635A] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#C5D0C9]">
                    #{String(cat.sequence_number).padStart(2, '0')}
                  </span>
                  <h3 className="font-serif text-[16.5px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                    {cat.name}
                  </h3>
                  {cat.is_active ? (
                    <span className="rounded-full border border-[#146736]/25 bg-[#146736]/12 px-2.5 py-0.5 text-[10.5px] font-bold text-[#146736] dark:text-[#6EE7A8]">
                      Active
                    </span>
                  ) : (
                    <span className="rounded-full border border-neutral-400/30 bg-neutral-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-neutral-600 dark:text-[#98A69C]">
                      Hidden
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] font-medium text-[#55635A] dark:text-[#98A69C]">
                  {cat.short_tab_label ? (
                    <span>Tab: {cat.short_tab_label}</span>
                  ) : null}
                  <span>{cat.published_services_count} published services</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateCategory.mutate({
                      id: cat.id,
                      payload: { is_active: !cat.is_active },
                    })
                  }
                  className={cn(
                    'h-9 rounded-full border px-3 text-[12px] font-semibold transition',
                    cat.is_active
                      ? 'border-[#146736]/25 bg-[#146736]/10 text-[#146736] dark:text-[#6EE7A8]'
                      : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#C5D0C9]'
                  )}
                >
                  {cat.is_active ? 'Hide' : 'Activate'}
                </button>

                <a
                  href={`/ae/services/${cat.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${cat.name} live`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] transition hover:border-[#146736]/50 hover:text-[#146736] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#C5D0C9]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => setViewingCategory(cat)}
                  aria-label={`View ${cat.name} details`}
                  className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(cat);
                    setCatDrawerOpen(true);
                  }}
                  aria-label={`Edit ${cat.name}`}
                  className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setDeletingCategory(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Drawers */}
      <ServiceItemFormDrawer
        open={svcDrawerOpen}
        service={editingService}
        categories={allCategories}
        defaultCategoryId={
          svcCategoryFilter ? Number(svcCategoryFilter) : undefined
        }
        nextSequence={nextServiceSequence}
        onClose={() => setSvcDrawerOpen(false)}
      />

      <ServiceCategoryFormDrawer
        open={catDrawerOpen}
        category={editingCategory}
        nextSequence={nextCategorySequence}
        onClose={() => setCatDrawerOpen(false)}
      />

      {/* Full Detail Modals */}
      <ServiceItemDetailModal
        service={viewingService}
        category={
          viewingService ? categoryMap.get(viewingService.category) : undefined
        }
        onClose={() => setViewingService(null)}
        onEdit={(svc) => {
          setEditingService(svc);
          setSvcDrawerOpen(true);
        }}
      />

      <ServiceCategoryDetailModal
        category={viewingCategory}
        onClose={() => setViewingCategory(null)}
        onEdit={(cat) => {
          setEditingCategory(cat);
          setCatDrawerOpen(true);
        }}
      />

      {/* Swap Home Page Featured Service Modal (4/4 cap) */}
      {swapCandidate && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() =>
                  !swapFeaturedService.isPending && setSwapCandidate(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[440px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Home Page Slots Full (4/4)
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Select which currently featured service to replace with{' '}
                  <strong className="text-[#141A15] dark:text-white">
                    {swapCandidate.title}
                  </strong>
                  :
                </p>
                <div className="mt-4 space-y-2">
                  {featuredServices.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={swapFeaturedService.isPending}
                      onClick={async () => {
                        await swapFeaturedService.mutateAsync({
                          replaceId: item.id,
                          withId: swapCandidate.id,
                        });
                        setSwapCandidate(null);
                      }}
                      className="flex w-full items-center justify-between rounded-xl border border-[#C9A45C]/25 bg-white/80 px-3.5 py-2.5 text-left text-xs font-semibold text-[#141A15] transition hover:border-[#146736]/45 hover:bg-[#146736]/5 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#F5F1E8]"
                    >
                      <span className="truncate pr-2">{item.title}</span>
                      <span className="shrink-0 rounded-full bg-[#146736]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#146736] dark:text-[#6EE7A8]">
                        Replace
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={swapFeaturedService.isPending}
                    onClick={() => setSwapCandidate(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {/* Delete Service Modal */}
      {deletingService && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() =>
                  !deleteService.isPending && setDeletingService(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete Service?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove <strong>{deletingService.title}</strong>?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteService.isPending}
                    onClick={() => setDeletingService(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteService.isPending}
                    onClick={async () => {
                      await deleteService.mutateAsync(deletingService.id);
                      setDeletingService(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteService.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {/* Delete Category Modal */}
      {deletingCategory && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() =>
                  !deleteCategory.isPending && setDeletingCategory(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete Category?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove <strong>{deletingCategory.name}</strong> and
                  all services inside it?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteCategory.isPending}
                    onClick={() => setDeletingCategory(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteCategory.isPending}
                    onClick={async () => {
                      await deleteCategory.mutateAsync(deletingCategory.id);
                      setDeletingCategory(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteCategory.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </section>
  );
}
