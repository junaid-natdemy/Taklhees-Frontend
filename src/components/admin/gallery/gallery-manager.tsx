'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Layers,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { GalleryCategoryFormDrawer } from '@/components/admin/gallery/gallery-category-form-drawer';
import {
  GalleryCategoryDetailModal,
  GalleryItemDetailModal,
} from '@/components/admin/gallery/gallery-detail-modal';
import { GalleryItemFormDrawer } from '@/components/admin/gallery/gallery-item-form-drawer';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import {
  useAdminGalleryCategories,
  useAdminGalleryItems,
  useGalleryMutations,
} from '@/hooks/useGallery';
import { MAX_ACTIVE_GALLERY_CATEGORIES } from '@/schemas/gallery.schema';
import type {
  AdminGalleryCategory,
  AdminGalleryItem,
} from '@/types/gallery.types';
import { cn } from '@/lib/utils';

type WorkspaceTab = 'photos' | 'categories';
type VisibilityFilter = 'ALL' | 'PUBLISHED' | 'DRAFT';

const INITIAL_VISIBLE_COUNT = 10;
const PAGE_STEP = 10;

export function GalleryManager() {
  const [activeTab, setActiveTab] = React.useState<WorkspaceTab>('photos');

  // Photos state
  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('');
  const [visibilityFilter, setVisibilityFilter] =
    React.useState<VisibilityFilter>('ALL');
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE_COUNT);

  const [itemDrawerOpen, setItemDrawerOpen] = React.useState(false);
  const [viewingItem, setViewingItem] =
    React.useState<AdminGalleryItem | null>(null);
  const [editingItem, setEditingItem] =
    React.useState<AdminGalleryItem | null>(null);
  const [deletingItem, setDeletingItem] =
    React.useState<AdminGalleryItem | null>(null);
  const [swapCandidate, setSwapCandidate] =
    React.useState<AdminGalleryItem | null>(null);

  // Categories state
  const [catDrawerOpen, setCatDrawerOpen] = React.useState(false);
  const [viewingCategory, setViewingCategory] =
    React.useState<AdminGalleryCategory | null>(null);
  const [editingCategory, setEditingCategory] =
    React.useState<AdminGalleryCategory | null>(null);
  const [deletingCategory, setDeletingCategory] =
    React.useState<AdminGalleryCategory | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setVisibleCount(INITIAL_VISIBLE_COUNT);
    }, 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data: categories = [], isLoading: catsLoading } =
    useAdminGalleryCategories();

  const { data: allItems = [] } = useAdminGalleryItems();

  const {
    data: items = [],
    isLoading: itemsLoading,
    isError: itemsError,
    refetch: refetchItems,
  } = useAdminGalleryItems({
    search: debouncedSearch || undefined,
    category: categoryFilter ? Number(categoryFilter) : undefined,
    is_published:
      visibilityFilter === 'PUBLISHED'
        ? true
        : visibilityFilter === 'DRAFT'
          ? false
          : undefined,
  });

  const {
    updateItem,
    deleteItem,
    swapFeatured,
    updateCategory,
    deleteCategory,
  } = useGalleryMutations();

  const allFeaturedItems = React.useMemo(
    () => allItems.filter((i) => i.is_featured && i.is_published),
    [allItems]
  );

  const visibleItems = items.slice(0, visibleCount);
  const remainingCount = Math.max(0, items.length - visibleItems.length);
  const publishedCount = items.filter((i) => i.is_published).length;
  const featuredCount = allFeaturedItems.length;
  const activeCategoriesCount = categories.filter((c) => c.is_active).length;

  const handleToggleFeatured = (item: AdminGalleryItem) => {
    if (item.is_featured) {
      if (allFeaturedItems.length <= 8) {
        toast.info(
          'Minimum 8 Hero Featured photos are required. Click "Standard" on another photo to swap it in.'
        );
        return;
      }
      updateItem.mutate({
        id: item.id,
        payload: { is_featured: false },
      });
      return;
    }

    if (allFeaturedItems.length >= 8) {
      setSwapCandidate(item);
      return;
    }

    updateItem.mutate({
      id: item.id,
      payload: { is_featured: true, is_published: true },
    });
  };

  const nextItemSequence =
    items.length > 0
      ? Math.max(...items.map((i) => i.sequence_number)) + 1
      : 1;
  const nextCategorySequence =
    categories.length > 0
      ? Math.max(...categories.map((c) => c.sequence_number)) + 1
      : 1;

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header & KPI Capsule */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              Gallery Exhibition
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Manage curated photographs, hero constellation highlights, and
              exhibition categories on /ae/gallery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/ae/gallery"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-liquid-btn-glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold text-[#146736] dark:text-[#6EE7A8]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Live</span>
            </a>

            {activeTab === 'photos' ? (
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setItemDrawerOpen(true);
                }}
                className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold"
              >
                <Plus className="h-4 w-4" />
                <span>Add Photo</span>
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
                <Plus className="h-4 w-4" />
                <span>Add Category</span>
              </button>
            )}
          </div>
        </div>

        {/* Workspace Tabs + Stats */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/20 pt-4 dark:border-white/[0.08]">
          <div className="inline-flex rounded-full border border-[#C9A45C]/30 bg-white/60 p-1 dark:border-white/10 dark:bg-white/[0.04]">
            <button
              type="button"
              onClick={() => setActiveTab('photos')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                activeTab === 'photos'
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Photos ({items.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                activeTab === 'categories'
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Categories ({categories.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
            <span className="rounded-full border border-[#146736]/25 bg-[#146736]/10 px-3 py-1 text-[#146736] dark:border-[#2EB04B]/30 dark:text-[#6EE7A8]">
              Published: {publishedCount}
            </span>
            <span className="rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-3 py-1 text-[#8A6721] dark:text-[#E5C158]">
              Hero Featured: {featuredCount}/8
            </span>
            <span className="rounded-full border border-[#C9A45C]/30 bg-white/70 px-3 py-1 text-[#35423A] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#D5DFD8]">
              Active Tabs: {activeCategoriesCount}/{MAX_ACTIVE_GALLERY_CATEGORIES}
            </span>
          </div>
        </div>

        {/* Search & Filter Row (Photos Tab) */}
        {activeTab === 'photos' && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78827B]" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search gallery title or alt text..."
                className="h-10 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736]/60 focus:outline-none dark:border-white/15 dark:bg-[#0D1E15]/80 dark:text-[#F4F1EA]"
              />
            </div>

            <div className="w-full sm:w-52">
              <LiquidSelect
                value={categoryFilter}
                placeholder="All Categories"
                options={[
                  { value: '', label: 'All Categories' },
                  ...categories.map((c) => ({
                    value: String(c.id),
                    label: c.title,
                  })),
                ]}
                onChange={(val) => {
                  setCategoryFilter(val);
                  setVisibleCount(INITIAL_VISIBLE_COUNT);
                }}
              />
            </div>

            <div className="inline-flex rounded-full border border-[#C9A45C]/30 bg-white/60 p-1 dark:border-white/10 dark:bg-white/[0.04]">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'PUBLISHED', label: 'Published' },
                  { id: 'DRAFT', label: 'Draft' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setVisibilityFilter(tab.id);
                    setVisibleCount(INITIAL_VISIBLE_COUNT);
                  }}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all',
                    visibilityFilter === tab.id
                      ? 'admin-liquid-btn-emerald'
                      : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Content List */}
      {activeTab === 'photos' ? (
        <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
          {itemsLoading ? (
            <AdminRowsSkeleton count={6} />
          ) : itemsError ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <p className="text-sm font-medium text-[#A31C1B] dark:text-[#FCA5A5]">
                Could not load gallery photos from Django API.
              </p>
              <button
                type="button"
                onClick={() => refetchItems()}
                className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#171B18] dark:text-white"
              >
                Retry
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#55635A] dark:text-[#98A69C]">
              No gallery photos match your filters.
            </div>
          ) : (
            <>
              <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
                {visibleItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-white/55 dark:hover:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <span className="hidden w-6 text-xs font-semibold text-[#7A877E] sm:inline-block dark:text-[#8E9B92]">
                        {String(item.sequence_number).padStart(2, '0')}
                      </span>

                      <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:bg-[#0D2118]">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.alt_text || item.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                            style={{
                              objectPosition: item.object_position || '50% 35%',
                            }}
                          />
                        ) : (
                          <ImageIcon className="h-4 w-4 text-[#7A877E]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-[15px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                          {item.title}
                        </p>
                        <p className="truncate text-[11.5px] text-[#66736A] dark:text-[#8E9B92]">
                          {item.category_title} · /{item.slug}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(item)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition',
                          item.is_featured
                            ? 'border-[#C9A45C]/45 bg-[#C9A45C]/15 text-[#8A6721] dark:text-[#E5C158]'
                            : 'border-black/10 bg-white/70 text-[#55635A] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#98A69C]'
                        )}
                      >
                        <Star
                          className={cn(
                            'h-3 w-3',
                            item.is_featured && 'fill-current'
                          )}
                        />
                        <span>{item.is_featured ? 'Featured' : 'Standard'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateItem.mutate({
                            id: item.id,
                            payload: { is_published: !item.is_published },
                          })
                        }
                        className={cn(
                          'rounded-full border px-3 py-1 text-[11px] font-semibold transition',
                          item.is_published
                            ? 'border-[#146736]/30 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                            : 'border-[#C2242B]/30 bg-[#C2242B]/10 text-[#C2242B]'
                        )}
                      >
                        {item.is_published ? 'Published' : 'Draft'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setViewingItem(item)}
                        aria-label={`View ${item.title} details`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setItemDrawerOpen(true);
                        }}
                        aria-label={`Edit ${item.title}`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        aria-label={`Delete ${item.title}`}
                        className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More / Show Less Footer */}
              {items.length > INITIAL_VISIBLE_COUNT && (
                <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[#C9A45C]/20 px-6 py-4 text-xs font-semibold dark:border-white/[0.08]">
                  {remainingCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) =>
                          Math.min(items.length, prev + PAGE_STEP)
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
      ) : (
        <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
          {catsLoading ? (
            <AdminRowsSkeleton count={4} />
          ) : categories.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#55635A] dark:text-[#98A69C]">
              No gallery categories yet.
            </div>
          ) : (
            <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/55 dark:hover:bg-white/[0.03]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold text-[#7A877E]">
                        {String(cat.sequence_number).padStart(2, '0')}
                      </span>
                      <p className="font-serif text-base font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {cat.title}
                      </p>
                      <span className="rounded-full border border-[#C9A45C]/30 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#55635A] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#98A69C]">
                        {cat.published_items_count} photos
                      </span>
                    </div>
                    {cat.description ? (
                      <p className="mt-1 line-clamp-1 text-xs text-[#66736A] dark:text-[#8E9B92]">
                        {cat.description}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          !cat.is_active &&
                          activeCategoriesCount >= MAX_ACTIVE_GALLERY_CATEGORIES
                        ) {
                          toast.info(
                            `Maximum ${MAX_ACTIVE_GALLERY_CATEGORIES} active category tabs allowed on /ae/gallery. Hide another category first.`
                          );
                          return;
                        }
                        updateCategory.mutate({
                          id: cat.id,
                          payload: { is_active: !cat.is_active },
                        });
                      }}
                      className={cn(
                        'rounded-full border px-3 py-1 text-[11px] font-semibold transition',
                        cat.is_active
                          ? 'border-[#146736]/30 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                          : 'border-[#C2242B]/30 bg-[#C2242B]/10 text-[#C2242B]'
                      )}
                    >
                      {cat.is_active ? 'Active' : 'Hidden'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewingCategory(cat)}
                      aria-label={`View ${cat.title} details`}
                      className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(cat);
                        setCatDrawerOpen(true);
                      }}
                      aria-label={`Edit ${cat.title}`}
                      className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingCategory(cat)}
                      aria-label={`Delete ${cat.title}`}
                      className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Modals */}
      <GalleryItemFormDrawer
        open={itemDrawerOpen}
        item={editingItem}
        categories={categories}
        defaultCategoryId={
          categoryFilter ? Number(categoryFilter) : undefined
        }
        nextSequence={nextItemSequence}
        onClose={() => setItemDrawerOpen(false)}
      />

      <GalleryCategoryFormDrawer
        open={catDrawerOpen}
        category={editingCategory}
        nextSequence={nextCategorySequence}
        onClose={() => setCatDrawerOpen(false)}
      />

      {/* Full Detail Modals */}
      <GalleryItemDetailModal
        item={viewingItem}
        onClose={() => setViewingItem(null)}
        onEdit={(item) => {
          setEditingItem(item);
          setItemDrawerOpen(true);
        }}
      />

      <GalleryCategoryDetailModal
        category={viewingCategory}
        onClose={() => setViewingCategory(null)}
        onEdit={(cat) => {
          setEditingCategory(cat);
          setCatDrawerOpen(true);
        }}
      />

      {/* Swap Hero Featured Photo Modal (Keeps exact 8/8) */}
      {swapCandidate && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Swap Hero Featured Photo"
            >
              <div
                onClick={() =>
                  !swapFeatured.isPending && setSwapCandidate(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <div className="flex items-start justify-between gap-3 border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8E794E] dark:text-[#D4B46A]">
                      Exact 8 Hero Constellation
                    </p>
                    <h3 className="mt-0.5 font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      Replace a Featured Photo with &ldquo;{swapCandidate.title}
                      &rdquo;
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={swapFeatured.isPending}
                    onClick={() => setSwapCandidate(null)}
                    aria-label="Close"
                    className="admin-liquid-btn-glass flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid flex-1 grid-cols-2 gap-2.5 overflow-y-auto p-5 sm:grid-cols-4">
                  {allFeaturedItems.map((featuredItem) => (
                    <button
                      key={featuredItem.id}
                      type="button"
                      disabled={swapFeatured.isPending}
                      onClick={async () => {
                        await swapFeatured.mutateAsync({
                          replaceId: featuredItem.id,
                          withId: swapCandidate.id,
                        });
                        setSwapCandidate(null);
                      }}
                      className="group overflow-hidden rounded-2xl border border-[#C9A45C]/30 bg-white/75 p-1.5 text-left transition hover:border-[#146736] hover:shadow-md dark:border-white/10 dark:bg-white/[0.04]"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F2EFE8] dark:bg-[#0D2118]">
                        {featuredItem.image ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={featuredItem.image}
                            alt={featuredItem.title}
                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                        ) : null}
                      </div>
                      <p className="mt-1.5 line-clamp-1 px-1 text-[11px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {featuredItem.title}
                      </p>
                      <p className="px-1 text-[10px] font-medium text-[#146736] dark:text-[#6EE7A8]">
                        Click to replace
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {/* Delete Photo Modal */}
      {deletingItem && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !deleteItem.isPending && setDeletingItem(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete Photo?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove <strong>{deletingItem.title}</strong> from
                  the gallery?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteItem.isPending}
                    onClick={() => setDeletingItem(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteItem.isPending}
                    onClick={async () => {
                      await deleteItem.mutateAsync(deletingItem.id);
                      setDeletingItem(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteItem.isPending ? (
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
                  Permanently remove <strong>{deletingCategory.title}</strong>{' '}
                  and all photos inside it?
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
