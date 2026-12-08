'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Award,
  Briefcase,
  Building2,
  Check,
  ClipboardPaste,
  FileText,
  Loader2,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { useCareerMutations } from '@/hooks/useCareers';
import { getApiErrorMessage } from '@/lib/axios';
import {
  BENEFIT_PRESETS,
  CAREER_ICON_OPTIONS,
  DEPARTMENT_PRESETS,
  EMPLOYMENT_TYPE_OPTIONS,
  EXPERIENCE_PRESETS,
  LOCATION_PRESETS,
  SKILL_SUGGESTIONS,
  type AdminJobOpening,
  type AdminJobOpeningPayload,
  type EmploymentType,
} from '@/types/career.types';
import { cn } from '@/lib/utils';

const jobOpeningSchema = z.object({
  title: z.string().trim().min(2, 'Job title is required.').max(160),
  slug: z.string().trim().max(180).optional(),
  department: z.string().trim().min(2, 'Department is required.').max(100),
  location: z.string().trim().min(2, 'Location is required.').max(100),
  employment_type: z.enum([
    'full-time',
    'part-time',
    'contract',
    'internship',
    'remote',
  ]),
  summary: z.string().trim().max(500).optional(),
  description: z.string().trim().optional(),
  experience_requirements: z.string().trim().max(300).optional(),
  additional_info: z.string().trim().optional(),
  application_url: z
    .string()
    .trim()
    .refine(
      (val) => !val || /^https?:\/\//i.test(val),
      'Must be a valid http(s) URL.'
    )
    .optional(),
  icon: z.string().trim().max(32),
  is_new: z.boolean(),
  is_featured: z.boolean(),
  is_active: z.boolean(),
  is_published: z.boolean(),
  display_order: z.number().int().min(1).max(999),
});

type JobFormValues = z.infer<typeof jobOpeningSchema>;

const ICON_COMPONENTS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  briefcase: Briefcase,
  building: Building2,
  shield: ShieldCheck,
  'file-text': FileText,
  users: Users,
  award: Award,
};

