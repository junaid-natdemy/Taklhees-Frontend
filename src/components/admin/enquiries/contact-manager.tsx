'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Building2,
  Eye,
  Loader2,
  Mail,
  MessageCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { EnquiryDetailModal } from '@/components/admin/enquiries/enquiry-detail-modal';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { useAdminContacts, useEnquiryMutations } from '@/hooks/useEnquiries';
import type {
  AdminContactEnquiry,
  ContactEnquiryStatus,
  EnquiryPriority,
} from '@/types/enquiry.types';
import { cn } from '@/lib/utils';

const STATUS_TABS: Array<{ id: '' | ContactEnquiryStatus; label: string }> = [
  { id: '', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'in_review', label: 'In Review' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'archived', label: 'Archived' },
];

const STATUS_STYLE: Record<ContactEnquiryStatus, string> = {
  new: 'border-[#C2242B]/35 bg-[#C2242B]/10 text-[#C2242B]',
  in_review:
    'border-[#C9A45C]/45 bg-[#C9A45C]/15 text-[#8A6721] dark:text-[#E5C158]',
  contacted:
    'border-[#146736]/30 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]',
  resolved:
    'border-[#146736]/40 bg-[#146736]/15 text-[#146736] dark:border-[#2EB04B]/45 dark:text-[#6EE7A8]',
  archived:
    'border-black/15 bg-black/5 text-[#55635A] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#98A69C]',
};

