'use client';

import {
  Building2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import {
  AdminDetailModal,
  DetailField,
} from '@/components/admin/ui/admin-detail-modal';
import type { AdminBranch } from '@/types/branch.types';

interface BranchDetailModalProps {
  branch: AdminBranch | null;
  onClose: () => void;
  onEdit: (branch: AdminBranch) => void;
}

export function BranchDetailModal({
  branch,
  onClose,
  onEdit,
}: BranchDetailModalProps) {
  if (!branch) return null;

  return (
    <AdminDetailModal
      open={Boolean(branch)}
      onClose={onClose}
      title={branch.name}
      subtitle={`Branch #${String(branch.sequence_number).padStart(2, '0')} · ${branch.country}`}
      icon={<Building2 className="h-5 w-5" />}
      liveHref={`/ae/branches/${branch.slug}`}
      liveLabel="View Branch Page"
      onEdit={() => onEdit(branch)}
      editLabel="Edit Branch"
      badges={
        <>
          <span
            className={
              branch.is_active
                ? 'rounded-full border border-[#146736]/30 bg-[#146736]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#146736] dark:border-[#2EB04B]/35 dark:text-[#6EE7A8]'
                : 'rounded-full border border-[#C2242B]/30 bg-[#C2242B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#C2242B]'
            }
          >
            {branch.is_active ? 'Active' : 'Hidden'}
          </span>
          {branch.is_featured ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6721] dark:text-[#E5C158]">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          ) : null}
          <span className="rounded-full border border-[#C9A45C]/25 bg-white/70 px-2.5 py-0.5 text-[11px] font-medium text-[#55635A] dark:border-white/10 dark:bg-white/[0.05] dark:text-[#98A69C]">
            {branch.location_label || 'Takhlees Branch'}
          </span>
        </>
      }
    >
      {branch.image ? (
        <div className="overflow-hidden rounded-2xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:border-white/10 dark:bg-[#0D2118]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={branch.image}
            alt={branch.name}
            className="h-44 w-full object-cover"
            style={{
              objectPosition:
                branch.image_framing?.hero?.position ||
                branch.hero_image_position ||
                '50% 35%',
            }}
          />
        </div>
      ) : null}

      {branch.description ? (
        <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
            Description
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#2F3B33] dark:text-[#D5DFD8]">
            {branch.description}
          </p>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <DetailField
          label="Phone"
          value={
            branch.phone ? (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
                {branch.phone}
              </span>
            ) : null
          }
        />
        <DetailField
          label="Email"
          value={
            branch.email ? (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
                {branch.email}
              </span>
            ) : null
          }
        />
        <DetailField
          label="Working Hours"
          value={
            branch.working_hours ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]" />
                {branch.working_hours}
              </span>
            ) : null
          }
        />
        <DetailField
          label="Slug"
          mono
          value={`/${branch.slug}`}
        />
      </div>

      <DetailField
        label="Address"
        value={
          branch.address ? (
            <span className="inline-flex items-start gap-1.5">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#146736] dark:text-[#6EE7A8]" />
              <span>{branch.address}</span>
            </span>
          ) : null
        }
      />

      {branch.google_maps_url ? (
        <DetailField
          label="Google Maps URL"
          mono
          value={
            <a
              href={branch.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#146736] underline-offset-2 hover:underline dark:text-[#6EE7A8]"
            >
              <Globe2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{branch.google_maps_url}</span>
            </a>
          }
        />
      ) : null}

      <div className="rounded-2xl border border-[#C9A45C]/20 bg-white/60 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#66736A] dark:text-[#8E9B92]">
          Available Services ({branch.services?.length ?? 0})
        </p>
        {branch.services && branch.services.length > 0 ? (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {branch.services.map((svc) => (
              <span
                key={svc.id}
                className="rounded-full border border-[#146736]/25 bg-[#146736]/10 px-3 py-1 text-xs font-semibold text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#20B765]/15 dark:text-[#6EE7A8]"
              >
                {svc.title}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-[#8E9B92]">
            No services assigned yet.
          </p>
        )}
      </div>
    </AdminDetailModal>
  );
}