function StringListBuilder({
  label,
  hint,
  items,
  placeholder,
  onChange,
}: {
  label: string;
  hint: string;
  items: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = React.useState('');
  const [bulkOpen, setBulkOpen] = React.useState(false);
  const [bulkText, setBulkText] = React.useState('');

  const handleAdd = () => {
    const cleaned = draft.trim();
    if (!cleaned) return;
    onChange([...items, cleaned]);
    setDraft('');
  };

  const handleBulkImport = () => {
    const lines = bulkText
      .split(/\r?\n/)
      .map((line) => line.replace(/^[\s•\-–*]+/, '').trim())
      .filter(Boolean);
    if (lines.length > 0) {
      onChange([...items, ...lines]);
    }
    setBulkText('');
    setBulkOpen(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
            {label}
          </span>
          <p className="text-[11px] text-[#5B6860] dark:text-[#98A69C]">{hint}</p>
        </div>
        <button
          type="button"
          onClick={() => setBulkOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/35 bg-white/75 px-2.5 py-1 text-[11px] font-semibold text-[#146736] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#6EE7A8]"
        >
          <ClipboardPaste className="h-3 w-3" aria-hidden="true" />
          <span>{bulkOpen ? 'Cancel Paste' : 'Paste List'}</span>
        </button>
      </div>

      {bulkOpen ? (
        <div className="space-y-2 rounded-2xl border border-[#146736]/20 bg-[#146736]/[0.03] p-3 dark:border-white/15 dark:bg-white/[0.03]">
          <textarea
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            rows={4}
            placeholder="Paste bullet points (one item per line)..."
            className="w-full rounded-xl border border-[#C9A45C]/30 bg-white/90 px-3 py-2 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0D1310] dark:text-[#F4F1EA]"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleBulkImport}
              className="admin-liquid-btn-emerald rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold"
            >
              Add Lines to List
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder={placeholder}
          className="h-10 flex-1 rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
        />
        <button
          type="button"
          onClick={handleAdd}
          aria-label={`Add ${label}`}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#146736]/25 bg-[#146736]/10 px-3.5 text-[12.5px] font-semibold text-[#146736] transition hover:bg-[#146736]/15 dark:border-[#2EB04B]/30 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      {items.length > 0 ? (
        <ul className="space-y-1.5">
          {items.map((item, idx) => (
            <li
              key={`${idx}-${item.slice(0, 16)}`}
              className="flex items-start justify-between gap-2 rounded-xl border border-[#146736]/12 bg-white/70 px-3 py-2 text-[12.5px] text-[#1F2722] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#E5EAE6]"
            >
              <span className="flex-1 leading-snug">
                <span className="mr-1.5 font-semibold text-[#146736] dark:text-[#6EE7A8]">
                  {idx + 1}.
                </span>
                {item}
              </span>
              <button
                type="button"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                aria-label={`Remove item ${idx + 1}`}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#78827B] transition hover:bg-[#C2242B]/10 hover:text-[#C2242B]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

interface JobOpeningFormDrawerProps {
  open: boolean;
  job: AdminJobOpening | null;
  nextDisplayOrder: number;
  onClose: () => void;
}

export function JobOpeningFormDrawer({
  open,
  job,
  nextDisplayOrder,
  onClose,
}: JobOpeningFormDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const { createJob, updateJob } = useCareerMutations();
  const [responsibilities, setResponsibilities] = React.useState<string[]>([]);
  const [qualifications, setQualifications] = React.useState<string[]>([]);
  const [skills, setSkills] = React.useState<string[]>([]);
  const [benefits, setBenefits] = React.useState<string[]>([]);
  const [skillDraft, setSkillDraft] = React.useState('');
  const [benefitDraft, setBenefitDraft] = React.useState('');
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [mounted, setMounted] = React.useState(false);

  const headingId = React.useId();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobOpeningSchema),
    defaultValues: {
      title: '',
      slug: '',
      department: 'PRO & Government Relations',
      location: 'Abu Dhabi',
      employment_type: 'full-time',
      summary: '',
      description: '',
      experience_requirements: '',
      additional_info: '',
      application_url: '',
      icon: 'briefcase',
      is_new: true,
      is_featured: false,
      is_active: true,
      is_published: true,
      display_order: nextDisplayOrder,
    },
  });

  const currentDepartment = watch('department');
  const currentLocation = watch('location');
  const currentIcon = watch('icon');
  const currentExperience = watch('experience_requirements');

  React.useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (job) {
      reset({
        title: job.title,
        slug: job.slug,
        department: job.department,
        location: job.location,
        employment_type: (job.employment_type as EmploymentType) || 'full-time',
        summary: job.summary || '',
        description: job.description || '',
        experience_requirements: job.experience_requirements || '',
        additional_info: job.additional_info || '',
        application_url: job.application_url || '',
        icon: job.icon || 'briefcase',
        is_new: job.is_new,
        is_featured: job.is_featured,
        is_active: job.is_active,
        is_published: job.is_published,
        display_order: job.display_order || 1,
      });
      setResponsibilities(job.responsibilities ?? []);
      setQualifications(job.qualifications ?? []);
      setSkills(job.skills ?? []);
      setBenefits(job.benefits ?? []);
    } else {
      reset({
        title: '',
        slug: '',
        department: 'PRO & Government Relations',
        location: 'Abu Dhabi',
        employment_type: 'full-time',
        summary: '',
        description: '',
        experience_requirements: '2–4 Years UAE Experience',
        additional_info: '',
        application_url: '',
        icon: 'briefcase',
        is_new: true,
        is_featured: false,
        is_active: true,
        is_published: true,
        display_order: nextDisplayOrder,
      });
      setResponsibilities([]);
      setQualifications([]);
      setSkills([]);
      setBenefits([
        'UAE Residence Visa & Emirates ID',
        'Comprehensive Health Insurance',
      ]);
    }
  }, [open, job, nextDisplayOrder, reset]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const toggleSkill = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    setSkills((prev) =>
      prev.includes(cleaned)
        ? prev.filter((item) => item !== cleaned)
        : [...prev, cleaned]
    );
  };

  const toggleBenefit = (value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    setBenefits((prev) =>
      prev.includes(cleaned)
        ? prev.filter((item) => item !== cleaned)
        : [...prev, cleaned]
    );
  };

  const onSubmit = async (values: JobFormValues) => {
    setServerError(null);
    const payload: AdminJobOpeningPayload = {
      title: values.title,
      slug: values.slug?.trim() || undefined,
      department: values.department,
      location: values.location,
      employment_type: values.employment_type,
      summary: values.summary?.trim() || '',
      description: values.description?.trim() || '',
      responsibilities,
      qualifications,
      skills,
      experience_requirements: values.experience_requirements?.trim() || '',
      benefits,
      additional_info: values.additional_info?.trim() || '',
      application_url: values.application_url?.trim() || '',
      icon: values.icon || 'briefcase',
      is_new: values.is_new,
      is_featured: values.is_featured,
      is_active: values.is_active,
      is_published: values.is_published,
      display_order: values.display_order,
    };

    try {
      if (job) {
        await updateJob.mutateAsync({ id: job.id, payload });
      } else {
        await createJob.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      setServerError(
        getApiErrorMessage(error, 'Could not save job opening. Please review fields.')
      );
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <m.div
          key="job-opening-drawer-root"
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
        <div className="flex items-center justify-between border-b border-[#C9A45C]/25 px-5 py-4 dark:border-white/10 sm:px-6">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#146736] dark:text-[#6EE7A8]">
              Careers Management
            </p>
            <h3
              id={headingId}
              className="mt-0.5 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]"
            >
              {job ? `Edit: ${job.title}` : 'Post New Job Opening'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#D5DDD7]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
            {serverError ? (
              <div className="rounded-xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-3 text-[12.5px] font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                {serverError}
              </div>
            ) : null}

            {/* 1. Role Identity */}
            <div className="space-y-5 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
              <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                1. Role Identity
              </h4>

              <div>
                <label
                  htmlFor="job-title"
                  className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                >
                  Job Title *
                </label>
                <input
                  id="job-title"
                  type="text"
                  {...register('title')}
                  placeholder="e.g. Senior Corporate PRO Executive"
                  className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                />
                {errors.title ? (
                  <p className="mt-1 text-[11.5px] text-[#C2242B]">
                    {errors.title.message}
                  </p>
                ) : null}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="job-employment-type"
                    className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                  >
                    Employment Type *
                  </label>
                  <Controller
                    control={control}
                    name="employment_type"
                    render={({ field }) => (
                      <LiquidSelect
                        id="job-employment-type"
                        value={field.value}
                        onChange={(val) => field.onChange(val as EmploymentType)}
                        options={EMPLOYMENT_TYPE_OPTIONS}
                      />
                    )}
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-display-order"
                    className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                  >
                    Display Order
                  </label>
                  <input
                    id="job-display-order"
                    type="number"
                    min={1}
                    {...register('display_order', { valueAsNumber: true })}
                    className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                  />
                </div>
              </div>

              {/* Department with quick presets */}
              <div>
                <label
                  htmlFor="job-department"
                  className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                >
                  Department *
                </label>
                <input
                  id="job-department"
                  type="text"
                  {...register('department')}
                  placeholder="Select below or type custom department"
                  className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DEPARTMENT_PRESETS.map((dept) => (
                    <button
                      key={dept}
                      type="button"
                      onClick={() =>
                        setValue('department', dept, { shouldValidate: true })
                      }
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                        currentDepartment === dept
                          ? 'border-[#146736] bg-[#146736] text-white'
                          : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] hover:border-[#146736]/50 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                      )}
                    >
                      {dept}
                    </button>
                  ))}
                </div>
                {errors.department ? (
                  <p className="mt-1 text-[11.5px] text-[#C2242B]">
                    {errors.department.message}
                  </p>
                ) : null}
              </div>

              {/* Location with quick presets */}
              <div>
                <label
                  htmlFor="job-location"
                  className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                >
                  Work Location *
                </label>
                <input
                  id="job-location"
                  type="text"
                  {...register('location')}
                  placeholder="e.g. Abu Dhabi"
                  className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {LOCATION_PRESETS.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() =>
                        setValue('location', loc, { shouldValidate: true })
                      }
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                        currentLocation === loc
                          ? 'border-[#146736] bg-[#146736] text-white'
                          : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] hover:border-[#146736]/50 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                      )}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
                {errors.location ? (
                  <p className="mt-1 text-[11.5px] text-[#C2242B]">
                    {errors.location.message}
                  </p>
                ) : null}
              </div>

              {/* Visual Role Icon Picker */}
              <div>
                <span className="mb-1.5 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                  Card Icon
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CAREER_ICON_OPTIONS.map((opt) => {
                    const IconComp = ICON_COMPONENTS[opt.value] ?? Briefcase;
                    const selected = currentIcon === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setValue('icon', opt.value)}
                        className={cn(
                          'flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-[12px] font-medium transition',
                          selected
                            ? 'border-[#146736] bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B] dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]'
                            : 'border-[#C9A45C]/25 bg-white/75 text-[#3F4D44] hover:border-[#146736]/40 dark:border-white/10 dark:bg-white/[0.03] dark:text-[#C5D0C9]'
                        )}
                      >
                        <IconComp className="h-4 w-4 shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Role Overview */}
            <div className="space-y-4 rounded-2xl border border-[#C9A45C]/25 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                2. Role Overview &amp; Experience
              </h4>

              <div>
                <label
                  htmlFor="job-summary"
                  className="mb-1.5 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                >
                  Short Card Summary
                </label>
                <textarea
                  id="job-summary"
                  rows={2}
                  {...register('summary')}
                  placeholder="1–2 sentence overview shown on the Careers directory card..."
                  className="w-full rounded-xl border border-[#C9A45C]/30 bg-white px-3.5 py-2.5 text-[13px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                />
              </div>

              <div>
                <label
                  htmlFor="job-description"
                  className="mb-1.5 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                >
                  Full Role Description
                </label>
                <textarea
                  id="job-description"
                  rows={4}
                  {...register('description')}
                  placeholder="Detailed description shown on the job detail page..."
                  className="w-full rounded-xl border border-[#C9A45C]/30 bg-white px-3.5 py-2.5 text-[13px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                />
              </div>

              <div>
                <label
                  htmlFor="job-experience"
                  className="mb-1.5 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                >
                  Experience Required
                </label>
                <input
                  id="job-experience"
                  type="text"
                  {...register('experience_requirements')}
                  placeholder="e.g. 2–4 Years UAE Experience"
                  className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {EXPERIENCE_PRESETS.map((exp) => (
                    <button
                      key={exp}
                      type="button"
                      onClick={() => setValue('experience_requirements', exp)}
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                        currentExperience === exp
                          ? 'border-[#146736] bg-[#146736] text-white'
                          : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] hover:border-[#146736]/50 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                      )}
                    >
                      {exp}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Responsibilities, Qualifications, Skills & Benefits */}
            <div className="space-y-5 rounded-2xl border border-[#C9A45C]/25 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                3. Responsibilities, Qualifications &amp; Benefits
              </h4>

              <StringListBuilder
                label="Key Responsibilities"
                hint="Add items one by one or paste a bulleted list."
                items={responsibilities}
                placeholder="e.g. Handle TAMM, MOHRE & ICP corporate submissions"
                onChange={setResponsibilities}
              />

              <StringListBuilder
                label="Requirements & Qualifications"
                hint="Education, certifications, or UAE regulatory familiarity."
                items={qualifications}
                placeholder="e.g. Bachelor's degree or equivalent UAE PRO experience"
                onChange={setQualifications}
              />

              {/* Skills Tag Builder */}
              <div className="space-y-2">
                <span className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                  Key Skills
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillDraft}
                    onChange={(e) => setSkillDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (skillDraft.trim()) {
                          toggleSkill(skillDraft);
                          setSkillDraft('');
                        }
                      }
                    }}
                    placeholder="Type skill and press Enter..."
                    className="h-10 flex-1 rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3 text-[13px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (skillDraft.trim()) {
                        toggleSkill(skillDraft);
                        setSkillDraft('');
                      }
                    }}
                    className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl border border-[#146736]/25 bg-[#146736]/10 px-3.5 text-[12.5px] font-semibold text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_SUGGESTIONS.map((s) => {
                    const active = skills.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSkill(s)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                          active
                            ? 'border-[#146736] bg-[#146736] text-white'
                            : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                        )}
                      >
                        {active ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{s}</span>
                      </button>
                    );
                  })}
                </div>
                {skills.filter(
                  (s) => !SKILL_SUGGESTIONS.includes(s as (typeof SKILL_SUGGESTIONS)[number])
                ).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skills
                      .filter(
                        (s) =>
                          !SKILL_SUGGESTIONS.includes(
                            s as (typeof SKILL_SUGGESTIONS)[number]
                          )
                      )
                      .map((custom) => (
                        <button
                          key={custom}
                          type="button"
                          onClick={() => toggleSkill(custom)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#146736] bg-[#146736]/10 px-2.5 py-1 text-[11px] font-semibold text-[#146736] dark:text-[#6EE7A8]"
                        >
                          <span>{custom}</span>
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                  </div>
                ) : null}
              </div>

              {/* Benefits Quick Toggles */}
              <div className="space-y-2">
                <span className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                  Benefits &amp; Perks
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {BENEFIT_PRESETS.map((b) => {
                    const active = benefits.includes(b);
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => toggleBenefit(b)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                          active
                            ? 'border-[#C9A45C] bg-[#C9A45C]/20 text-[#6F5216] dark:text-[#F3D78F]'
                            : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                        )}
                      >
                        {active ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{b}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={benefitDraft}
                    onChange={(e) => setBenefitDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (benefitDraft.trim()) {
                          toggleBenefit(benefitDraft);
                          setBenefitDraft('');
                        }
                      }
                    }}
                    placeholder="Add custom benefit..."
                    className="h-9.5 flex-1 rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F4F1EA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (benefitDraft.trim()) {
                        toggleBenefit(benefitDraft);
                        setBenefitDraft('');
                      }
                    }}
                    className="inline-flex h-9.5 shrink-0 items-center gap-1 rounded-xl border border-[#C9A45C]/35 bg-white/80 px-3 text-[12px] font-semibold text-[#6F5216] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#F3D78F]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 4. Visibility Toggles */}
            <div className="space-y-3 rounded-2xl border border-[#C9A45C]/25 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                4. Publishing &amp; Highlights
              </h4>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#146736]/15 bg-white/80 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <span className="text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    Publish Live
                  </span>
                  <input
                    type="checkbox"
                    {...register('is_published')}
                    className="h-4 w-4 accent-[#146736]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#146736]/15 bg-white/80 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <span className="text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    Featured Role
                  </span>
                  <input
                    type="checkbox"
                    {...register('is_featured')}
                    className="h-4 w-4 accent-[#C9A45C]"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#146736]/15 bg-white/80 px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.04]">
                  <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    <Tag className="h-3.5 w-3.5 text-[#146736]" aria-hidden="true" />
                    <span>New Badge</span>
                  </span>
                  <input
                    type="checkbox"
                    {...register('is_new')}
                    className="h-4 w-4 accent-[#146736]"
                  />
                </label>
              </div>
            </div>

            {/* Optional Advanced (collapsed for non-dev clarity) */}
            <details className="rounded-2xl border border-[#C9A45C]/20 bg-white/55 px-4 py-3 dark:border-white/10 dark:bg-white/[0.02]">
              <summary className="cursor-pointer text-[12px] font-semibold text-[#55635A] dark:text-[#98A69C]">
                Optional Settings (Custom URL Slug / External Apply Link)
              </summary>
              <div className="mt-3 space-y-3">
                <div>
                  <label
                    htmlFor="job-slug"
                    className="mb-1 block text-[12px] font-medium text-[#3F4D44] dark:text-[#B4BEB7]"
                  >
                    URL Slug (auto-generated from title if left blank)
                  </label>
                  <input
                    id="job-slug"
                    type="text"
                    {...register('slug')}
                    placeholder="senior-corporate-pro-executive"
                    className="h-9.5 w-full rounded-xl border border-[#C9A45C]/25 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="job-external-url"
                    className="mb-1 block text-[12px] font-medium text-[#3F4D44] dark:text-[#B4BEB7]"
                  >
                    External Application Link (optional)
                  </label>
                  <input
                    id="job-external-url"
                    type="url"
                    {...register('application_url')}
                    placeholder="https://..."
                    className="h-9.5 w-full rounded-xl border border-[#C9A45C]/25 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                  />
                  {errors.application_url ? (
                    <p className="mt-1 text-[11px] text-[#C2242B]">
                      {errors.application_url.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </details>
          </div>

          {/* Sticky Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[#C9A45C]/25 bg-[#FAF8F4]/95 px-5 py-4 backdrop-blur-md dark:border-white/10 dark:bg-[#0D1310]/95 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-full border border-[#C9A45C]/30 bg-white/80 px-5 text-[13px] font-semibold text-[#3F4D44] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#D5DDD7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="admin-liquid-btn-emerald inline-flex h-10 items-center justify-center gap-2 rounded-full px-6 text-[13px] font-semibold disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{job ? 'Save & Publish Changes' : 'Publish Opening'}</span>
              )}
            </button>
          </div>
        </form>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
