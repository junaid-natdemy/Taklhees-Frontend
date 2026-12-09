'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import {
  ArrowLeftRight,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Layers,
  Loader2,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Send,
  Home,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { BlogCategoryFormDrawer } from '@/components/admin/blog/blog-category-form-drawer';
import {
  BlogCategoryDetailModal,
  BlogPostDetailModal,
} from '@/components/admin/blog/blog-detail-modal';
import { BlogPostFormDrawer } from '@/components/admin/blog/blog-post-form-drawer';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import { LiquidDateTimePicker } from '@/components/admin/ui/liquid-datetime-picker';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import {
  useAdminBlogCategories,
  useAdminBlogPosts,
  useBlogMutations,
} from '@/hooks/useBlog';
import {
  formatScheduledCountdown,
  formatScheduledLabel,
  getSchedulePresetLocal,
  isoToLocalDateTimeInput,
  localDateTimeInputToIso,
} from '@/lib/blog-schedule';
import type { AdminBlogCategory, AdminBlogPost } from '@/types/blog.types';
import { cn } from '@/lib/utils';

type WorkspaceTab = 'posts' | 'scheduled' | 'categories';
type VisibilityFilter = 'ALL' | 'PUBLISHED' | 'DRAFT';

const INITIAL_VISIBLE_COUNT = 10;
const PAGE_STEP = 10;
const FEATURED_REQUIRED_COUNT = 3;

