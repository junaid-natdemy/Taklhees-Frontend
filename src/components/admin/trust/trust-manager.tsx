'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  BadgeCheck,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { TrustDocumentFormModal } from '@/components/admin/trust/trust-document-form-modal';
import {
  createAdminTrustCategory,
  createAdminTrustDocument,
  deleteAdminTrustCategory,
  deleteAdminTrustDocument,
  fetchAdminTrustCategories,
  fetchAdminTrustDocuments,
  fetchAdminTrustVisibility,
  TRUST_LIMITS,
  updateAdminTrustCategory,
  updateAdminTrustDocument,
  updateAdminTrustVisibility,
  type TrustCategoryDto,
  type TrustDocumentDto,
  type TrustDocumentPayload,
} from '@/lib/api/trust';
import { cn } from '@/lib/utils';

type WorkspaceTab = 'certificates' | 'categories';

export function TrustManager() {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = React.useState<WorkspaceTab>('certificates');
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<
    number | 'all'
  >('all');
  const [searchQuery, setSearchQuery] = React.useState('');

  const [docModalOpen, setDocModalOpen] = React.useState(false);
  const [editingDoc, setEditingDoc] = React.useState<TrustDocumentDto | null>(
    null
  );
  const [docSubmitting, setDocSubmitting] = React.useState(false);
  const [deletingDoc, setDeletingDoc] = React.useState<TrustDocumentDto | null>(
    null
  );
  const [deletingDocPending, setDeletingDocPending] = React.useState(false);

  const [newCatLabel, setNewCatLabel] = React.useState('');
  const [catSubmitting, setCatSubmitting] = React.useState(false);
  const [editingCat, setEditingCat] = React.useState<TrustCategoryDto | null>(
    null
  );
  const [editingCatLabel, setEditingCatLabel] = React.useState('');
  const [deletingCat, setDeletingCat] = React.useState<TrustCategoryDto | null>(
    null
  );

  const { data: visibilityData, isLoading: visibilityLoading } = useQuery({
    queryKey: ['admin-trust-visibility'],
    queryFn: fetchAdminTrustVisibility,
  });

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery({
    queryKey: ['admin-trust-categories'],
    queryFn: fetchAdminTrustCategories,
  });

  const {
    data: documents = [],
    isLoading: docsLoading,
    isError: docsError,
  } = useQuery({
    queryKey: ['admin-trust-documents'],
    queryFn: () => fetchAdminTrustDocuments('all'),
  });

  const [togglingVisibility, setTogglingVisibility] = React.useState(false);
  const isSectionVisible = visibilityData?.show_section ?? true;

  const refreshAll = React.useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-trust-categories'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-trust-documents'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-trust-visibility'] }),
    ]);
  }, [queryClient]);

  const handleToggleSectionVisibility = async () => {
    setTogglingVisibility(true);
    try {
      const next = !isSectionVisible;
      await updateAdminTrustVisibility(next);
      queryClient.setQueryData(['admin-trust-visibility'], {
        show_section: next,
      });
      toast.success(
        next
          ? 'Proof Behind Every Promise is now visible on /ae/about.'
          : 'Proof Behind Every Promise is now hidden on /ae/about.'
      );
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update visibility.'
      );
    } finally {
      setTogglingVisibility(false);
    }
  };

  const handleDocSubmit = async (payload: TrustDocumentPayload) => {
    setDocSubmitting(true);
    try {
      if (editingDoc) {
        await updateAdminTrustDocument(editingDoc.id, payload);
        toast.success('Certificate updated.');
      } else {
        await createAdminTrustDocument(payload);
        toast.success('Certificate created.');
      }
      setDocModalOpen(false);
      setEditingDoc(null);
      await refreshAll();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to save certificate.'
      );
    } finally {
      setDocSubmitting(false);
    }
  };

  const handleConfirmDeleteDoc = async () => {
    if (!deletingDoc) return;
    setDeletingDocPending(true);
    try {
      await deleteAdminTrustDocument(deletingDoc.id);
      toast.success('Certificate deleted.');
      setDeletingDoc(null);
      await refreshAll();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete certificate.'
      );
    } finally {
      setDeletingDocPending(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatLabel.trim()) return;
    setCatSubmitting(true);
    try {
      await createAdminTrustCategory({
        label: newCatLabel.trim(),
        display_order: categories.length + 1,
        is_active: true,
      });
      setNewCatLabel('');
      toast.success('Category added.');
      await refreshAll();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to add category.'
      );
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleSaveCategoryLabel = async (cat: TrustCategoryDto) => {
    if (!editingCatLabel.trim()) return;
    setCatSubmitting(true);
    try {
      await updateAdminTrustCategory(cat.id, {
        label: editingCatLabel.trim(),
      });
      setEditingCat(null);
      toast.success('Category updated.');
      await refreshAll();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update category.'
      );
    } finally {
      setCatSubmitting(false);
    }
  };

  const handleToggleCategoryActive = async (cat: TrustCategoryDto) => {
    try {
      await updateAdminTrustCategory(cat.id, { is_active: !cat.is_active });
      toast.success(
        cat.is_active ? `${cat.label} hidden.` : `${cat.label} activated.`
      );
      await refreshAll();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to update category.'
      );
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deletingCat) return;
    setCatSubmitting(true);
    try {
      await deleteAdminTrustCategory(deletingCat.id);
      if (selectedCategoryId === deletingCat.id) {
        setSelectedCategoryId('all');
      }
      setDeletingCat(null);
      toast.success('Category deleted.');
      await refreshAll();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : 'Failed to delete category.'
      );
    } finally {
      setCatSubmitting(false);
    }
  };

  const filteredDocuments = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (selectedCategoryId !== 'all' && doc.category !== selectedCategoryId) {
        return false;
      }
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.issuer.toLowerCase().includes(q) ||
        doc.ref_no.toLowerCase().includes(q) ||
        doc.category_label.toLowerCase().includes(q)
      );
    });
  }, [documents, selectedCategoryId, searchQuery]);

  const activeCategoryCount = categories.filter((c) => c.is_active).length;
  const activeDocsCount = documents.filter((d) => d.is_active).length;
  const imageDocsCount = documents.filter((d) => Boolean(d.image)).length;

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header & KPI Capsule */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              Trust &amp; Certificates
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Manage Proof Behind Every Promise certificates, partnerships, and visibility on /ae/about.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
            <button
              type="button"
              disabled={visibilityLoading || togglingVisibility}
              onClick={handleToggleSectionVisibility}
              className={cn(
                'admin-liquid-btn-glass inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold transition',
                isSectionVisible
                  ? 'text-[#146736] dark:text-[#6EE7A8]'
                  : 'border-[#C2242B]/35 text-[#C2242B] dark:text-[#F87171]'
              )}
            >
              {isSectionVisible ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              <span>{isSectionVisible ? 'Section Visible' : 'Section Hidden'}</span>
            </button>

            <a
              href="/ae/about#trust-recognition"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-liquid-btn-glass inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold text-[#146736] dark:text-[#6EE7A8]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View Live</span>
            </a>

            <button
              type="button"
              onClick={() => {
                setEditingDoc(null);
                setDocModalOpen(true);
              }}
              className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Add Certificate</span>
            </button>
          </div>
        </div>

        {/* Workspace Tabs + KPI Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/20 pt-4 dark:border-white/[0.08]">
          <div className="inline-flex rounded-full border border-[#C9A45C]/30 bg-white/60 p-1 dark:border-white/10 dark:bg-white/[0.04]">
            <button
              type="button"
              onClick={() => setActiveTab('certificates')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition',
                activeTab === 'certificates'
                  ? 'bg-[#146736] text-white shadow-xs dark:bg-[#2EB04B] dark:text-black'
                  : 'text-[#3E4C44] hover:text-[#146736] dark:text-[#B9C5BC] dark:hover:text-[#6EE7A8]'
              )}
            >
              <BadgeCheck className="h-3.5 w-3.5" />
              <span>Certificates ({documents.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition',
                activeTab === 'categories'
                  ? 'bg-[#146736] text-white shadow-xs dark:bg-[#2EB04B] dark:text-black'
                  : 'text-[#3E4C44] hover:text-[#146736] dark:text-[#B9C5BC] dark:hover:text-[#6EE7A8]'
              )}
            >
              <FolderKanban className="h-3.5 w-3.5" />
              <span>
                Categories ({activeCategoryCount}/{TRUST_LIMITS.maxActiveCategories})
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="rounded-full border border-[#146736]/20 bg-[#146736]/10 px-3 py-1 text-[#146736] dark:border-[#2EB04B]/25 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
              Published: {activeDocsCount}
            </span>
            <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/12 px-3 py-1 text-[#7B5D20] dark:text-[#F0D18A]">
              With Image: {imageDocsCount}
            </span>
          </div>
        </div>
      </div>

      {activeTab === 'certificates' ? (
        <>
          {/* Filter & Search Bar */}
          <div className="admin-glass-surface flex flex-col gap-3 rounded-[22px] border border-[#C9A45C]/30 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-[#C9A45C]/20">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                  selectedCategoryId === 'all'
                    ? 'bg-[#146736] text-white shadow-xs dark:bg-[#2EB04B] dark:text-black'
                    : 'bg-black/5 text-[#4A5850] hover:bg-black/10 dark:bg-white/[0.06] dark:text-[#B9C5BC]'
                )}
              >
                All ({documents.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                    selectedCategoryId === cat.id
                      ? 'bg-[#146736] text-white shadow-xs dark:bg-[#2EB04B] dark:text-black'
                      : 'bg-black/5 text-[#4A5850] hover:bg-black/10 dark:bg-white/[0.06] dark:text-[#B9C5BC]',
                    !cat.is_active && 'opacity-55'
                  )}
                >
                  {cat.label} ({cat.active_documents_count})
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7C73]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, issuer, ref..."
                className="w-full rounded-full border border-black/10 bg-white/80 py-2 pl-9 pr-4 text-xs text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.04] dark:text-[#F5F1E8]"
              />
            </div>
          </div>

          {/* Certificates List */}
          {categoriesLoading || docsLoading ? (
            <div className="admin-glass-surface flex min-h-[240px] items-center justify-center rounded-[24px] border border-[#C9A45C]/30">
              <Loader2 className="h-6 w-6 animate-spin text-[#146736] dark:text-[#2EB04B]" />
            </div>
          ) : categoriesError || docsError ? (
            <div className="admin-glass-surface flex min-h-[220px] flex-col items-center justify-center rounded-[24px] border border-[#C2242B]/25 p-8 text-center">
              <p className="text-sm font-semibold text-[#C2242B] dark:text-[#F87171]">
                Unable to load certificates from the server.
              </p>
              <button
                type="button"
                onClick={() => void refreshAll()}
                className="admin-liquid-btn-emerald mt-3 rounded-full px-5 py-2 text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="admin-glass-surface flex min-h-[240px] flex-col items-center justify-center rounded-[24px] border border-dashed border-[#C9A45C]/35 p-8 text-center">
              <Award className="h-10 w-10 text-[#146736]/40 dark:text-[#6EE7A8]/40" />
              <h3 className="mt-3 font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                No certificates found
              </h3>
              <p className="mt-1 max-w-sm text-xs text-[#5D6B62] dark:text-[#96A49B]">
                Add your first verified certificate, partnership charter, or recognition award.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredDocuments.map((doc) => (
                <article
                  key={doc.id}
                  className={cn(
                    'admin-glass-surface flex flex-col gap-4 rounded-[22px] border border-[#C9A45C]/30 p-4 transition hover:border-[#C9A45C]/55 sm:flex-row sm:items-center sm:justify-between dark:border-[#C9A45C]/20',
                    !doc.is_active && 'opacity-70'
                  )}
                >
                  <div className="flex min-w-0 items-start gap-4">
                    {/* Compact 3:4 Portrait Certificate Thumbnail */}
                    <div className="relative aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-xl border border-[#C9A45C]/35 bg-gradient-to-br from-[#F7F2E7] to-[#EAE1CD] dark:border-[#C9A45C]/25 dark:from-[#102218] dark:to-[#09140E]">
                      {doc.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={doc.image}
                          alt={doc.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-1.5 text-center">
                          <BadgeCheck className="h-5 w-5 text-[#146736] dark:text-[#6EE7A8]" />
                          <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider text-[#7B5D20] dark:text-[#E5C478]">
                            Glass Card
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#146736]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
                          {doc.category_label}
                        </span>
                        <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/10 px-2 py-0.5 text-[10px] font-semibold text-[#7B5D20] dark:text-[#F0D18A]">
                          {doc.badge_label}
                        </span>
                        <span className="font-mono text-[10.5px] text-[#5D6B62] dark:text-[#96A49B]">
                          {doc.ref_no}
                        </span>
                        {!doc.is_active ? (
                          <span className="rounded-full bg-[#C2242B]/12 px-2 py-0.5 text-[10px] font-bold text-[#C2242B] dark:text-[#F87171]">
                            Hidden
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-1 truncate font-serif text-base font-semibold text-[#141A15] sm:text-lg dark:text-[#F5F1E8]">
                        {doc.title}
                      </h3>

                      <p className="mt-0.5 truncate text-xs font-medium text-[#3E4C44] dark:text-[#C5D1C8]">
                        {doc.issuer} ·{' '}
                        <span className="text-[#6B7770] dark:text-[#8E9C93]">
                          {doc.issue_date} → {doc.valid_until}
                        </span>
                      </p>
                      <p className="mt-1 line-clamp-1 text-xs text-[#5D6B62] dark:text-[#96A49B]">
                        {doc.description}
                      </p>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDoc(doc);
                        setDocModalOpen(true);
                      }}
                      aria-label={`Edit ${doc.title}`}
                      className="admin-liquid-btn-glass flex h-9 w-9 items-center justify-center rounded-full text-[#35423A] hover:text-[#146736] dark:text-[#B8C4BC] dark:hover:text-[#6EE7A8]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingDoc(doc)}
                      aria-label={`Delete ${doc.title}`}
                      className="admin-liquid-btn-danger flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Integrated Categories Tab */
        <div className="admin-glass-surface space-y-4 rounded-[24px] border border-[#C9A45C]/30 p-5 dark:border-[#C9A45C]/20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                Exhibition Categories
              </h3>
              <p className="text-xs text-[#5D6B62] dark:text-[#96A49B]">
                Max {TRUST_LIMITS.maxActiveCategories} active categories · Max{' '}
                {TRUST_LIMITS.categoryLabel} characters per label to keep tabs responsive.
              </p>
            </div>

            <form onSubmit={handleCreateCategory} className="flex gap-2">
              <input
                type="text"
                maxLength={TRUST_LIMITS.categoryLabel}
                value={newCatLabel}
                onChange={(e) =>
                  setNewCatLabel(
                    e.target.value.slice(0, TRUST_LIMITS.categoryLabel)
                  )
                }
                placeholder="New category label..."
                className="w-56 rounded-full border border-black/12 bg-white/85 px-4 py-2 text-xs text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.04] dark:text-[#F5F1E8]"
              />
              <button
                type="submit"
                disabled={catSubmitting || !newCatLabel.trim()}
                className="admin-liquid-btn-emerald rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Add
              </button>
            </form>
          </div>

          <div className="space-y-2.5">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9A45C]/25 bg-white/75 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]"
              >
                {editingCat?.id === cat.id ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="text"
                      maxLength={TRUST_LIMITS.categoryLabel}
                      value={editingCatLabel}
                      onChange={(e) =>
                        setEditingCatLabel(
                          e.target.value.slice(0, TRUST_LIMITS.categoryLabel)
                        )
                      }
                      className="max-w-xs flex-1 rounded-full border border-[#146736]/40 bg-white px-3.5 py-1.5 text-xs dark:bg-[#0B130F]"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveCategoryLabel(cat)}
                      className="admin-liquid-btn-emerald rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCat(null)}
                      className="admin-liquid-btn-glass rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="font-serif text-base font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {cat.label}
                      </p>
                      <p className="text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
                        {cat.active_documents_count} active certificate(s) ·{' '}
                        <span className="font-mono">{cat.slug}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleCategoryActive(cat)}
                        className={cn(
                          'rounded-full px-3 py-1 text-[11px] font-semibold transition',
                          cat.is_active
                            ? 'bg-[#146736]/12 text-[#146736] dark:bg-[#2EB04B]/18 dark:text-[#6EE7A8]'
                            : 'bg-black/10 text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B]'
                        )}
                      >
                        {cat.is_active ? 'Visible' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCat(cat);
                          setEditingCatLabel(cat.label);
                        }}
                        aria-label={`Edit ${cat.label}`}
                        className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCat(cat)}
                        aria-label={`Delete ${cat.label}`}
                        className="admin-liquid-btn-danger flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#C2242B] hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Certificate Modal */}
      <TrustDocumentFormModal
        open={docModalOpen}
        editingDoc={editingDoc}
        categories={categories}
        defaultCategoryId={
          selectedCategoryId !== 'all' ? selectedCategoryId : undefined
        }
        submitting={docSubmitting}
        onClose={() => {
          setDocModalOpen(false);
          setEditingDoc(null);
        }}
        onSubmit={handleDocSubmit}
      />

      {/* Delete Certificate Confirmation Modal */}
      {deletingDoc && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !deletingDocPending && setDeletingDoc(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete &ldquo;{deletingDoc.title}&rdquo;?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  This permanently removes the certificate from PostgreSQL and
                  from /ae/about.
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deletingDocPending}
                    onClick={() => setDeletingDoc(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deletingDocPending}
                    onClick={handleConfirmDeleteDoc}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deletingDocPending ? (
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

      {/* Delete Category Confirmation Modal */}
      {deletingCat && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[115] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !catSubmitting && setDeletingCat(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete &ldquo;{deletingCat.label}&rdquo; Category?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  This will permanently delete this category and all{' '}
                  {deletingCat.active_documents_count} certificate(s) inside it.
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={catSubmitting}
                    onClick={() => setDeletingCat(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={catSubmitting}
                    onClick={handleConfirmDeleteCategory}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {catSubmitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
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
