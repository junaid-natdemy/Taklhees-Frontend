'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  X,
} from 'lucide-react';
import { useCareerMutations } from '@/hooks/useCareers';
import {
  APPLICATION_STATUS_OPTIONS,
  type AdminJobApplication,
  type ApplicationStatus,
} from '@/types/career.types';
import { cn } from '@/lib/utils';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'CV File';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getCvUrl(cvFile: string): string {
  if (!cvFile) return '#';
  if (/^https?:\/\//i.test(cvFile)) return cvFile;
  const backendOrigin = (
    process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'
  ).replace(/\/api\/v1\/?$/, '');
  return `${backendOrigin}${cvFile.startsWith('/') ? '' : '/'}${cvFile}`;
}

function isPdfFile(fileName: string, fileUrl: string): boolean {
  const target = (fileName || fileUrl).toLowerCase();
  return target.endsWith('.pdf');
}

interface ApplicationDetailDrawerProps {
  application: AdminJobApplication | null;
  onClose: () => void;
}

export function ApplicationDetailDrawer({
  application,
  onClose,
}: ApplicationDetailDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const { updateApplicationStatus } = useCareerMutations();
  const [mounted, setMounted] = React.useState(false);
  const headingId = React.useId();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!application) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [application, onClose]);

  if (!mounted) return null;

  const cvHref = application ? getCvUrl(application.cv_file) : '#';
  const showPdfPreview =
    Boolean(application?.cv_file) &&
    isPdfFile(application?.cv_original_name ?? '', application?.cv_file ?? '');

  const handleStatusChange = (status: ApplicationStatus) => {
    if (!application || status === application.status) return;
    updateApplicationStatus.mutate({ id: application.id, status });
  };

  return createPortal(
    <AnimatePresence>
      {application ? (
        <m.div
          key="application-drawer-root"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
          className="fixed inset-0 z-50 flex justify-end"
        >
          <m.div
            initial={{ opacity: 0.65 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
          />

          <m.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            initial={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.46,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[#C9A45C]/30 bg-[#FAF8F4] shadow-2xl dark:border-white/10 dark:bg-[#0D1310]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#C9A45C]/25 px-5 py-4 dark:border-white/10 sm:px-6">
              <div className="min-w-0">
                <span className="inline-flex rounded-full border border-[#146736]/20 bg-[#146736]/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
                  {application.reference_code}
                </span>
                <h3
                  id={headingId}
                  className="mt-1.5 truncate font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]"
                >
                  {application.full_name}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#55635A] dark:text-[#98A69C]">
                  <Briefcase
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {application.job_title_snapshot}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close application drawer"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#D5DDD7]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Status Pipeline */}
              <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/85 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#55635A] dark:text-[#98A69C]">
                  Application Status
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {APPLICATION_STATUS_OPTIONS.map((opt) => {
                    const active = application.status === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={updateApplicationStatus.isPending}
                        onClick={() => handleStatusChange(opt.value)}
                        className={cn(
                          'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-[12.5px] font-semibold transition',
                          active
                            ? 'border-[#146736] bg-[#146736] text-white shadow-sm dark:border-[#2EB04B] dark:bg-[#198245]'
                            : 'border-[#C9A45C]/30 bg-white text-[#2F3B33] hover:border-[#146736]/55 hover:bg-[#146736]/[0.04] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#D4DBD5]'
                        )}
                      >
                        {active ? (
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Candidate Info Grid */}
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#C9A45C]/25 bg-white/85 p-4 sm:grid-cols-2 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-start gap-2.5">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#6B786F]">
                      Email
                    </p>
                    <a
                      href={`mailto:${application.email}`}
                      className="block truncate text-[13px] font-semibold text-[#141A15] hover:text-[#146736] dark:text-[#F4F1EA]"
                    >
                      {application.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#6B786F]">
                      Phone
                    </p>
                    <a
                      href={`tel:${application.phone.replace(/\s+/g, '')}`}
                      className="block truncate text-[13px] font-semibold text-[#141A15] hover:text-[#146736] dark:text-[#F4F1EA]"
                    >
                      {application.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#6B786F]">
                      Current Location
                    </p>
                    <p className="text-[13px] font-semibold text-[#141A15] dark:text-[#F4F1EA]">
                      {application.current_location || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#6B786F]">
                      Experience / Notice
                    </p>
                    <p className="text-[13px] font-semibold text-[#141A15] dark:text-[#F4F1EA]">
                      {[
                        application.years_of_experience,
                        application.notice_period,
                      ]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 sm:col-span-2">
                  <Calendar
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[11px] font-medium text-[#6B786F]">
                      Submitted On
                    </p>
                    <p className="text-[13px] font-semibold text-[#141A15] dark:text-[#F4F1EA]">
                      {new Date(application.created_at).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cover Letter */}
              {application.cover_letter ? (
                <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/85 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#55635A] dark:text-[#98A69C]">
                    Cover Note
                  </p>
                  <p className="whitespace-pre-line text-[13px] leading-relaxed text-[#2C3530] dark:text-[#D4DBD5]">
                    {application.cover_letter}
                  </p>
                </div>
              ) : null}

              {/* CV Bar & Inline Document Preview */}
              <div className="space-y-3 rounded-2xl border border-[#146736]/20 bg-[#146736]/[0.04] p-4 dark:border-[#2EB04B]/25 dark:bg-[#2EB04B]/[0.06]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#146736] text-white">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[#141A15] dark:text-[#F4F1EA]">
                        {application.cv_original_name || 'Candidate CV'}
                      </p>
                      <p className="text-[11.5px] text-[#55635A] dark:text-[#98A69C]">
                        {formatBytes(application.cv_size_bytes)}
                      </p>
                    </div>
                  </div>

                  {application.cv_file ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={cvHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open CV in new tab"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#146736]/25 bg-white text-[#146736] transition hover:bg-[#146736]/10 dark:border-white/15 dark:bg-white/[0.06] dark:text-[#6EE7A8]"
                      >
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <a
                        href={cvHref}
                        download={application.cv_original_name || true}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#146736] px-5 text-[12.5px] font-semibold text-white shadow-sm transition hover:bg-[#0f522a] dark:bg-[#198245] dark:hover:bg-[#146736]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download CV</span>
                      </a>
                    </div>
                  ) : null}
                </div>

                {showPdfPreview ? (
                  <div className="overflow-hidden rounded-xl border border-[#C9A45C]/25 bg-white dark:border-white/10">
                    <iframe
                      src={`${cvHref}#toolbar=0`}
                      title={`CV preview for ${application.full_name}`}
                      className="h-[420px] w-full bg-white"
                    />
                  </div>
                ) : application.cv_file ? (
                  <div className="rounded-xl border border-dashed border-[#C9A45C]/35 bg-white/75 px-4 py-6 text-center text-[12.5px] text-[#55635A] dark:border-white/15 dark:bg-white/[0.03] dark:text-[#98A69C]">
                    Inline preview is available for PDF files. Click{' '}
                    <strong>Download CV</strong> above to view this document.
                  </div>
                ) : null}
              </div>
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