export function BlogManager() {
  const [activeTab, setActiveTab] = React.useState<WorkspaceTab>('posts');

  // Posts state
  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('');
  const [visibilityFilter, setVisibilityFilter] =
    React.useState<VisibilityFilter>('ALL');
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE_COUNT);

  const [postDrawerOpen, setPostDrawerOpen] = React.useState(false);
  const [viewingPost, setViewingPost] = React.useState<AdminBlogPost | null>(
    null
  );
  const [editingPost, setEditingPost] = React.useState<AdminBlogPost | null>(
    null
  );
  const [deletingPost, setDeletingPost] = React.useState<AdminBlogPost | null>(
    null
  );
  const [swapCandidate, setSwapCandidate] = React.useState<AdminBlogPost | null>(
    null
  );
  const [homeSwapCandidate, setHomeSwapCandidate] =
    React.useState<AdminBlogPost | null>(null);
  const [reschedulingPost, setReschedulingPost] =
    React.useState<AdminBlogPost | null>(null);
  const [rescheduleLocal, setRescheduleLocal] = React.useState('');

  // Categories state
  const [catDrawerOpen, setCatDrawerOpen] = React.useState(false);
  const [viewingCategory, setViewingCategory] =
    React.useState<AdminBlogCategory | null>(null);
  const [editingCategory, setEditingCategory] =
    React.useState<AdminBlogCategory | null>(null);
  const [deletingCategory, setDeletingCategory] =
    React.useState<AdminBlogCategory | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setVisibleCount(INITIAL_VISIBLE_COUNT);
    }, 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data: categories = [], isLoading: catsLoading } =
    useAdminBlogCategories();

  const {
    data: posts = [],
    isLoading: postsLoading,
    isError: postsError,
    refetch: refetchPosts,
  } = useAdminBlogPosts({
    search: debouncedSearch || undefined,
    category: categoryFilter ? Number(categoryFilter) : undefined,
    is_published:
      visibilityFilter === 'PUBLISHED'
        ? true
        : visibilityFilter === 'DRAFT'
          ? false
          : undefined,
  });

  const { data: allPosts = [] } = useAdminBlogPosts();

  const {
    updatePost,
    deletePost,
    swapFeatured,
    swapHome,
    updateCategory,
    deleteCategory,
  } = useBlogMutations();

  const filteredPosts = React.useMemo(() => {
    if (visibilityFilter === 'DRAFT') {
      return posts.filter((p) => !p.is_published && !p.scheduled_for);
    }
    return posts;
  }, [posts, visibilityFilter]);

  const visiblePosts = filteredPosts.slice(0, visibleCount);
  const remainingCount = Math.max(
    0,
    filteredPosts.length - visiblePosts.length
  );
  const publishedCount = allPosts.filter((p) => p.is_published).length;
  const allFeaturedPosts = React.useMemo(
    () => allPosts.filter((p) => p.is_featured && p.is_published),
    [allPosts]
  );
  const scheduledPosts = React.useMemo(
    () =>
      allPosts
        .filter((p) => !p.is_published && Boolean(p.scheduled_for))
        .sort(
          (a, b) =>
            new Date(a.scheduled_for!).getTime() -
            new Date(b.scheduled_for!).getTime()
        ),
    [allPosts]
  );
  const featuredCount = allFeaturedPosts.length;
  const allHomePosts = React.useMemo(
    () =>
      allPosts.filter(
        (p) =>
          Boolean(p.show_on_home) &&
          p.is_published &&
          (p.show_in_listing ?? true)
      ),
    [allPosts]
  );
  const homeCount = allHomePosts.length;

  const handleToggleHome = (post: AdminBlogPost) => {
    if (post.show_on_home) {
      if (homeCount <= 6) {
        toast.error(
          'Minimum 6 articles must remain visible on the Home Page Journal.'
        );
        return;
      }
      updatePost.mutate({
        id: post.id,
        payload: { show_on_home: false },
      });
      return;
    }

    if (!post.is_published) {
      toast.error('Publish this article first before adding it to Home.');
      return;
    }
    if (post.show_in_listing === false) {
      toast.error(
        'SEO-only (unlisted) articles cannot be shown on the Home Page.'
      );
      return;
    }
    if (homeCount >= 9) {
      setHomeSwapCandidate(post);
      return;
    }
    updatePost.mutate({
      id: post.id,
      payload: { show_on_home: true },
    });
  };

  const handleToggleFeatured = (post: AdminBlogPost) => {
    if (post.is_featured) {
      if (featuredCount <= FEATURED_REQUIRED_COUNT) {
        toast.error(
          `Always ${FEATURED_REQUIRED_COUNT} Featured Insights are required. Click "Standard" on another published article to swap.`
        );
        return;
      }
      updatePost.mutate({
        id: post.id,
        payload: { is_featured: false },
      });
      return;
    }

    if (!post.is_published) {
      toast.error('Publish this article first before featuring it.');
      return;
    }

    if (featuredCount >= FEATURED_REQUIRED_COUNT) {
      setSwapCandidate(post);
      return;
    }

    updatePost.mutate({
      id: post.id,
      payload: { is_featured: true },
    });
  };

  const nextPostSequence =
    posts.length > 0 ? Math.max(...posts.map((p) => p.sequence_number)) + 1 : 1;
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
              Takhlees Journal &amp; Blog
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Publish regulatory guides, structured editorial blocks, and SEO
              articles for /ae/blog.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/ae/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-liquid-btn-glass inline-flex h-10 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold text-[#146736] dark:text-[#6EE7A8]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Live</span>
            </a>

            {activeTab !== 'categories' ? (
              <button
                type="button"
                onClick={() => {
                  setEditingPost(null);
                  setPostDrawerOpen(true);
                }}
                className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold"
              >
                <Plus className="h-4 w-4" />
                <span>New Article</span>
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
              onClick={() => setActiveTab('posts')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                activeTab === 'posts'
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              <Newspaper className="h-3.5 w-3.5" />
              <span>Articles ({filteredPosts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('scheduled')}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all',
                activeTab === 'scheduled'
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              <span>Scheduled ({scheduledPosts.length})</span>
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
            {scheduledPosts.length > 0 ? (
              <span className="rounded-full border border-[#C9A45C]/45 bg-[#C9A45C]/15 px-3 py-1 text-[#8A6721] dark:text-[#E5C158]">
                Scheduled: {scheduledPosts.length}
              </span>
            ) : null}
            <span
              className={cn(
                'rounded-full border px-3 py-1',
                featuredCount === FEATURED_REQUIRED_COUNT
                  ? 'border-[#C9A45C]/40 bg-[#C9A45C]/15 text-[#8A6721] dark:text-[#E5C158]'
                  : 'border-[#C2242B]/40 bg-[#C2242B]/10 text-[#C2242B]'
              )}
            >
              Featured: {featuredCount}/{FEATURED_REQUIRED_COUNT}
            </span>
            <span
              className={cn(
                'rounded-full border px-3 py-1',
                homeCount >= 6 && homeCount <= 9
                  ? 'border-[#146736]/30 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]'
                  : 'border-[#C2242B]/40 bg-[#C2242B]/10 text-[#C2242B]'
              )}
            >
              Home: {homeCount}/9 (min 6)
            </span>
          </div>
        </div>

        {/* Search & Filter Row */}
        {activeTab === 'posts' && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78827B]" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search article title, excerpt, or author..."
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
                    label: c.name,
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
      {activeTab === 'posts' ? (
        <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
          {postsLoading ? (
            <AdminRowsSkeleton count={6} />
          ) : postsError ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <p className="text-sm font-medium text-[#A31C1B] dark:text-[#FCA5A5]">
                Could not load blog articles from Django API.
              </p>
              <button
                type="button"
                onClick={() => refetchPosts()}
                className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#171B18] dark:text-white"
              >
                Retry
              </button>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#55635A] dark:text-[#98A69C]">
              No blog articles match your filters.
            </div>
          ) : (
            <>
              <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
                {visiblePosts.map((post) => (
                  <div
                    key={post.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/55 dark:hover:bg-white/[0.03]"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:bg-[#0D2118]">
                        {post.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={post.image}
                            alt={post.cover_image_alt || post.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Newspaper className="h-4 w-4 text-[#7A877E]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-[15px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                          {post.title}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-[#66736A] dark:text-[#8E9B92]">
                          <span className="font-medium text-[#146736] dark:text-[#6EE7A8]">
                            {post.category_name}
                          </span>
                          <span>·</span>
                          <span>{post.published_at}</span>
                          {!post.show_in_listing ? (
                            <>
                              <span>·</span>
                              <span className="rounded-full border border-[#8A6721]/30 bg-[#C9A45C]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8A6721] dark:text-[#E5C158]">
                                Hidden from Blog
                              </span>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleHome(post)}
                        title={
                          post.show_on_home
                            ? 'Shown on /ae Home Page Journal (min 6, max 9)'
                            : 'Add to /ae Home Page Journal (min 6, max 9)'
                        }
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition',
                          post.show_on_home
                            ? 'border-[#146736]/35 bg-[#146736]/12 text-[#146736] dark:border-[#2EB04B]/35 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]'
                            : 'border-black/10 bg-white/70 text-[#55635A] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#98A69C]'
                        )}
                      >
                        <Home className="h-3 w-3" />
                        <span>{post.show_on_home ? 'On Home' : 'Home Off'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(post)}
                        title={
                          post.is_featured
                            ? 'Featured in the 3-card hero showcase (click Standard on another article to swap)'
                            : 'Swap into one of the 3 Featured Insight slots'
                        }
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition',
                          post.is_featured
                            ? 'border-[#C9A45C]/45 bg-[#C9A45C]/15 text-[#8A6721] dark:text-[#E5C158]'
                            : 'border-black/10 bg-white/70 text-[#55635A] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#98A69C]'
                        )}
                      >
                        <Star
                          className={cn(
                            'h-3 w-3',
                            post.is_featured && 'fill-current'
                          )}
                        />
                        <span>{post.is_featured ? 'Featured' : 'Standard'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!post.is_published && post.scheduled_for) {
                            setReschedulingPost(post);
                            setRescheduleLocal(
                              isoToLocalDateTimeInput(post.scheduled_for) ||
                                getSchedulePresetLocal('tomorrow')
                            );
                            return;
                          }
                          updatePost.mutate({
                            id: post.id,
                            payload: {
                              is_published: !post.is_published,
                              scheduled_for: null,
                            },
                          });
                        }}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition',
                          post.is_published
                            ? 'border-[#146736]/30 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                            : post.scheduled_for
                              ? 'border-[#C9A45C]/45 bg-[#C9A45C]/15 text-[#8A6721] dark:text-[#E5C158]'
                              : 'border-[#C2242B]/30 bg-[#C2242B]/10 text-[#C2242B]'
                        )}
                      >
                        {!post.is_published && post.scheduled_for ? (
                          <>
                            <CalendarClock className="h-3 w-3" />
                            <span>
                              Scheduled · {formatScheduledLabel(post.scheduled_for)}
                            </span>
                          </>
                        ) : (
                          <span>{post.is_published ? 'Published' : 'Draft'}</span>
                        )}
                      </button>

                      <a
                        href={`/ae/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open live article"
                        aria-label={`Open ${post.title}`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#4E5B52] hover:text-[#146736] dark:text-[#B8C4BC]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>

                      <button
                        type="button"
                        onClick={() => setViewingPost(post)}
                        aria-label={`View ${post.title} details`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingPost(post);
                          setPostDrawerOpen(true);
                        }}
                        aria-label={`Edit ${post.title}`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingPost(post)}
                        aria-label={`Delete ${post.title}`}
                        className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {filteredPosts.length > INITIAL_VISIBLE_COUNT && (
                <div className="flex flex-wrap items-center justify-center gap-3 border-t border-[#C9A45C]/20 px-6 py-4 text-xs font-semibold dark:border-white/[0.08]">
                  {remainingCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((prev) =>
                          Math.min(filteredPosts.length, prev + PAGE_STEP)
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
      ) : activeTab === 'scheduled' ? (
        <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
          {scheduledPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9A45C]/35 bg-[#C9A45C]/10 text-[#8A6721] dark:text-[#E5C158]">
                <CalendarClock className="h-6 w-6" />
              </div>
              <div>
                <p className="font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  No Scheduled Articles Yet
                </p>
                <p className="mt-1 text-xs text-[#55635A] dark:text-[#98A69C]">
                  Click &ldquo;New Article&rdquo; and choose{' '}
                  <strong>Schedule</strong> to queue posts automatically.
                </p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
              {scheduledPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-white/55 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-white/[0.03]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    {post.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.image}
                        alt={post.cover_image_alt || post.title}
                        className="h-14 w-20 shrink-0 rounded-xl border border-[#C9A45C]/25 object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl border border-[#C9A45C]/25 bg-[#C9A45C]/10 text-[#8A6721] dark:text-[#E5C158]">
                        <CalendarClock className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-serif text-[15px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {post.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px]">
                        <span className="font-medium text-[#146736] dark:text-[#6EE7A8]">
                          {post.category_name}
                        </span>
                        <span className="text-[#8E9B92]">·</span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 font-semibold text-[#8A6721] dark:text-[#E5C158]">
                          <CalendarClock className="h-3 w-3" />
                          <span>{formatScheduledLabel(post.scheduled_for)}</span>
                        </span>
                        <span className="text-[11px] font-semibold text-[#55635A] dark:text-[#98A69C]">
                          ({formatScheduledCountdown(post.scheduled_for)})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReschedulingPost(post);
                        setRescheduleLocal(
                          isoToLocalDateTimeInput(post.scheduled_for) ||
                            getSchedulePresetLocal('tomorrow')
                        );
                      }}
                      className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]"
                    >
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span>Reschedule</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updatePost.mutate({
                          id: post.id,
                          payload: {
                            is_published: true,
                            scheduled_for: null,
                          },
                        })
                      }
                      className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold"
                    >
                      <Send className="h-3 w-3" />
                      <span>Publish Now</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingPost(post);
                        setPostDrawerOpen(true);
                      }}
                      title="Edit article content & schedule"
                      aria-label={`Edit ${post.title}`}
                      className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updatePost.mutate({
                          id: post.id,
                          payload: {
                            is_published: false,
                            scheduled_for: null,
                          },
                        })
                      }
                      className="admin-liquid-btn-glass rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#55635A] dark:text-[#98A69C]"
                    >
                      Draft
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingPost(post)}
                      aria-label={`Delete ${post.title}`}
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
      ) : (
        <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
          {catsLoading ? (
            <AdminRowsSkeleton count={4} />
          ) : categories.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#55635A] dark:text-[#98A69C]">
              No blog categories yet.
            </div>
          ) : (
            <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/55 dark:hover:bg-white/[0.03]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span className="text-xs font-bold text-[#7A877E]">
                      {String(cat.sequence_number).padStart(2, '0')}
                    </span>
                    <p className="font-serif text-base font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      {cat.name}
                    </p>
                    <span className="rounded-full border border-[#C9A45C]/30 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#55635A] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#98A69C]">
                      {cat.published_posts_count} articles
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateCategory.mutate({
                          id: cat.id,
                          payload: { is_active: !cat.is_active },
                        })
                      }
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
                      aria-label={`View ${cat.name} details`}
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
                      aria-label={`Edit ${cat.name}`}
                      className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] hover:text-[#0F522B] dark:text-[#6EE7A8] dark:hover:text-[#98F5C3]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingCategory(cat)}
                      aria-label={`Delete ${cat.name}`}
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
      <BlogPostFormDrawer
        open={postDrawerOpen}
        post={editingPost}
        categories={categories}
        defaultCategoryId={
          categoryFilter ? Number(categoryFilter) : undefined
        }
        nextSequence={nextPostSequence}
        onClose={() => setPostDrawerOpen(false)}
      />

      <BlogCategoryFormDrawer
        open={catDrawerOpen}
        category={editingCategory}
        nextSequence={nextCategorySequence}
        onClose={() => setCatDrawerOpen(false)}
      />

      {/* Full Detail Modals */}
      <BlogPostDetailModal
        post={viewingPost}
        onClose={() => setViewingPost(null)}
        onEdit={(post) => {
          setEditingPost(post);
          setPostDrawerOpen(true);
        }}
      />

      <BlogCategoryDetailModal
        category={viewingCategory}
        onClose={() => setViewingCategory(null)}
        onEdit={(cat) => {
          setEditingCategory(cat);
          setCatDrawerOpen(true);
        }}
      />

      {/* Delete Article Modal */}
      {deletingPost && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !deletePost.isPending && setDeletingPost(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete Article?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove <strong>{deletingPost.title}</strong> from
                  /ae/blog?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deletePost.isPending}
                    onClick={() => setDeletingPost(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deletePost.isPending}
                    onClick={async () => {
                      await deletePost.mutateAsync(deletingPost.id);
                      setDeletingPost(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deletePost.isPending ? (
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
                  Permanently remove <strong>{deletingCategory.name}</strong>?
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

      {/* Swap Home Page Journal Modal (Max 9/9) */}
      {homeSwapCandidate && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !swapHome.isPending && setHomeSwapCandidate(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[540px] rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.97] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#146736]/35 bg-[#146736]/12 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#146736] dark:text-[#6EE7A8]">
                      <ArrowLeftRight className="h-3 w-3" />
                      <span>Home Page Journal · 9 / 9 Max</span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      Replace a Home Page Article
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                      Maximum 9 articles can appear in The Takhlees Journal on
                      /ae. Pick which article to replace with{' '}
                      <strong className="text-[#141A15] dark:text-[#F5F1E8]">
                        {homeSwapCandidate.title}
                      </strong>
                      :
                    </p>
                  </div>
                </div>
                <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
                  {allHomePosts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={swapHome.isPending}
                      onClick={async () => {
                        await swapHome.mutateAsync({
                          replaceId: item.id,
                          withId: homeSwapCandidate.id,
                        });
                        setHomeSwapCandidate(null);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white/80 px-3.5 py-2.5 text-left transition hover:border-[#146736]/50 hover:bg-[#146736]/5 disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04]"
                    >
                      <span className="truncate text-xs font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {item.title}
                      </span>
                      <span className="shrink-0 rounded-full bg-[#146736]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#146736] dark:text-[#6EE7A8]">
                        Replace
                      </span>
                    </button>
                  ))}
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={swapHome.isPending}
                    onClick={() => setHomeSwapCandidate(null)}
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

      {/* Swap Featured Insight Modal (Always 3/3) */}
      {swapCandidate && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !swapFeatured.isPending && setSwapCandidate(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[540px] rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.97] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8A6721] dark:text-[#E5C158]">
                      <ArrowLeftRight className="h-3 w-3" />
                      <span>Featured Insights · 3 / 3 Active</span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      Replace a Featured Insight
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                      The blog hero always showcases exactly 3 Featured
                      Insights. Pick which current featured article to replace
                      with{' '}
                      <strong className="text-[#141A15] dark:text-[#F5F1E8]">
                        {swapCandidate.title}
                      </strong>
                      :
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={swapFeatured.isPending}
                    onClick={() => setSwapCandidate(null)}
                    aria-label="Close swap modal"
                    className="admin-liquid-btn-glass flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#55635A] dark:text-[#98A69C]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
                  {allFeaturedPosts.map((featured) => (
                    <button
                      key={featured.id}
                      type="button"
                      disabled={swapFeatured.isPending}
                      onClick={async () => {
                        await swapFeatured.mutateAsync({
                          replaceId: featured.id,
                          withId: swapCandidate.id,
                        });
                        setSwapCandidate(null);
                      }}
                      className="flex w-full items-center gap-3 rounded-2xl border border-black/10 bg-white/80 p-2.5 text-left transition hover:border-[#C9A45C]/60 hover:bg-[#C9A45C]/10 disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-[#C9A45C]/45"
                    >
                      {featured.cover_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={featured.cover_image_url}
                          alt={featured.title}
                          className="h-12 w-16 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-xl bg-[#146736]/10 text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
                          <Newspaper className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                            {featured.title}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-[#55635A] dark:text-[#98A69C]">
                          {featured.category_name ?? 'Uncategorized'}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#146736]/30 bg-[#146736]/10 px-3 py-1 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]">
                        {swapFeatured.isPending ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <ArrowLeftRight className="h-3 w-3" />
                        )}
                        <span>Replace</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {/* Quick Reschedule Modal */}
      {reschedulingPost && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[105] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() =>
                  !updatePost.isPending && setReschedulingPost(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[440px] rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.97] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#8A6721] dark:text-[#E5C158]">
                      <CalendarClock className="h-3 w-3" />
                      <span>Reschedule Article</span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      {reschedulingPost.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    disabled={updatePost.isPending}
                    onClick={() => setReschedulingPost(null)}
                    aria-label="Close reschedule modal"
                    className="admin-liquid-btn-glass flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#55635A] dark:text-[#98A69C]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#35423A] dark:text-[#B8C4BC]">
                      New Publish Date &amp; Time
                    </label>
                    <LiquidDateTimePicker
                      value={rescheduleLocal}
                      onChange={setRescheduleLocal}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['tomorrow', 'Tomorrow 9:00 AM'],
                        ['3days', 'In 3 Days 9:00 AM'],
                        ['next_monday', 'Next Monday 9:00 AM'],
                      ] as const
                    ).map(([preset, label]) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setRescheduleLocal(getSchedulePresetLocal(preset))
                        }
                        className="rounded-full border border-[#C9A45C]/35 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#6B4E16] hover:bg-[#C9A45C]/15 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#E5C158]"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={updatePost.isPending}
                    onClick={() => setReschedulingPost(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={updatePost.isPending}
                    onClick={async () => {
                      const iso = localDateTimeInputToIso(rescheduleLocal);
                      if (!iso || new Date(iso).getTime() <= Date.now()) {
                        toast.error('Please pick a future date & time.');
                        return;
                      }
                      await updatePost.mutateAsync({
                        id: reschedulingPost.id,
                        payload: {
                          is_published: false,
                          scheduled_for: iso,
                        },
                      });
                      setReschedulingPost(null);
                    }}
                    className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-xs font-semibold"
                  >
                    {updatePost.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CalendarClock className="h-3.5 w-3.5" />
                    )}
                    <span>Save Schedule</span>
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
