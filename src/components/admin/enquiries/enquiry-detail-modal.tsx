'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  Building2,
  Calendar,
  ExternalLink,
  FileText,
  Globe2,
  Loader2,
  Mail,
  MessageCircle,
  Paperclip,
  Phone,
  Save,
  X,
} from 'lucide-react';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import type {
  AdminContactEnquiry,
  AdminServiceProposal,
  ContactEnquiryStatus,
  EnquiryPriority,
  ProposalStatus,
} from '@/types/enquiry.types';

const CONTACT_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'in_review', label: 'In Review' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
] as const;

const PROPOSAL_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'in_review', label: 'In Review' },
  { value: 'quoted', label: 'Quoted' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
] as const;

const PRIORITY_OPTIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
] as const;

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toWhatsappUrl(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}`;
}

interface EnquiryDetailModalProps {
  mode: 'contact' | 'proposal';
  item: AdminContactEnquiry | AdminServiceProposal | null;
  saving?: boolean;
  onClose: () => void;
  onSave: (payload: {
    status: string;
    priority: EnquiryPriority;
    admin_notes: string;
  }) => Promise<void>;
}

export function EnquiryDetailModal({
  mode,
  item,
  saving = false,
  onClose,
  onSave,
}: EnquiryDetailModalProps) {
  const [status, setStatus] = React.useState<string>('new');
  const [priority, setPriority] = React.useState<EnquiryPriority>('normal');
  const [notes, setNotes] = React.useState<string>('');

  React.useEffect(() => {
    if (item) {
      setStatus(item.status);
      setPriority(item.priority);
      setNotes(item.admin_notes || '');
    }
  }, [item]);

  if (!item || typeof document === 'undefined') return null;

  const isProposal = mode === 'proposal';
  const proposal = isProposal ? (item as AdminServiceProposal) : null;
  const contact = !isProposal ? (item as AdminContactEnquiry) : null;
  const statusOptions = isProposal
    ? PROPOSAL_STATUS_OPTIONS
    : CONTACT_STATUS_OPTIONS;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.reference_code} details`}
    >
      <div
        onClick={() => !saving && onClose()}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.98] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.98]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#C9A45C]/45 bg-[#C9A45C]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#8A6721] dark:text-[#E5C158]">
                {item.reference_code}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#55635A] dark:text-[#98A69C]">
                <Calendar className="h-3 w-3" />
                {new Date(item.created_at).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true,
                })}
              </span>
            </div>
            <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              {item.full_name}
            </h3>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close"
            className="admin-liquid-btn-glass flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:thin]">
          {/* Quick Contact Actions */}
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${item.phone}`}
              className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#141A15] dark:text-[#F5F1E8]"
            >
              <Phone className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
              <span>{item.phone}</span>
            </a>
            <a
              href={`mailto:${item.email}`}
              className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#141A15] dark:text-[#F5F1E8]"
            >
              <Mail className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
              <span>{item.email}</span>
            </a>
            <a
              href={toWhatsappUrl(item.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Metadata Grid */}
          <div
            className={`grid gap-3 ${
              proposal?.emirate || contact?.branch_name
                ? 'sm:grid-cols-2'
                : 'sm:grid-cols-1'
            }`}
          >
            <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/70 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#66736A] dark:text-[#8E9B92]">
                {isProposal ? 'Nationality' : 'Country'}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                <Globe2 className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
                {proposal ? proposal.nationality : contact?.country}
              </p>
            </div>

            {proposal?.emirate ? (
              <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/70 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#66736A] dark:text-[#8E9B92]">
                  Target Emirate
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  <Building2 className="h-3.5 w-3.5 text-[#C9A45C]" />
                  {proposal.emirate}
                </p>
              </div>
            ) : null}

            {contact?.branch_name ? (
              <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/70 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#66736A] dark:text-[#8E9B92]">
                  Target Branch
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#146736] dark:text-[#6EE7A8]">
                  <Building2 className="h-3.5 w-3.5" />
                  {contact.branch_name}
                </p>
              </div>
            ) : null}

            {proposal?.service ? (
              <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/70 p-3.5 sm:col-span-2 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#66736A] dark:text-[#8E9B92]">
                  Requested Service
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#146736] dark:text-[#6EE7A8]">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{proposal.service}</span>
                  {proposal.category ? (
                    <span className="text-xs font-normal text-[#55635A] dark:text-[#98A69C]">
                      ({proposal.category})
                    </span>
                  ) : null}
                </p>
              </div>
            ) : null}
          </div>

          {/* Message */}
          <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#66736A] dark:text-[#8E9B92]">
              {isProposal ? 'Client Requirements' : 'Enquiry Message'}
            </p>
            <p className="mt-1.5 whitespace-pre-wrap text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
              {item.message}
            </p>
          </div>

          {/* Attachments (Proposals) */}
          {proposal && proposal.attachments.length > 0 ? (
            <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#66736A] dark:text-[#8E9B92]">
                <Paperclip className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
                Uploaded Documents ({proposal.attachments.length})
              </p>
              <div className="mt-2.5 space-y-2">
                {proposal.attachments.map((att) => (
                  <a
                    key={att.id}
                    href={att.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#C9A45C]/25 bg-white/90 px-3.5 py-2.5 text-xs transition hover:border-[#146736]/50 dark:border-white/10 dark:bg-[#0D1E15]/80"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        {att.original_name}
                      </p>
                      <p className="text-[11px] text-[#66736A] dark:text-[#8E9B92]">
                        {formatBytes(att.file_size)}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#146736] dark:text-[#6EE7A8]">
                      <span>Open</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          {/* CRM Status & Internal Notes */}
          <div className="rounded-2xl border border-[#146736]/20 bg-[#146736]/[0.04] p-4 space-y-3 dark:border-[#2EB04B]/20 dark:bg-[#146736]/10">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#35423A] dark:text-[#B8C4BC]">
                  Status
                </label>
                <LiquidSelect
                  value={status}
                  options={statusOptions}
                  onChange={(val) =>
                    setStatus(val as ContactEnquiryStatus | ProposalStatus)
                  }
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#35423A] dark:text-[#B8C4BC]">
                  Priority
                </label>
                <LiquidSelect
                  value={priority}
                  options={PRIORITY_OPTIONS}
                  onChange={(val) => setPriority(val as EnquiryPriority)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-[#35423A] dark:text-[#B8C4BC]">
                Internal Staff Notes
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add follow-up notes, quoted fee, or assigned consultant..."
                className="w-full rounded-xl border border-[#C9A45C]/30 bg-white/90 px-3.5 py-2.5 text-xs text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="admin-liquid-btn-glass rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
          >
            Close
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              void onSave({ status, priority, admin_notes: notes })
            }
            className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            <span>Save Update</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
