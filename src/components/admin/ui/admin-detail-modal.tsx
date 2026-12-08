'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { ExternalLink, Pencil, X } from 'lucide-react';

interface AdminDetailModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  badges?: React.ReactNode;
  liveHref?: string;
  liveLabel?: string;
  onEdit?: () => void;
  editLabel?: string;
  children: React.ReactNode;
}

export function AdminDetailModal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  badges,
  liveHref,
  liveLabel = 'View Live',
  onEdit,
  editLabel = 'Edit',
  children,
}: AdminDetailModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
      />

      <div className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#C9A45C]/20 px-6 py-5 dark:border-white/[0.08]">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C9A45C]/30 bg-[#146736]/10 text-[#146736] dark:border-[#C9A45C]/25 dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
              {icon}
            </div>
            <div className="min-w-0">
              {subtitle ? (
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#8E794E] dark:text-[#D4B46A]">
                  {subtitle}
                </p>
              ) : null}
              <h3 className="mt-0.5 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                {title}
              </h3>
              {badges ? (
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {badges}
                </div>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="admin-liquid-btn-glass flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 [scrollbar-width:thin]">
          {children}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div>
            {liveHref ? (
              <a
                href={liveHref}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{liveLabel}</span>
              </a>
            ) : null}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="admin-liquid-btn-glass rounded-full px-4 py-1.5 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
            >
              Close
            </button>
            {onEdit ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit();
                }}
                className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>{editLabel}</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export function DetailField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value?: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 px-3.5 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
        {label}
      </p>
      <div
        className={
          mono
            ? 'mt-1 break-all font-mono text-[12px] text-[#141A15] dark:text-[#F5F1E8]'
            : 'mt-1 text-[13px] font-medium text-[#141A15] dark:text-[#F5F1E8]'
        }
      >
        {value || <span className="text-[#8E9B92]">—</span>}
      </div>
    </div>
  );
}
