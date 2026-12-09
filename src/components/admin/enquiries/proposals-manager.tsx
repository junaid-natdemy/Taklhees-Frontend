'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Eye,
  FileText,
  Loader2,
  MessageCircle,
  Paperclip,
  Search,
  Trash2,
} from 'lucide-react';
import { EnquiryDetailModal } from '@/components/admin/enquiries/enquiry-detail-modal';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { useAdminProposals, useEnquiryMutations } from '@/hooks/useEnquiries';
import type {
  AdminServiceProposal,
  EnquiryPriority,
  ProposalStatus,
} from '@/types/enquiry.types';
import { cn } from '@/lib/utils';

const STATUS_TABS: Array<{ id: '' | ProposalStatus; label: string }> = [
  { id: '', label: 'All' },
  { id: 'new', label: 'New' },
  { id: 'in_review', label: 'In Review' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'archived', label: 'Archived' },
];

const STATUS_STYLE: Record<ProposalStatus, string> = {
  new: 'border-[#C2242B]/35 bg-[#C2242B]/10 text-[#C2242B]',
  in_review:
    'border-[#C9A45C]/45 bg-[#C9A45C]/15 text-[#8A6721] dark:text-[#E5C158]',
  quoted:
    'border-[#146736]/30 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]',
  resolved:
    'border-[#146736]/40 bg-[#146736]/15 text-[#146736] dark:border-[#2EB04B]/45 dark:text-[#6EE7A8]',
  archived:
    'border-black/15 bg-black/5 text-[#55635A] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#98A69C]',
};

export function ProposalsManager() {
  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'' | ProposalStatus>(
    ''
  );
  const [priorityFilter, setPriorityFilter] = React.useState('');
  const [viewing, setViewing] = React.useState<AdminServiceProposal | null>(
    null
  );
  const [deleting, setDeleting] = React.useState<AdminServiceProposal | null>(
    null
  );

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  const {
    data: proposals = [],
    isLoading,
    isError,
    refetch,
  } = useAdminProposals({
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
    priority: priorityFilter || undefined,
  });

  const { data: allProposals = [] } = useAdminProposals();
  const { updateProposal, deleteProposal } = useEnquiryMutations();

  const newCount = allProposals.filter((p) => p.status === 'new').length;
  const quotedCount = allProposals.filter((p) => p.status === 'quoted').length;
  const resolvedCount = allProposals.filter(
    (p) => p.status === 'resolved'
  ).length;

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              Service Proposals
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Service consultation &amp; quote requests with client documents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
            <span className="rounded-full border border-black/10 bg-white/75 px-3 py-1 text-[#141A15] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F5F1E8]">
              Total: {allProposals.length}
            </span>
            <span className="rounded-full border border-[#C2242B]/35 bg-[#C2242B]/10 px-3 py-1 text-[#C2242B]">
              New: {newCount}
            </span>
            <span className="rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-3 py-1 text-[#8A6721] dark:text-[#E5C158]">
              Quoted: {quotedCount}
            </span>
            <span className="rounded-full border border-[#146736]/30 bg-[#146736]/10 px-3 py-1 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]">
              Resolved: {resolvedCount}
            </span>
          </div>
        </div>

        {/* Status Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#C9A45C]/25 bg-white/65 p-1 dark:border-white/10 dark:bg-white/[0.04]">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id || 'all'}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                  statusFilter === tab.id
                    ? 'admin-liquid-btn-emerald'
                    : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-44">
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

        {/* Search */}
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78827B]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search reference code, client name, service, emirate, or nationality..."
            className="h-10 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736]/60 focus:outline-none dark:border-white/15 dark:bg-[#0D1E15]/80 dark:text-[#F4F1EA]"
          />
        </div>
      </div>

      {/* Proposals List */}
      <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        {isLoading ? (
          <AdminRowsSkeleton count={6} />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <p className="text-sm font-semibold text-[#C2242B]">
              Could not load service proposals.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="admin-liquid-btn-emerald rounded-full px-4 py-1.5 text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : proposals.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <FileText className="h-8 w-8 text-[#78827B]" />
            <p className="font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              No Service Proposals Yet
            </p>
            <p className="text-xs text-[#55635A] dark:text-[#98A69C]">
              Proposal requests from UAE service pages will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
            {proposals.map((item) => (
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
                    {item.attachments.length > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#146736]/25 bg-[#146736]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#146736] dark:text-[#6EE7A8]">
                        <Paperclip className="h-3 w-3" />
                        <span>{item.attachments.length}</span>
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs font-medium text-[#146736] dark:text-[#6EE7A8]">
                    {item.service || 'General Service Proposal'}
                    {item.emirate ? ` · ${item.emirate}` : ''}
                    {item.nationality ? ` · ${item.nationality}` : ''}
                  </p>
                  <p className="line-clamp-1 text-xs text-[#55635A] dark:text-[#98A69C]">
                    {item.email} · {item.phone} — {item.message}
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
                    aria-label={`Inspect ${item.reference_code}`}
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
        mode="proposal"
        item={viewing}
        saving={updateProposal.isPending}
        onClose={() => setViewing(null)}
        onSave={async (payload) => {
          if (!viewing) return;
          await updateProposal.mutateAsync({
            id: viewing.id,
            payload: {
              status: payload.status as ProposalStatus,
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
                onClick={() => !deleteProposal.isPending && setDeleting(null)}
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Delete Service Proposal?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove{' '}
                  <strong>{deleting.reference_code}</strong> (
                  {deleting.full_name}) and its uploaded documents?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteProposal.isPending}
                    onClick={() => setDeleting(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteProposal.isPending}
                    onClick={async () => {
                      await deleteProposal.mutateAsync(deleting.id);
                      setDeleting(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteProposal.isPending ? (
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
