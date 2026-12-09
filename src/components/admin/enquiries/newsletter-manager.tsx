'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Download,
  Loader2,
  MailCheck,
  Search,
  Trash2,
} from 'lucide-react';
import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';
import {
  useAdminNewsletter,
  useEnquiryMutations,
} from '@/hooks/useEnquiries';
import type {
  AdminNewsletterSubscriber,
  NewsletterStatus,
} from '@/types/enquiry.types';
import { cn } from '@/lib/utils';

const STATUS_TABS: Array<{ id: '' | NewsletterStatus; label: string }> = [
  { id: '', label: 'All' },
  { id: 'subscribed', label: 'Subscribed' },
  { id: 'unsubscribed', label: 'Unsubscribed' },
];

export function NewsletterManager() {
  const [searchInput, setSearchInput] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'' | NewsletterStatus>(
    ''
  );
  const [deleting, setDeleting] =
    React.useState<AdminNewsletterSubscriber | null>(null);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 250);
    return () => clearTimeout(t);
  }, [searchInput]);

  const {
    data: subscribers = [],
    isLoading,
    isError,
    refetch,
  } = useAdminNewsletter({
    search: debouncedSearch || undefined,
    status: statusFilter || undefined,
  });

  const { data: allSubscribers = [] } = useAdminNewsletter();
  const { updateSubscriber, deleteSubscriber } = useEnquiryMutations();

  const activeCount = allSubscribers.filter(
    (s) => s.status === 'subscribed'
  ).length;
  const unsubCount = allSubscribers.filter(
    (s) => s.status === 'unsubscribed'
  ).length;

  const handleExportCsv = () => {
    const rows = [
      ['Email', 'Status', 'Source', 'Subscribed At'],
      ...subscribers.map((s) => [
        s.email,
        s.status,
        s.source,
        new Date(s.subscribed_at).toISOString(),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `takhlees-briefing-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      {/* Header */}
      <div className="admin-glass-surface rounded-[26px] border border-[#C9A45C]/35 p-5 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.18)] sm:p-6 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[28px] dark:text-[#F5F1E8]">
              Briefing Subscribers
            </h2>
            <p className="mt-1 text-[13px] text-[#55635A] dark:text-[#98A69C]">
              Business emails subscribed to The Takhlees Business Briefing.
            </p>
          </div>

          <button
            type="button"
            disabled={subscribers.length === 0}
            onClick={handleExportCsv}
            className="admin-liquid-btn-emerald inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[13px] font-semibold disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Status Tabs & KPIs */}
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

          <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold">
            <span className="rounded-full border border-[#146736]/25 bg-[#146736]/10 px-3 py-1 text-[#146736] dark:border-[#2EB04B]/30 dark:text-[#6EE7A8]">
              Active: {activeCount}
            </span>
            <span className="rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-3 py-1 text-[#C2242B]">
              Unsubscribed: {unsubCount}
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78827B]" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search subscriber email..."
            className="h-10 w-full rounded-full border border-[#C9A45C]/30 bg-white/80 pl-10 pr-4 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736]/60 focus:outline-none dark:border-white/15 dark:bg-[#0D1E15]/80 dark:text-[#F4F1EA]"
          />
        </div>
      </div>

      {/* Subscribers List */}
      <div className="admin-glass-surface overflow-hidden rounded-[26px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.16)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
        {isLoading ? (
          <AdminRowsSkeleton count={6} />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <p className="text-sm font-semibold text-[#C2242B]">
              Could not load subscribers.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="admin-liquid-btn-emerald rounded-full px-4 py-1.5 text-xs font-semibold"
            >
              Retry
            </button>
          </div>
        ) : subscribers.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
            <MailCheck className="h-8 w-8 text-[#78827B]" />
            <p className="font-serif text-lg font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              No Briefing Subscribers Yet
            </p>
            <p className="text-xs text-[#55635A] dark:text-[#98A69C]">
              Emails submitted in &ldquo;Subscribe to Our Business Briefing&rdquo; will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]">
            {subscribers.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-white/55 dark:hover:bg-white/[0.03]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[14px] text-[#141A15] dark:text-[#F5F1E8]">
                    {sub.email}
                  </p>
                  <p className="text-[11.5px] text-[#66736A] dark:text-[#8E9B92]">
                    Subscribed{' '}
                    {new Date(sub.subscribed_at).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateSubscriber.mutate({
                        id: sub.id,
                        status:
                          sub.status === 'subscribed'
                            ? 'unsubscribed'
                            : 'subscribed',
                      })
                    }
                    className={cn(
                      'rounded-full border px-3 py-1 text-[11px] font-semibold transition',
                      sub.status === 'subscribed'
                        ? 'border-[#146736]/30 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                        : 'border-[#C2242B]/30 bg-[#C2242B]/10 text-[#C2242B]'
                    )}
                  >
                    {sub.status === 'subscribed'
                      ? 'Subscribed'
                      : 'Unsubscribed'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleting(sub)}
                    aria-label={`Delete ${sub.email}`}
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

      {/* Delete Modal */}
      {deleting && typeof document !== 'undefined'
        ? createPortal(
            <div
              className="fixed inset-0 z-[105] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
            >
              <div
                onClick={() =>
                  !deleteSubscriber.isPending && setDeleting(null)
                }
                className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
              />
              <div className="relative z-10 w-full max-w-[400px] rounded-[26px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.96] p-6 shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.96]">
                <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  Remove Subscriber?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
                  Permanently remove <strong>{deleting.email}</strong> from
                  Briefing Subscribers?
                </p>
                <div className="mt-5 flex justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={deleteSubscriber.isPending}
                    onClick={() => setDeleting(null)}
                    className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleteSubscriber.isPending}
                    onClick={async () => {
                      await deleteSubscriber.mutateAsync(deleting.id);
                      setDeleting(null);
                    }}
                    className="admin-liquid-btn-danger inline-flex items-center gap-1.5 rounded-full bg-[#C2242B] px-5 py-1.5 text-xs font-semibold text-white hover:bg-[#A31C1B] disabled:opacity-60"
                  >
                    {deleteSubscriber.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    <span>Remove</span>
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
