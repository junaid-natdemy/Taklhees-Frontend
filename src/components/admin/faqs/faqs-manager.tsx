'use client';

import * as React from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  FolderPlus,
  HelpCircle,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import {
  FAQ_LIMITS,
  createAdminFaqCategory,
  createAdminFaqItem,
  deleteAdminFaqCategory,
  deleteAdminFaqItem,
  fetchAdminFaqCategories,
  fetchAdminFaqItems,
  updateAdminFaqCategory,
  updateAdminFaqItem,
  type FaqCategoryDto,
  type FaqIconKey,
  type FaqItemDto,
} from '@/lib/api/faqs';
import { cn } from '@/lib/utils';

const LOAD_MORE_STEP = 10;

const ICON_OPTIONS: { value: FaqIconKey; label: string }[] = [
  { value: 'general', label: 'General Grid' },
  { value: 'company-setup', label: 'Company Building' },
  { value: 'pro-services', label: 'PRO Shield' },
  { value: 'visas', label: 'Visas Plane' },
  { value: 'documentation', label: 'Documentation File' },
];

const faqItemSchema = z.object({
  category: z.number().int().positive('Please select a category.'),
  question: z
    .string()
    .trim()
    .min(FAQ_LIMITS.questionMin, `Question must be at least ${FAQ_LIMITS.questionMin} characters.`)
    .max(FAQ_LIMITS.questionMax, `Question must be ${FAQ_LIMITS.questionMax} characters or fewer.`),
  answer: z
    .string()
    .trim()
    .min(FAQ_LIMITS.answerMin, `Answer must be at least ${FAQ_LIMITS.answerMin} characters.`)
    .max(FAQ_LIMITS.answerMax, `Answer must be ${FAQ_LIMITS.answerMax} characters or fewer.`),
  display_order: z.number().int().min(0),
  is_active: z.boolean(),
});

type FaqItemFormValues = z.infer<typeof faqItemSchema>;

const faqCategorySchema = z.object({
  label: z
    .string()
    .trim()
    .min(FAQ_LIMITS.categoryLabelMin, `Label must be at least ${FAQ_LIMITS.categoryLabelMin} characters.`)
    .max(FAQ_LIMITS.categoryLabelMax, `Label must be ${FAQ_LIMITS.categoryLabelMax} characters or fewer.`),
  icon_key: z.enum(['general', 'company-setup', 'pro-services', 'visas', 'documentation']),
  display_order: z.number().int().min(0),
  is_active: z.boolean(),
});

type FaqCategoryFormValues = z.infer<typeof faqCategorySchema>;

interface CustomSelectOption<T extends string | number> {
  value: T;
  label: string;
}

