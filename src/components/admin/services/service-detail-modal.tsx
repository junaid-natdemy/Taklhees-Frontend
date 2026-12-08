'use client';

import {
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  Layers,
  ListChecks,
  ShieldCheck,
} from 'lucide-react';
import {
  AdminDetailModal,
  DetailField,
} from '@/components/admin/ui/admin-detail-modal';
import type {
  AdminServiceCategory,
  AdminServiceItem,
} from '@/types/service.types';

interface ServiceItemDetailModalProps {
  service: AdminServiceItem | null;
  category?: AdminServiceCategory;
  onClose: () => void;
  onEdit: (service: AdminServiceItem) => void;
}

export function ServiceItemDetailModal({
  service,
  category,
  onClose,
  onEdit,
}: ServiceItemDetailModalProps) {
  if (!service) return null;

  const liveHref = category
    ? `/ae/services/${category.slug}/${service.slug}`
    : '/ae/services';

  return (
    <AdminDetailModal
      open={Boolean(service)}
      onClose={onClose}
      title={service.title}
      subtitle={`Service #${String(service.sequence_number).padStart(2, '0')} · ${category?.name || 'Uncategorized'}`}
      icon={<BriefcaseBusiness className="h-5 w-5" />}
      liveHref={liveHref}
      liveLabel="View Live Service"
      onEdit={() => onEdit(service)}
      editLabel="Edit Service"
      badges={
        <>
          <span
            className={
              service.is_published
                ? 'rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                : 'rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2242B]'
            }
          >
            {service.is_published ? 'Published' : 'Draft'}
          </span>
          {service.authority ? (
            <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
              {service.authority}
            </span>
          ) : null}
        </>
      }
    >
      {service.image || service.thumbnail ? (
        <div className="overflow-hidden rounded-2xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:border-white/10 dark:bg-[#0D2118]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={service.image || service.thumbnail || ''}
            alt={service.title}
            className="h-44 w-full object-cover"
          />
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField label="Category" value={category?.name} />
        <DetailField label="Issuing Authority" value={service.authority} />
        <DetailField label="Slug" mono value={`/${service.slug}`} />
        <DetailField
          label="Display Sequence"
          value={`#${String(service.sequence_number).padStart(2, '0')}`}
        />
      </div>

      {service.summary ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Service Summary
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
            {service.summary}
          </p>
        </div>
      ) : null}

      {/* Deliverables / Key Scope */}
      <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
          Key Scope &amp; Deliverables ({service.deliverables?.length ?? 0})
        </p>
        {service.deliverables && service.deliverables.length > 0 ? (
          <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
            {service.deliverables.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-[12.5px] text-[#2F3B33] dark:text-[#D5DFD8]"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#146736] dark:bg-[#2EB04B]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-xs text-[#8E9B92]">None added.</p>
        )}
      </div>

      {/* Required Documents */}
      {service.required_documents && service.required_documents.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            <FileText className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
            Required Documents ({service.required_documents.length})
          </p>
          <ul className="mt-2.5 space-y-2">
            {service.required_documents.map((doc, idx) => (
              <li
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C9A45C]/15 bg-white/70 px-3 py-2 text-[12.5px] dark:border-white/[0.06] dark:bg-white/[0.02]"
              >
                <span className="font-medium text-[#141A15] dark:text-[#F5F1E8]">
                  {doc.name}
                  {doc.note ? (
                    <span className="ml-1.5 text-[11px] font-normal text-[#66736A] dark:text-[#8E9B92]">
                      ({doc.note})
                    </span>
                  ) : null}
                </span>
                <span
                  className={
                    doc.mandatory
                      ? 'rounded-full bg-[#146736]/10 px-2 py-0.5 text-[10px] font-semibold text-[#146736] dark:text-[#6EE7A8]'
                      : 'rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-medium text-[#66736A] dark:bg-white/10 dark:text-[#98A69C]'
                  }
                >
                  {doc.mandatory ? 'Mandatory' : 'Optional'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Process Steps */}
      {service.process_steps && service.process_steps.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            <ListChecks className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
            Process Steps ({service.process_steps.length})
          </p>
          <ol className="mt-2.5 space-y-2">
            {service.process_steps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-[12.5px] text-[#2F3B33] dark:text-[#D5DFD8]"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#146736]/12 text-[10.5px] font-bold text-[#146736] dark:bg-[#20B765]/20 dark:text-[#6EE7A8]">
                  {idx + 1}
                </span>
                <div>
                  <p className="font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                    {step.title}
                  </p>
                  {step.description ? (
                    <p className="mt-0.5 text-[12px] text-[#55635A] dark:text-[#98A69C]">
                      {step.description}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {/* Eligibility */}
      {service.eligibility_criteria &&
      service.eligibility_criteria.length > 0 ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
            Eligibility Criteria
          </p>
          <ul className="mt-2 space-y-1.5">
            {service.eligibility_criteria.map((item, idx) => (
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

interface ServiceCategoryDetailModalProps {
  category: AdminServiceCategory | null;
  onClose: () => void;
  onEdit: (category: AdminServiceCategory) => void;
}

export function ServiceCategoryDetailModal({
  category,
  onClose,
  onEdit,
}: ServiceCategoryDetailModalProps) {
  if (!category) return null;

  return (
    <AdminDetailModal
      open={Boolean(category)}
      onClose={onClose}
      title={category.name}
      subtitle={`Category #${String(category.sequence_number).padStart(2, '0')} · ${category.short_tab_label}`}
      icon={<Layers className="h-5 w-5" />}
      liveHref={`/ae/services/${category.slug}`}
      liveLabel="View Live Category"
      onEdit={() => onEdit(category)}
      editLabel="Edit Category"
      badges={
        <>
          <span
            className={
              category.is_active
                ? 'rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                : 'rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2242B]'
            }
          >
            {category.is_active ? 'Active' : 'Hidden'}
          </span>
          <span className="rounded-full border border-[#C9A45C]/35 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
            {category.published_services_count} published services
          </span>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField label="Short Tab Label" value={category.short_tab_label} />
        <DetailField label="Slug" mono value={`/${category.slug}`} />
        <DetailField label="Icon Key" mono value={category.icon_name} />
        <DetailField
          label="Landmark Motif"
          mono
          value={category.landmark_motif}
        />
      </div>

      {category.description ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Description
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
            {category.description}
          </p>
        </div>
      ) : null}

      {category.search_keywords ? (
        <DetailField
          label="Search Keywords"
          value={category.search_keywords}
        />
      ) : null}
    </AdminDetailModal>
  );
}