export function ContactManager() {
  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<
    '' | ContactEnquiryStatus
  >('');
  const [priorityFilter, setPriorityFilter] = React.useState('');
  const [branchFilter, setBranchFilter] = React.useState('');
  const [sourceTab, setSourceTab] = React.useState<'all' | 'general' | 'branch'>(
    'all'
  );
  const [viewing, setViewing] = React.useState<AdminContactEnquiry | null>(
    null
  );
  const [deleting, setDeleting] = React.useState<AdminContactEnquiry | null>(
    null
  );

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  const {
    data: contacts = [],
    isLoading,
    isError,
    refetch,
  } = useAdminContacts({
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
    branch_slug:
      sourceTab === 'branch' && branchFilter ? branchFilter : undefined,
  });

  const { data: allContacts = [] } = useAdminContacts();
  const { updateContact, deleteContact } = useEnquiryMutations();

  const generalCount = React.useMemo(
    () => allContacts.filter((c) => !c.branch_slug).length,
    [allContacts]
  );
  const branchCount = React.useMemo(
    () => allContacts.filter((c) => Boolean(c.branch_slug)).length,
    [allContacts]
  );

  const branchOptions = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const c of allContacts) {
      if (c.branch_slug && c.branch_name) {
        map.set(c.branch_slug, c.branch_name);
      }
    }
    return [
      { value: '', label: 'All Branches' },
      ...Array.from(map.entries()).map(([slug, name]) => ({
        value: slug,
        label: name,
      })),
    ];
  }, [allContacts]);

  const visibleContacts = React.useMemo(() => {
    if (sourceTab === 'general') {
      return contacts.filter((c) => !c.branch_slug);
    }
    if (sourceTab === 'branch') {
      return contacts.filter((c) => Boolean(c.branch_slug));
    }
    return contacts;
  }, [contacts, sourceTab]);

  const newCount = allContacts.filter((c) => c.status === 'new').length;
  const contactedCount = allContacts.filter(
    (c) => c.status === 'contacted'
  ).length;
  const resolvedCount = allContacts.filter(
    (c) => c.status === 'resolved'
  ).length;

  return (
    <section className="mx-auto max-w-6xl space-y-4">
      {/* Compact Header */}
      <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/35 p-4 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:px-5 sm:py-4 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-2xl dark:text-[#F5F1E8]">
              Contact Enquiries
            </h2>
            <p className="text-[12.5px] text-[#55635A] dark:text-[#98A69C]">
              Direct leads from the UAE Contact &amp; Branch pages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className="rounded-full border border-black/10 bg-white/75 px-2.5 py-0.5 text-[#141A15] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F5F1E8]">
              Total: {allContacts.length}
            </span>
            <span className="rounded-full border border-[#C2242B]/35 bg-[#C2242B]/10 px-2.5 py-0.5 text-[#C2242B]">
              New: {newCount}
            </span>
            <span className="rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[#8A6721] dark:text-[#E5C158]">
              Contacted: {contactedCount}
            </span>
            <span className="rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]">
              Resolved: {resolvedCount}
            </span>
          </div>
        </div>

        {/* Source Tabs + Status Pills on one row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#C9A45C]/20 pt-3 dark:border-white/[0.08]">
          <div className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/30 bg-white/75 p-1 dark:border-white/10 dark:bg-white/[0.04]">
            <button
              type="button"
              onClick={() => {
                setSourceTab('all');
                setBranchFilter('');
              }}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all',
                sourceTab === 'all'
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              <span>All ({allContacts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceTab('general');
                setBranchFilter('');
              }}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all',
                sourceTab === 'general'
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              <Mail className="h-3.5 w-3.5" />
              <span>General ({generalCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setSourceTab('branch')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all',
                sourceTab === 'branch'
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>Branch ({branchCount})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-full border border-[#C9A45C]/25 bg-white/65 p-1 dark:border-white/10 dark:bg-white/[0.04]">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id || 'all'}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all',
                  statusFilter === tab.id
                    ? 'admin-liquid-btn-emerald'
                    : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Dropdowns on one compact row */}
        <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78827B]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search reference code, name, email, phone, or country..."
              className="h-9 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 pl-10 pr-4 text-[12.5px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736]/60 focus:outline-none dark:border-white/15 dark:bg-[#0D1E15]/80 dark:text-[#F4F1EA]"
            />
          </div>

          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            {sourceTab === 'branch' ? (
              <div className="w-full sm:w-44">
                <LiquidSelect
                  value={branchFilter}
                  placeholder="All Branches"
                  options={branchOptions}
                  onChange={setBranchFilter}
                />
              </div>
            ) : null}
            <div className="w-full sm:w-36">
              <LiquidSelect
                value={priorityFilter}
                placeholder="All Priorities"
                options={[
                  { value: '', label: 'All Priorities' },
                  { value: 'urgent', label: 'Urgent' },
                  { value: 'high', label: 'High' },
                  { value: 'normal', label: 'Normal' },
                ]}
                onChange={setPriorityFilter}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table / List */}
      <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        {isLoading ? (
          <AdminRowsSkeleton count={6} />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <p className="text-sm font-semibold text-[#C2242B]">
              Could not load contact enquiries.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="admin-liquid-btn-emerald rounded-full px-4 py-1.5 text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : visibleContacts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <Mail className="h-8 w-8 text-[#78827B]" />
            <p className="font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              No Contact Enquiries Yet
            </p>
            <p className="text-xs text-[#55635A] dark:text-[#98A69C]">
              Submissions from the website Contact &amp; Branch forms will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
            {visibleContacts.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-white/55 lg:flex-row lg:items-center lg:justify-between dark:hover:bg-white/[0.03]"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#8A6721] dark:text-[#E5C158]">
                      {item.reference_code}
                    </span>
                    <p className="font-serif text-[15.5px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      {item.full_name}
                    </p>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold capitalize',
                        STATUS_STYLE[item.status]
                      )}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                    {item.branch_name ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]">
                        <Building2 className="h-3 w-3" />
                        <span>{item.branch_name}</span>
                      </span>
                    ) : null}
                    {item.priority !== 'normal' ? (
                      <span className="rounded-full border border-[#C2242B]/35 bg-[#C2242B]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#C2242B]">
                        {item.priority}
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs text-[#55635A] dark:text-[#98A69C]">
                    {item.email} · {item.phone} · {item.country}
                  </p>
                  <p className="line-clamp-1 text-xs text-[#35423A] dark:text-[#D5DFD8]">
                    {item.message}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href={`https://wa.me/${item.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Reply on WhatsApp"
                    className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#146736] dark:text-[#6EE7A8]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setViewing(item)}
                    aria-label={`View ${item.reference_code}`}
                    className="admin-liquid-btn-glass inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#141A15] dark:text-[#F5F1E8]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
                    <span>Inspect</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleting(item)}
                    aria-label={`Delete ${item.reference_code}`}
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

      {/* Detail Modal */}
      <EnquiryDetailModal
        mode="contact"
        item={viewing}
        saving={updateContact.isPending}
        onClose={() => setViewing(null)}
        onSave={async (payload) => {
          if (!viewing) return;
          await updateContact.mutateAsync({
            id: viewing.id,
            payload: {
              status: payload.status as ContactEnquiryStatus,
              priority: payload.priority as EnquiryPriority,
              admin_notes: payload.admin_notes,
            },
          });
          setViewing(null);
        }}
      />

      {/* Delete Modal */}
      {deleting && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[105] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() => !deleteContact.isPending && setDeleting(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete Contact Enquiry?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove{' '}
                  <strong>{deleting.reference_code}</strong> (
                  {deleting.full_name})?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteContact.isPending}
                    onClick={() => setDeleting(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteContact.isPending}
                    onClick={async () => {
                      await deleteContact.mutateAsync(deleting.id);
                      setDeleting(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteContact.isPending ? (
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