function CustomLuxurySelect<T extends string | number>({
  value,
  options,
  onChange,
  placeholder = 'Select option',
}: {
  value: T;
  options: CustomSelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const selected = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border border-[#C9A45C]/35 bg-white/90 px-3.5 text-sm font-medium text-[#17211B] transition-colors hover:border-[#146736]/45 focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#08110C] dark:text-white"
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-[#6A786F] transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-[#C9A45C]/35 bg-[#FCFBF7] p-1.5 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-[#0C1912]">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors',
                  isSelected
                    ? 'bg-[#146736] text-white dark:bg-[#2EB04B] dark:text-[#041A0E]'
                    : 'text-[#2E3A33] hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#D5E0D9] dark:hover:bg-white/[0.08]'
                )}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function FaqsManager() {
  const [categories, setCategories] = React.useState<FaqCategoryDto[]>([]);
  const [items, setItems] = React.useState<FaqItemDto[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState<'faqs' | 'categories'>('faqs');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = React.useState<string>('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [visibleCount, setVisibleCount] = React.useState(LOAD_MORE_STEP);

  // Modal state
  const [editingItem, setEditingItem] = React.useState<FaqItemDto | null>(null);
  const [isItemModalOpen, setIsItemModalOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<FaqCategoryDto | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = React.useState(false);
  const [deletingItem, setDeletingItem] = React.useState<FaqItemDto | null>(null);
  const [deletingCategory, setDeletingCategory] = React.useState<FaqCategoryDto | null>(null);
  const [isMutating, setIsMutating] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [cats, faqItems] = await Promise.all([
        fetchAdminFaqCategories(),
        fetchAdminFaqItems(),
      ]);
      setCategories(cats);
      setItems(faqItems);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load FAQs.');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  // Reset Load More slice when filter/search changes
  React.useEffect(() => {
    setVisibleCount(LOAD_MORE_STEP);
  }, [selectedCategoryFilter, searchQuery]);

  const activeCategoryCount = React.useMemo(
    () => categories.filter((c) => c.is_active).length,
    [categories]
  );

  const publishedItemsCount = React.useMemo(
    () => items.filter((i) => i.is_active).length,
    [items]
  );

  const filteredItems = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategoryFilter !== 'all' && item.category_slug !== selectedCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category_label.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, selectedCategoryFilter]);

  const displayedItems = React.useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const remainingCount = Math.max(0, filteredItems.length - displayedItems.length);

  const itemForm = useForm<FaqItemFormValues>({
    resolver: zodResolver(faqItemSchema),
    defaultValues: {
      category: 0,
      question: '',
      answer: '',
      display_order: 1,
      is_active: true,
    },
  });

  const categoryForm = useForm<FaqCategoryFormValues>({
    resolver: zodResolver(faqCategorySchema),
    defaultValues: {
      label: '',
      icon_key: 'general',
      display_order: 1,
      is_active: true,
    },
  });

  const watchedQuestion = itemForm.watch('question') ?? '';
  const watchedAnswer = itemForm.watch('answer') ?? '';
  const watchedItemCategory = itemForm.watch('category');
  const watchedCatLabel = categoryForm.watch('label') ?? '';
  const watchedCatIcon = categoryForm.watch('icon_key');

  const openCreateItemModal = () => {
    const defaultCat =
      categories.find((c) => c.slug === selectedCategoryFilter) ?? categories[0];
    const nextOrder =
      items.filter((i) => i.category === defaultCat?.id).length + 1;
    setEditingItem(null);
    itemForm.reset({
      category: defaultCat?.id ?? 0,
      question: '',
      answer: '',
      display_order: nextOrder,
      is_active: true,
    });
    setIsItemModalOpen(true);
  };

  const openEditItemModal = (item: FaqItemDto) => {
    setEditingItem(item);
    itemForm.reset({
      category: item.category,
      question: item.question,
      answer: item.answer,
      display_order: item.display_order,
      is_active: item.is_active,
    });
    setIsItemModalOpen(true);
  };

  const openCreateCategoryModal = () => {
    setEditingCategory(null);
    categoryForm.reset({
      label: '',
      icon_key: 'general',
      display_order: categories.length + 1,
      is_active: activeCategoryCount < FAQ_LIMITS.maxActiveCategories,
    });
    setIsCategoryModalOpen(true);
  };

  const openEditCategoryModal = (cat: FaqCategoryDto) => {
    setEditingCategory(cat);
    categoryForm.reset({
      label: cat.label,
      icon_key: cat.icon_key,
      display_order: cat.display_order,
      is_active: cat.is_active,
    });
    setIsCategoryModalOpen(true);
  };

  const handleSaveItem = async (values: FaqItemFormValues) => {
    setIsMutating(true);
    try {
      if (editingItem) {
        await updateAdminFaqItem(editingItem.id, values);
        toast.success('FAQ updated.');
      } else {
        await createAdminFaqItem(values);
        toast.success('FAQ created.');
      }
      setIsItemModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save FAQ.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleSaveCategory = async (values: FaqCategoryFormValues) => {
    setIsMutating(true);
    try {
      if (editingCategory) {
        await updateAdminFaqCategory(editingCategory.id, values);
        toast.success('Category updated.');
      } else {
        await createAdminFaqCategory(values);
        toast.success('Category created.');
      }
      setIsCategoryModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setIsMutating(false);
    }
  };

  const handleToggleItemActive = async (item: FaqItemDto) => {
    setIsMutating(true);
    try {
      await updateAdminFaqItem(item.id, { is_active: !item.is_active });
      toast.success(item.is_active ? 'FAQ hidden from Home page.' : 'FAQ published.');
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update FAQ visibility.');
    } finally {
      setIsMutating(false);
    }
  };

  const confirmDeleteItem = async () => {
    if (!deletingItem) return;
    setIsMutating(true);
    try {
      await deleteAdminFaqItem(deletingItem.id);
      toast.success('FAQ deleted.');
      setDeletingItem(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete FAQ.');
    } finally {
      setIsMutating(false);
    }
  };

  const confirmDeleteCategory = async () => {
    if (!deletingCategory) return;
    setIsMutating(true);
    try {
      await deleteAdminFaqCategory(deletingCategory.id);
      toast.success('Category deleted.');
      if (selectedCategoryFilter === deletingCategory.slug) {
        setSelectedCategoryFilter('all');
      }
      setDeletingCategory(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete category.');
    } finally {
      setIsMutating(false);
    }
  };

  const categoryOptions: CustomSelectOption<number>[] = categories.map((c) => ({
    value: c.id,
    label: c.label,
  }));

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Executive Hero Header Card (Matching TrustManager) */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#146736] dark:text-[#2EB04B]" />
              <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#141A15] dark:text-[#F5F1E8]">
                Frequently Asked Questions
              </h1>
            </div>
            <p className="mt-1 text-xs text-[#55635A] dark:text-[#98A69C] sm:text-sm">
              Curate UAE business setup, PRO, visa, and documentation Q&amp;As published on the Home page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <Link
              href="/ae#faq"
              target="_blank"
              className="admin-liquid-btn-glass inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-semibold text-[#146736] dark:text-[#6EE7A8]"
            >
              <span>View Live</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={openCreateCategoryModal}
              className="admin-liquid-btn-glass inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-semibold text-[#6E5623] dark:text-[#F0D18A]"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>Add Category</span>
            </button>

            <button
              type="button"
              onClick={openCreateItemModal}
              disabled={categories.length === 0}
              className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-semibold disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>Add FAQ</span>
            </button>
          </div>
        </div>

        {/* Workspace Tabs + KPI Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/20 pt-4 dark:border-white/[0.08]">
          <div className="inline-flex rounded-full border border-[#C9A45C]/30 bg-white/60 p-1 dark:border-white/10 dark:bg-white/[0.04]">
            <button
              type="button"
              onClick={() => setActiveTab('faqs')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition',
                activeTab === 'faqs'
                  ? 'bg-[#146736] text-white shadow-xs dark:bg-[#2EB04B] dark:text-black'
                  : 'text-[#3E4C44] hover:text-[#146736] dark:text-[#B9C5BC] dark:hover:text-[#6EE7A8]'
              )}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>FAQs ({items.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition',
                activeTab === 'categories'
                  ? 'bg-[#146736] text-white shadow-xs dark:bg-[#2EB04B] dark:text-black'
                  : 'text-[#3E4C44] hover:text-[#146736] dark:text-[#B9C5BC] dark:hover:text-[#6EE7A8]'
              )}
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>
                Categories ({activeCategoryCount}/{FAQ_LIMITS.maxActiveCategories})
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="rounded-full border border-[#146736]/20 bg-[#146736]/10 px-3 py-1 text-[#146736] dark:border-[#2EB04B]/25 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
              Published: {publishedItemsCount}
            </span>
            <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/12 px-3 py-1 text-[#7B5D20] dark:text-[#F0D18A]">
              Min per Category: {FAQ_LIMITS.minActiveItemsPerCategory}
            </span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="admin-glass-surface flex h-52 items-center justify-center rounded-[26px] border border-[#C9A45C]/30">
          <Loader2 className="h-6 w-6 animate-spin text-[#146736] dark:text-[#2EB04B]" />
        </div>
      ) : activeTab === 'categories' ? (
        /* ================= CATEGORIES MANAGEMENT VIEW ================= */
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const meetsMin = cat.active_items_count >= FAQ_LIMITS.minActiveItemsPerCategory;
            return (
              <div
                key={cat.id}
                className="admin-glass-surface flex flex-col justify-between rounded-[22px] border border-[#C9A45C]/30 p-4 transition hover:border-[#C9A45C]/55 dark:border-[#C9A45C]/20"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {cat.label}
                      </h3>
                      <p className="mt-0.5 font-mono text-[11px] text-[#6A786F] dark:text-[#8FA296]">
                        Order #{cat.display_order}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold',
                        !cat.is_active
                          ? 'bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-400'
                          : meetsMin
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/20 text-amber-800 dark:text-amber-300'
                      )}
                    >
                      {cat.is_active ? (
                        meetsMin ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertTriangle className="h-3 w-3" />
                        )
                      ) : null}
                      {cat.is_active
                        ? `${cat.active_items_count}/${FAQ_LIMITS.minActiveItemsPerCategory}+ Active`
                        : 'Hidden'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#C9A45C]/15 pt-3 dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryFilter(cat.slug);
                      setActiveTab('faqs');
                    }}
                    className="cursor-pointer text-xs font-semibold text-[#146736] hover:underline dark:text-[#6EE7A8]"
                  >
                    View {cat.total_items_count} FAQs
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditCategoryModal(cat)}
                      className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-[#C9A45C]/30 bg-white px-3 text-[11.5px] font-semibold text-[#2E3A33] hover:border-[#146736]/40 dark:border-white/12 dark:bg-white/[0.05] dark:text-white"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCategory(cat)}
                      aria-label={`Delete ${cat.label}`}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-red-200 bg-white text-red-600 hover:bg-red-50 dark:border-red-500/20 dark:bg-white/[0.04] dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ================= FAQS LIST VIEW ================= */
        <div className="space-y-4">
          {/* Category Filter + Search Bar */}
          <div className="admin-glass-surface flex flex-col gap-3 rounded-[22px] border border-[#C9A45C]/30 p-3.5 lg:flex-row lg:items-center lg:justify-between dark:border-[#C9A45C]/20">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter('all')}
                className={cn(
                  'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                  selectedCategoryFilter === 'all'
                    ? 'border-[#146736] bg-[#146736] text-white dark:border-[#2EB04B] dark:bg-[#2EB04B] dark:text-[#041A0E]'
                    : 'border-[#C9A45C]/25 bg-white/80 text-[#2E3A33] hover:border-[#146736]/35 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#D5E0D9]'
                )}
              >
                All ({items.length})
              </button>
              {categories.map((cat) => {
                const isSelected = selectedCategoryFilter === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryFilter(cat.slug)}
                    className={cn(
                      'cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                      isSelected
                        ? 'border-[#146736] bg-[#146736] text-white dark:border-[#2EB04B] dark:bg-[#2EB04B] dark:text-[#041A0E]'
                        : 'border-[#C9A45C]/25 bg-white/80 text-[#2E3A33] hover:border-[#146736]/35 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#D5E0D9]'
                    )}
                  >
                    {cat.label} ({cat.total_items_count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6A786F]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions or answers..."
                className="h-9 w-full rounded-full border border-[#C9A45C]/30 bg-white/90 pl-9 pr-4 text-xs text-[#17211B] placeholder:text-[#7D8A82] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#08110C] dark:text-white dark:focus:border-[#2EB04B]"
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="admin-glass-surface rounded-[22px] border border-dashed border-[#C9A45C]/35 p-10 text-center">
              <p className="text-sm font-medium text-[#3F4D44] dark:text-[#B3C0B7]">
                No FAQs match your current filter.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {displayedItems.map((item, idx) => (
                  <article
                    key={item.id}
                    className={cn(
                      'admin-glass-surface flex flex-col justify-between gap-3 rounded-[22px] border border-[#C9A45C]/30 p-4 transition hover:border-[#C9A45C]/55 sm:flex-row sm:items-center dark:border-[#C9A45C]/20',
                      !item.is_active && 'opacity-70'
                    )}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#7B5D20] dark:text-[#E5C158]">
                          Q.{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="rounded-full bg-[#146736]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
                          {item.category_label}
                        </span>
                        <span className="font-mono text-[10.5px] text-[#7D8A82]">
                          Order #{item.display_order}
                        </span>
                        {!item.is_active && (
                          <span className="rounded-full bg-neutral-200 px-2.5 py-0.5 text-[10.5px] font-semibold text-neutral-600 dark:bg-white/10 dark:text-neutral-300">
                            Hidden
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-[#17211B] dark:text-white">
                        {item.question}
                      </h3>
                      <p className="text-xs leading-relaxed text-[#4F5D54] dark:text-[#B4C2B9]">
                        {item.answer}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => void handleToggleItemActive(item)}
                        disabled={isMutating}
                        title={item.is_active ? 'Hide from Home' : 'Show on Home'}
                        aria-label={item.is_active ? 'Hide FAQ' : 'Publish FAQ'}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white text-[#3F4D44] transition-colors hover:border-[#146736]/40 disabled:opacity-40 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#B3C0B7]"
                      >
                        {item.is_active ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditItemModal(item)}
                        title="Edit FAQ"
                        aria-label="Edit FAQ"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white text-[#3F4D44] transition-colors hover:border-[#146736]/40 hover:text-[#146736] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#B3C0B7]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        title="Delete FAQ"
                        aria-label="Delete FAQ"
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-red-200 bg-white text-red-600 transition-colors hover:bg-red-50 dark:border-red-500/20 dark:bg-white/[0.04] dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Load More Control */}
              {remainingCount > 0 && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_STEP)}
                    className="admin-liquid-btn-glass inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-5 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
                  >
                    <span>
                      Load More ({Math.min(LOAD_MORE_STEP, remainingCount)} of {remainingCount} remaining)
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ================= PORTAL MODALS (COVERING FULL SCREEN INCLUDING TOPBAR & SIDEBAR) ================= */}
      {isItemModalOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !isMutating && setIsItemModalOpen(false)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-lg rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                    {editingItem ? 'Edit FAQ' : 'Add New FAQ'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsItemModalOpen(false)}
                    className="cursor-pointer rounded-full p-1.5 text-[#55635A] hover:bg-black/5 dark:text-[#9AA89F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={itemForm.handleSubmit(handleSaveItem)} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                      Category
                    </label>
                    <CustomLuxurySelect
                      value={watchedItemCategory}
                      options={categoryOptions}
                      onChange={(val) =>
                        itemForm.setValue('category', val, { shouldValidate: true })
                      }
                      placeholder="Select category"
                    />
                    {itemForm.formState.errors.category && (
                      <p className="mt-1 text-xs text-red-600">
                        {itemForm.formState.errors.category.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                        Question
                      </label>
                      <span
                        className={cn(
                          'font-mono text-[11px]',
                          watchedQuestion.length > FAQ_LIMITS.questionMax
                            ? 'text-red-600'
                            : 'text-[#6A786F]'
                        )}
                      >
                        {watchedQuestion.length} / {FAQ_LIMITS.questionMax}
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={FAQ_LIMITS.questionMax}
                      {...itemForm.register('question')}
                      placeholder="Enter a clear, concise question..."
                      className="h-10 w-full rounded-xl border border-[#C9A45C]/35 bg-white/90 px-3.5 text-sm text-[#17211B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#08110C] dark:text-white"
                    />
                    {itemForm.formState.errors.question && (
                      <p className="mt-1 text-xs text-red-600">
                        {itemForm.formState.errors.question.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                        Answer
                      </label>
                      <span
                        className={cn(
                          'font-mono text-[11px]',
                          watchedAnswer.length > FAQ_LIMITS.answerMax
                            ? 'text-red-600'
                            : 'text-[#6A786F]'
                        )}
                      >
                        {watchedAnswer.length} / {FAQ_LIMITS.answerMax}
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      maxLength={FAQ_LIMITS.answerMax}
                      {...itemForm.register('answer')}
                      placeholder="Write an accurate, helpful answer..."
                      className="w-full rounded-xl border border-[#C9A45C]/35 bg-white/90 p-3.5 text-sm text-[#17211B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#08110C] dark:text-white"
                    />
                    {itemForm.formState.errors.answer && (
                      <p className="mt-1 text-xs text-red-600">
                        {itemForm.formState.errors.answer.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                        Display Order
                      </label>
                      <input
                        type="number"
                        min={0}
                        {...itemForm.register('display_order', { valueAsNumber: true })}
                        className="h-10 w-full rounded-xl border border-[#C9A45C]/35 bg-white/90 px-3.5 text-sm text-[#17211B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#08110C] dark:text-white"
                      />
                    </div>
                    <div className="flex items-end pb-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                        <input
                          type="checkbox"
                          {...itemForm.register('is_active')}
                          className="h-4 w-4 rounded accent-[#146736]"
                        />
                        <span>Published on Home</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsItemModalOpen(false)}
                      className="admin-liquid-btn-glass cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isMutating}
                      className="admin-liquid-btn-emerald inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
                    >
                      {isMutating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>{editingItem ? 'Save Changes' : 'Create FAQ'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )
        : null}

      {isCategoryModalOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !isMutating && setIsCategoryModalOpen(false)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-md rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                    {editingCategory ? 'Edit FAQ Category' : 'Add FAQ Category'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(false)}
                    className="cursor-pointer rounded-full p-1.5 text-[#55635A] hover:bg-black/5 dark:text-[#9AA89F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={categoryForm.handleSubmit(handleSaveCategory)} className="space-y-4">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                        Category Label
                      </label>
                      <span className="font-mono text-[11px] text-[#6A786F]">
                        {watchedCatLabel.length} / {FAQ_LIMITS.categoryLabelMax}
                      </span>
                    </div>
                    <input
                      type="text"
                      maxLength={FAQ_LIMITS.categoryLabelMax}
                      {...categoryForm.register('label')}
                      placeholder="e.g. Company Setup"
                      className="h-10 w-full rounded-xl border border-[#C9A45C]/35 bg-white/90 px-3.5 text-sm text-[#17211B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#08110C] dark:text-white"
                    />
                    {categoryForm.formState.errors.label && (
                      <p className="mt-1 text-xs text-red-600">
                        {categoryForm.formState.errors.label.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                        Icon
                      </label>
                      <CustomLuxurySelect
                        value={watchedCatIcon}
                        options={ICON_OPTIONS}
                        onChange={(val) =>
                          categoryForm.setValue('icon_key', val, { shouldValidate: true })
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                        Display Order
                      </label>
                      <input
                        type="number"
                        min={0}
                        {...categoryForm.register('display_order', { valueAsNumber: true })}
                        className="h-10 w-full rounded-xl border border-[#C9A45C]/35 bg-white/90 px-3.5 text-sm text-[#17211B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#08110C] dark:text-white"
                      />
                    </div>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#2E3A33] dark:text-[#D5E0D9]">
                    <input
                      type="checkbox"
                      {...categoryForm.register('is_active')}
                      className="h-4 w-4 rounded accent-[#146736]"
                    />
                    <span>Active on Home Page (max {FAQ_LIMITS.maxActiveCategories} active)</span>
                  </label>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsCategoryModalOpen(false)}
                      className="admin-liquid-btn-glass cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isMutating}
                      className="admin-liquid-btn-emerald inline-flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-50"
                    >
                      {isMutating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      <span>Save Category</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>,
            document.body
          )
        : null}

      {deletingItem && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[115] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !isMutating && setDeletingItem(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete FAQ?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Are you sure you want to permanently remove &ldquo;{deletingItem.question}&rdquo;?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => setDeletingItem(null)}
                    className="admin-liquid-btn-glass cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => void confirmDeleteItem()}
                    className="admin-liquid-btn-danger inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {isMutating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}

      {deletingCategory && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[115] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !isMutating && setDeletingCategory(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete &ldquo;{deletingCategory.label}&rdquo;?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  This permanently removes the category and all {deletingCategory.total_items_count} FAQs inside it.
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => setDeletingCategory(null)}
                    className="admin-liquid-btn-glass cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => void confirmDeleteCategory()}
                    className="admin-liquid-btn-danger inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {isMutating && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Delete Category</span>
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
