'use client';

import {
  Briefcase,
  CheckCircle2,
  MapPin,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  AdminDetailModal,
  DetailField,
} from '@/components/admin/ui/admin-detail-modal';
import type { AdminJobOpening } from '@/types/career.types';

interface JobOpeningDetailModalProps {
  job: AdminJobOpening | null;
  onClose: () => void;
  onEdit: (job: AdminJobOpening) => void;
}

export function JobOpeningDetailModal({
  job,
  onClose,
  onEdit,
}: JobOpeningDetailModalProps) {
  if (!job) return null;

  return (
    <AdminDetailModal
      open={Boolean(job)}
      onClose={onClose}
      title={job.title}
      subtitle={`Order #${String(job.display_order).padStart(2, '0')} · ${job.department}`}
      icon={<Briefcase className="h-5 w-5" />}
      liveHref={`/ae/career/${job.slug}`}
      liveLabel="View Live Job"
      onEdit={() => onEdit(job)}
      editLabel="Edit Opening"
      badges={
        <>
          <span
            className={
              job.is_published
                ? 'rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                : 'rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2242B]'
            }
          >
            {job.is_published ? 'Published' : 'Draft'}
          </span>
          {job.is_featured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          ) : null}
          {job.is_new ? (
            <span className="rounded-full border border-[#146736]/25 bg-white/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#6EE7A8]">
              New
            </span>
          ) : null}
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField label="Department" value={job.department} />
        <DetailField
          label="Location"
          value={
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
              {job.location}
            </span>
          }
        />
        <DetailField
          label="Employment Type"
          value={job.employment_type_label || job.employment_type}
        />
        <DetailField label="Slug" mono value={`/${job.slug}`} />
      </div>

      {job.experience_requirements ? (
        <DetailField
          label="Experience Requirements"
          value={job.experience_requirements}
        />
      ) : null}

      {job.summary ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Summary
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
            {job.summary}
          </p>
        </div>
      ) : null}

      {job.description ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Role Overview
          </p>
          <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
            {job.description}
          </p>
        </div>
      ) : null}

      {job.responsibilities && job.responsibilities.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
            Responsibilities ({job.responsibilities.length})
          </p>
          <ul className="mt-2 space-y-1.5">
            {job.responsibilities.map((item, idx) => (
              <li
                key={idx}
                className="text-[12.5px] text-[#2F3B33] dark:text-[#D5DFD8]"
              >
                • {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {job.qualifications && job.qualifications.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Qualifications ({job.qualifications.length})
          </p>
          <ul className="mt-2 space-y-1.5">
            {job.qualifications.map((item, idx) => (
              <li
                key={idx}
                className="text-[12.5px] text-[#2F3B33] dark:text-[#D5DFD8]"
              >
                • {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {job.skills && job.skills.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Skills ({job.skills.length})
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {job.skills.map((skill, idx) => (
              <span
                key={idx}
                className="rounded-full border border-[#146736]/25 bg-[#146736]/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#146736] dark:border-[#2EB04B]/30 dark:text-[#6EE7A8]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {job.benefits && job.benefits.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            <Sparkles className="h-3.5 w-3.5 text-[#C9A45C]" />
            Benefits ({job.benefits.length})
          </p>
          <ul className="mt-2 space-y-1.5">
            {job.benefits.map((item, idx) => (
              <li
                key={idx}
                className="text-[12.5px] text-[#2F3B33] dark:text-[#D5DFD8]"
              >
                • {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </AdminDetailModal>
  );
}
