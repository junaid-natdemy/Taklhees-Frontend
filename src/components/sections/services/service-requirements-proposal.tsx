'use client';

import * as React from 'react';
import { AccentHeadingWord } from '@/components/ui/heading-accent';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  ListChecks,
  Loader2,
  Mail,
  MapPin,
  Paperclip,
  Phone,
  RotateCcw,
  Send,
  ShieldCheck,
  Upload,
  User,
  X,
} from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import type {
  ServiceCategoryDetail,
  ServiceItemRecord,
} from '@/lib/api/services';
import { cn } from '@/lib/utils';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const MAX_ATTACHMENTS = 5;
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
]);
const ALLOWED_EXTENSIONS = /\.(pdf|jpe?g|png)$/i;

const NATIONALITY_OPTIONS = [
  'United Arab Emirates',
  'India',
  'Saudi Arabia',
  'United Kingdom',
  'United States',
  'Egypt',
  'Pakistan',
  'Philippines',
  'Jordan',
  'Other',
] as const;

const EMIRATE_OPTIONS = [
  'Abu Dhabi',
  'Dubai',
  'Sharjah',
  'Ajman',
  'Ras Al Khaimah',
  'Fujairah',
  'Umm Al Quwain',
  'Other',
] as const;

const proposalSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Please enter your full name.')
      .max(120, 'Name is too long.'),
    email: z
      .string()
      .trim()
      .min(1, 'Please enter your email address.')
      .max(254, 'Email address is too long.')
      .email('Please enter a valid email address.'),
    nationality: z.string().trim().min(1, 'Please select your nationality.'),
    otherNationality: z.string().trim().optional(),
    emirate: z.string().trim().min(1, 'Please select an emirate.'),
    otherEmirate: z.string().trim().optional(),
    whatsapp: z
      .string()
      .trim()
      .min(6, 'Please enter a valid WhatsApp number.')
      .max(24, 'WhatsApp number is too long.'),
    requirements: z
      .string()
      .trim()
      .min(10, 'Please describe your requirements (at least 10 characters).')
      .max(2000, 'Description is too long.'),
  })
  .superRefine((data, ctx) => {
    if (
      data.nationality === 'Other' &&
      (!data.otherNationality || data.otherNationality.trim().length < 2)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['otherNationality'],
        message: 'Please enter your nationality.',
      });
    }
    if (
      data.emirate === 'Other' &&
      (!data.otherEmirate || data.otherEmirate.trim().length < 2)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['otherEmirate'],
        message: 'Please enter your emirate or location.',
      });
    }
  });

type ProposalFormValues = z.infer<typeof proposalSchema>;

type RequirementTabKey = 'documents' | 'eligibility' | 'process';

interface ServiceRequirementsProposalProps {
  category: ServiceCategoryDetail;
  service: ServiceItemRecord;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function GlassSelectField({
  id,
  value,
  placeholder,
  options,
  icon: Icon,
  hasError,
  onChange,
  prefersReducedMotion,
}: {
  id: string;
  value: string;
  placeholder: string;
  options: readonly string[];
  icon: React.ComponentType<{ className?: string }>;
  hasError?: boolean;
  onChange: (nextValue: string) => void;
  prefersReducedMotion: boolean | null;
}) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative', open && 'z-30')}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border bg-white/95 px-3 text-left text-[12.5px] font-medium shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-200 focus:border-[#D9BA73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9BA73]/30 dark:bg-[#0D2116]/90 dark:focus:border-[#2EB04B] dark:focus:ring-[#2EB04B]/25',
          hasError
            ? 'border-[#F5C36A] dark:border-[#F5C36A]/70'
            : 'border-white/25 dark:border-white/15',
          value
            ? 'text-[#16221B] dark:text-[#F4F1EA]'
            : 'text-[#6B7870] dark:text-[#8DA095]'
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Icon className="h-4 w-4 shrink-0 text-[#5B6B61] dark:text-[#8DA095]" />
          <span className="truncate">{value || placeholder}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'h-4 w-4 shrink-0 text-[#5B6B61] transition-transform duration-200 dark:text-[#8DA095]',
            open && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            role="listbox"
            aria-labelledby={id}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98 }
            }
            transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
            className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 max-h-52 overflow-y-auto rounded-xl border border-[#C9A45C]/35 bg-[#FBFDFC]/95 p-1.5 shadow-[0_18px_36px_-10px_rgba(10,40,22,0.35),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl dark:border-[#2EB04B]/30 dark:bg-[#0C2015]/95 dark:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.75)]"
          >
            {options.map((option) => {
              const selected = option === value;
              return (
                <li key={option} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(option);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors',
                      selected
                        ? 'bg-[#146736] text-white dark:bg-[#1E8A49]'
                        : 'text-[#18261E] hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#E2ECE6] dark:hover:bg-white/10 dark:hover:text-[#6EE7A8]'
                    )}
                  >
                    <span className="truncate">{option}</span>
                    {selected ? (
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function ServiceRequirementsProposal({
  category,
  service,
}: ServiceRequirementsProposalProps) {
  const prefersReducedMotion = useReducedMotion();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const hasCmsDocs = Boolean(
    service.required_documents && service.required_documents.length > 0
  );
  const hasDeliverables = service.deliverables.length > 0;
  const hasEligibility = Boolean(
    service.eligibility_criteria && service.eligibility_criteria.length > 0
  );
  const hasProcess = Boolean(
    service.process_steps && service.process_steps.length > 0
  );

  const primaryDocCount = hasCmsDocs
    ? (service.required_documents?.length ?? 0)
    : service.deliverables.length;

  const availableTabs: Array<{
    key: RequirementTabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    ...(hasCmsDocs || hasDeliverables
      ? [
          {
            key: 'documents' as const,
            label: hasCmsDocs
              ? `Required Documents (${primaryDocCount})`
              : `Included Procedures (${primaryDocCount})`,
            icon: FileText,
          },
        ]
      : []),
    ...(hasEligibility
      ? [
          {
            key: 'eligibility' as const,
            label: 'Eligibility Criteria',
            icon: ShieldCheck,
          },
        ]
      : []),
    ...(hasProcess
      ? [
          {
            key: 'process' as const,
            label: 'Process Overview',
            icon: ListChecks,
          },
        ]
      : []),
  ];

  const [activeTab, setActiveTab] = React.useState<RequirementTabKey>(
    availableTabs[0]?.key ?? 'documents'
  );
  const [attachments, setAttachments] = React.useState<File[]>([]);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = React.useState<string | null>(
    null
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalSchema),
    defaultValues: {
      fullName: '',
      email: '',
      nationality: '',
      otherNationality: '',
      emirate: '',
      otherEmirate: '',
      whatsapp: '',
      requirements: '',
    },
  });

  const selectedNationality = watch('nationality');
  const selectedEmirate = watch('emirate');

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const selected = Array.from(event.target.files ?? []);
    if (selected.length === 0) return;

    const nextFiles = [...attachments];
    for (const file of selected) {
      if (nextFiles.length >= MAX_ATTACHMENTS) {
        setFileError(
          `You can attach up to ${MAX_ATTACHMENTS} files per request.`
        );
        break;
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        setFileError(`"${file.name}" exceeds the 10 MB limit.`);
        continue;
      }
      const validMime = ALLOWED_MIME_TYPES.has(file.type.toLowerCase());
      const validExt = ALLOWED_EXTENSIONS.test(file.name);
      if (!validMime || !validExt) {
        setFileError(`"${file.name}" must be a PDF, JPG, or PNG file.`);
        continue;
      }
      const duplicate = nextFiles.some(
        (existing) => existing.name === file.name && existing.size === file.size
      );
      if (!duplicate) {
        nextFiles.push(file);
      }
    }

    setAttachments(nextFiles);
    event.target.value = '';
  };

  const handleRemoveAttachment = (targetIndex: number) => {
    setFileError(null);
    setAttachments((prev) => prev.filter((_, idx) => idx !== targetIndex));
  };

  const onSubmit = async (values: ProposalFormValues) => {
    if (isSubmitting || submittedMessage) return;
    setServerError(null);
    setFileError(null);

    const resolvedNationality =
      values.nationality === 'Other'
        ? (values.otherNationality?.trim() ?? 'Other')
        : values.nationality;
    const resolvedEmirate =
      values.emirate === 'Other'
        ? (values.otherEmirate?.trim() ?? 'Other')
        : values.emirate;
    const normalizedWhatsapp = values.whatsapp.trim();

    try {
      let response: Response;
      if (attachments.length > 0) {
        const formData = new FormData();
        formData.append('name', values.fullName);
        formData.append('email', values.email);
        formData.append('phone', normalizedWhatsapp);
        formData.append('country', resolvedNationality);
        formData.append('emirate', resolvedEmirate);
        formData.append('service', service.title);
        formData.append('category', category.slug);
        formData.append(
          'message',
          `[Emirate: ${resolvedEmirate} | Service: ${service.title}]\n${values.requirements}`
        );
        for (const file of attachments) {
          formData.append('attachments', file);
        }
        response = await fetch('/api/proposals', {
          method: 'POST',
          body: formData,
        });
      } else {
        response = await fetch('/api/proposals', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: values.fullName,
            email: values.email,
            phone: normalizedWhatsapp,
            country: resolvedNationality,
            emirate: resolvedEmirate,
            service: service.title,
            category: category.slug,
            message: `[Emirate: ${resolvedEmirate} | Service: ${service.title}]\n${values.requirements}`,
          }),
        });
      }

      const data = (await response.json()) as {
        message?: string;
      };

      if (!response.ok) {
        setServerError(
          data.message ?? 'Unable to submit your request. Please try again.'
        );
        return;
      }

      setSubmittedMessage(
        data.message ??
          `Thank you for your ${service.title} consultation request. Our UAE specialist will contact you shortly.`
      );
      setAttachments([]);
      reset();
    } catch {
      setServerError(
        'Network error while submitting your request. Please try again.'
      );
    }
  };

  const handleResetSuccess = () => {
    setSubmittedMessage(null);
    setServerError(null);
    setFileError(null);
    setAttachments([]);
    reset();
  };

  const glassInputBase =
    'h-9 w-full rounded-lg border border-white/25 bg-white/95 text-[12.5px] font-medium text-[#16221B] placeholder:text-[#6B7870] shadow-[inset_0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-200 focus:border-[#D9BA73] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D9BA73]/30 dark:border-white/15 dark:bg-[#0D2116]/90 dark:text-[#F4F1EA] dark:placeholder:text-[#8DA095] dark:focus:border-[#2EB04B] dark:focus:ring-[#2EB04B]/25';

  return (
    <section
      id="request-proposal"
      aria-labelledby="requirements-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#F7F5F0] pt-2 pb-10 text-[#212121] transition-colors duration-300 dark:bg-[#080909] dark:text-[#F4F1EA] sm:pt-3 sm:pb-12 lg:pb-14"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[0.94fr_1.06fr] lg:gap-6">
          {/* ============================================================== */}
          {/* LEFT PANEL: Light Warm-Ivory Liquid Glass — Requirements       */}
          {/* ============================================================== */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            className="category-liquid-glass relative flex flex-col rounded-[20px] p-4 sm:p-5"
          >
            {/* Panel Header */}
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#C9A45C]/35 bg-gradient-to-br from-white/85 via-[#EDF7F0]/75 to-[#D8EBDF]/65 text-[#146736] shadow-[0_6px_14px_rgba(20,103,54,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-white/15 dark:from-[#183B28]/80 dark:to-[#0E2418]/80 dark:text-[#6EE7A8]">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2
                  id="requirements-heading"
                  className="font-serif text-[1.3rem] font-semibold leading-tight tracking-[-0.015em] text-[#15201A] dark:text-[#F4F1EA] sm:text-[1.45rem]"
                >
                  Requirements &amp;{' '}
                  <AccentHeadingWord color="emerald">Documents</AccentHeadingWord>
                </h2>
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#4C5A52] dark:text-[#A4B5AC]">
                  {service.summary ||
                    `Key scope and regulatory procedures for ${service.title}.`}
                </p>
              </div>
            </div>

            {/* Dynamic CMS-Backed Navigation Tabs */}
            {availableTabs.length > 0 ? (
              <div
                role="tablist"
                aria-label="Service requirement views"
                className="mt-3.5 flex flex-wrap items-center gap-1.5 border-b border-[#146736]/12 pb-2.5 dark:border-white/10"
              >
                {availableTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/60',
                        isActive
                          ? 'bg-[#146736] text-white shadow-[0_6px_14px_rgba(20,103,54,0.28),inset_0_1px_0_rgba(255,255,255,0.25)] dark:bg-[#1E8A49]'
                          : 'border border-white/75 bg-white/50 text-[#35443B] hover:border-[#146736]/30 hover:text-[#146736] dark:border-white/12 dark:bg-white/5 dark:text-[#B8C7BE] dark:hover:text-[#6EE7A8]'
                      )}
                    >
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Tab Panel Content (Strictly Real CMS Data, Zero Fabricated Rows) */}
            <div className="mt-3 flex-1">
              {activeTab === 'documents' &&
              (hasCmsDocs || hasDeliverables) ? (
                <ul className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
                  {hasCmsDocs
                    ? service.required_documents?.map((doc) => (
                        <li
                          key={doc.name}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/80 bg-white/55 px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.88)] transition-colors hover:border-[#146736]/25 dark:border-white/10 dark:bg-white/5"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#146736]/10 text-[#146736] dark:bg-[#2EB04B]/18 dark:text-[#6EE7A8]">
                              <FileText
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold leading-snug text-[#17221C] dark:text-[#F4F1EA]">
                                {doc.name}
                              </p>
                              {doc.note ? (
                                <p className="mt-0.5 text-[11.5px] text-[#55645B] dark:text-[#98A89F]">
                                  {doc.note}
                                </p>
                              ) : null}
                            </div>
                          </div>
                          {typeof doc.mandatory === 'boolean' ? (
                            <span
                              className={cn(
                                'shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold',
                                doc.mandatory
                                  ? 'border border-[#C9A45C]/40 bg-[#FDF7E8] text-[#8A611C] dark:border-[#C9A45C]/30 dark:bg-[#2B2212]/70 dark:text-[#E6C57D]'
                                  : 'border border-[#146736]/20 bg-[#EDF7F0] text-[#146736] dark:border-white/15 dark:bg-white/10 dark:text-[#B8D4C2]'
                              )}
                            >
                              {doc.mandatory ? 'Mandatory' : 'Optional'}
                            </span>
                          ) : null}
                        </li>
                      ))
                    : service.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-center justify-between gap-2.5 rounded-xl border border-white/80 bg-white/55 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.88)] transition-colors hover:border-[#146736]/25 dark:border-white/10 dark:bg-white/5"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#146736]/10 text-[#146736] dark:bg-[#2EB04B]/18 dark:text-[#6EE7A8]">
                              <FileText
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            </span>
                            <span className="text-[12.5px] font-semibold leading-snug text-[#17221C] dark:text-[#F4F1EA]">
                              {item}
                            </span>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#146736]/20 bg-[#EDF7F0] px-2 py-0.5 text-[10px] font-semibold text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#132C1D] dark:text-[#6EE7A8]">
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                            <span>Included</span>
                          </span>
                        </li>
                      ))}
                </ul>
              ) : activeTab === 'eligibility' && hasEligibility ? (
                <ul className="max-h-[410px] space-y-2.5 overflow-y-auto pr-1">
                  {service.eligibility_criteria?.map((criterion) => (
                    <li
                      key={criterion}
                      className="flex items-start gap-2.5 rounded-xl border border-white/80 bg-white/55 px-3.5 py-2.5 text-[13px] font-medium leading-relaxed text-[#1E2B23] dark:border-white/10 dark:bg-white/5 dark:text-[#E2ECE6]"
                    >
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
                        aria-hidden="true"
                      />
                      <span>{criterion}</span>
                    </li>
                  ))}
                </ul>
              ) : activeTab === 'process' && hasProcess ? (
                <ol className="max-h-[410px] space-y-2.5 overflow-y-auto pr-1">
                  {service.process_steps?.map((step, idx) => (
                    <li
                      key={step.title}
                      className="flex items-start gap-3 rounded-xl border border-white/80 bg-white/55 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/5"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#146736] text-[11px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#17221C] dark:text-[#F4F1EA]">
                          {step.title}
                        </p>
                        {step.description ? (
                          <p className="mt-0.5 text-[12px] text-[#4C5A52] dark:text-[#98A89F]">
                            {step.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="rounded-xl border border-white/75 bg-white/50 p-4 text-[13px] leading-relaxed text-[#4C5A52] dark:border-white/10 dark:bg-white/5 dark:text-[#A4B5AC]">
                  {service.authority ? (
                    <p className="mb-1.5 font-semibold text-[#146736] dark:text-[#6EE7A8]">
                      Issuing Authority: {service.authority}
                    </p>
                  ) : null}
                  <p>
                    {service.summary ||
                      'Submit your requirements using the consultation form to receive tailored guidance from our UAE specialists.'}
                  </p>
                </div>
              )}
            </div>
          </motion.div>

          {/* ============================================================== */}
          {/* RIGHT PANEL: Deep Emerald Liquid Glass — Request a Proposal    */}
          {/* ============================================================== */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
            className="relative overflow-hidden rounded-[20px] border border-[#6EE7A8]/25 p-4 text-white shadow-[0_24px_48px_-16px_rgba(10,48,26,0.45),inset_0_1px_1px_rgba(255,255,255,0.28)] backdrop-blur-xl sm:p-5"
            style={{
              background: [
                'radial-gradient(85% 65% at 15% 0%, rgba(46, 176, 75, 0.24) 0%, transparent 60%)',
                'radial-gradient(60% 55% at 100% 100%, rgba(201, 164, 92, 0.14) 0%, transparent 60%)',
                'linear-gradient(155deg, rgba(16, 84, 46, 0.94) 0%, rgba(11, 59, 32, 0.96) 54%, rgba(7, 39, 21, 0.98) 100%)',
              ].join(', '),
            }}
          >
            {/* Top Specular Edge Reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent"
            />

            {/* Header */}
            <div className="relative z-10 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/12 text-[#8BE8AC] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-md">
                <Send className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-serif text-[1.3rem] font-semibold leading-tight tracking-[-0.015em] text-white sm:text-[1.45rem]">
                  Request a{' '}
                  <AccentHeadingWord color="gold">Consultation</AccentHeadingWord>
                </h2>
                <p className="mt-0.5 text-[12px] leading-relaxed text-white/80">
                  Share your requirements and our team will get back to you with
                  the right solution.
                </p>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {submittedMessage ? (
                <motion.div
                  key="proposal-success"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, scale: 0.98 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                  className="relative z-10 mt-6 rounded-2xl border border-white/25 bg-white/10 p-6 text-center backdrop-blur-md sm:p-8"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#8BE8AC]/45 bg-[#1B8A49]/80 text-white shadow-lg">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8BE8AC]">
                    Consultation Request Received
                  </p>
                  <h3 className="mt-1.5 font-serif text-2xl font-semibold text-white">
                    Thank You
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-white/85">
                    {submittedMessage}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetSuccess}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8BE8AC]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Submit another request</span>
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="proposal-form"
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="relative z-10 mt-3.5 space-y-2.5"
                >
                  {serverError ? (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-300/40 bg-red-950/55 px-3.5 py-2.5 text-[12.5px] text-red-100"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                        aria-hidden="true"
                      />
                      <span>{serverError}</span>
                    </div>
                  ) : null}

                  {/* Row 1: Full Name | Email Address */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="proposal-full-name"
                        className="mb-1 block text-[12px] font-semibold text-white/95"
                      >
                        Full Name <span className="text-[#F5C36A]">*</span>
                      </label>
                      <div className="relative">
                        <User
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
                          aria-hidden="true"
                        />
                        <input
                          id="proposal-full-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Enter your full name"
                          aria-invalid={Boolean(errors.fullName)}
                          {...register('fullName')}
                          className={cn(glassInputBase, 'pl-9 pr-3')}
                        />
                      </div>
                      {errors.fullName ? (
                        <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                          {errors.fullName.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="proposal-email"
                        className="mb-1 block text-[12px] font-semibold text-white/95"
                      >
                        Email Address <span className="text-[#F5C36A]">*</span>
                      </label>
                      <div className="relative">
                        <Mail
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
                          aria-hidden="true"
                        />
                        <input
                          id="proposal-email"
                          type="email"
                          autoComplete="email"
                          placeholder="Enter your email address"
                          aria-invalid={Boolean(errors.email)}
                          {...register('email')}
                          className={cn(glassInputBase, 'pl-9 pr-3')}
                        />
                      </div>
                      {errors.email ? (
                        <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                          {errors.email.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Row 2: Custom Liquid-Glass Nationality | Emirate */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="proposal-nationality"
                        className="mb-1 block text-[11.5px] font-semibold text-white/95"
                      >
                        Nationality <span className="text-[#F5C36A]">*</span>
                      </label>
                      <GlassSelectField
                        id="proposal-nationality"
                        value={selectedNationality}
                        placeholder="Select nationality"
                        options={NATIONALITY_OPTIONS}
                        icon={Globe}
                        hasError={Boolean(errors.nationality)}
                        prefersReducedMotion={prefersReducedMotion}
                        onChange={(nextVal) => {
                          setValue('nationality', nextVal, {
                            shouldValidate: true,
                          });
                          if (nextVal !== 'Other') {
                            setValue('otherNationality', '', {
                              shouldValidate: false,
                            });
                          }
                        }}
                      />
                      {errors.nationality ? (
                        <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                          {errors.nationality.message}
                        </p>
                      ) : null}

                      <AnimatePresence initial={false}>
                        {selectedNationality === 'Other' ? (
                          <motion.div
                            key="other-nationality-wrap"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, height: 0 }
                            }
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, height: 0 }
                            }
                            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                            className="overflow-hidden pt-2"
                          >
                            <input
                              id="proposal-other-nationality"
                              type="text"
                              placeholder="Enter your nationality"
                              aria-label="Enter your nationality"
                              aria-invalid={Boolean(errors.otherNationality)}
                              {...register('otherNationality')}
                              className={cn(glassInputBase, 'px-3')}
                            />
                            {errors.otherNationality ? (
                              <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                                {errors.otherNationality.message}
                              </p>
                            ) : null}
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>

                    <div>
                      <label
                        htmlFor="proposal-emirate"
                        className="mb-1 block text-[11.5px] font-semibold text-white/95"
                      >
                        Emirate <span className="text-[#F5C36A]">*</span>
                      </label>
                      <GlassSelectField
                        id="proposal-emirate"
                        value={selectedEmirate}
                        placeholder="Select emirate"
                        options={EMIRATE_OPTIONS}
                        icon={MapPin}
                        hasError={Boolean(errors.emirate)}
                        prefersReducedMotion={prefersReducedMotion}
                        onChange={(nextVal) => {
                          setValue('emirate', nextVal, {
                            shouldValidate: true,
                          });
                          if (nextVal !== 'Other') {
                            setValue('otherEmirate', '', {
                              shouldValidate: false,
                            });
                          }
                        }}
                      />
                      {errors.emirate ? (
                        <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                          {errors.emirate.message}
                        </p>
                      ) : null}

                      <AnimatePresence initial={false}>
                        {selectedEmirate === 'Other' ? (
                          <motion.div
                            key="other-emirate-wrap"
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, height: 0 }
                            }
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { opacity: 0, height: 0 }
                            }
                            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                            className="overflow-hidden pt-2"
                          >
                            <input
                              id="proposal-other-emirate"
                              type="text"
                              placeholder="Enter emirate or location"
                              aria-label="Enter emirate or location"
                              aria-invalid={Boolean(errors.otherEmirate)}
                              {...register('otherEmirate')}
                              className={cn(glassInputBase, 'px-3')}
                            />
                            {errors.otherEmirate ? (
                              <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                                {errors.otherEmirate.message}
                              </p>
                            ) : null}
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Row 3: WhatsApp Number (Free-Form) | Preselected Service */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="proposal-whatsapp"
                        className="mb-1 block text-[11.5px] font-semibold text-white/95"
                      >
                        WhatsApp Number{' '}
                        <span className="text-[#F5C36A]">*</span>
                      </label>
                      <div className="relative">
                        <Phone
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
                          aria-hidden="true"
                        />
                        <input
                          id="proposal-whatsapp"
                          type="tel"
                          autoComplete="tel"
                          placeholder="e.g. +971 50 123 4567"
                          aria-invalid={Boolean(errors.whatsapp)}
                          {...register('whatsapp')}
                          className={cn(glassInputBase, 'pl-9 pr-3')}
                        />
                      </div>
                      {errors.whatsapp ? (
                        <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                          {errors.whatsapp.message}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="proposal-service"
                        className="mb-1 block text-[11.5px] font-semibold text-white/95"
                      >
                        Service
                      </label>
                      <div className="relative">
                        <BriefcaseBusiness
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#146736] dark:text-[#6EE7A8]"
                          aria-hidden="true"
                        />
                        <input
                          id="proposal-service"
                          type="text"
                          readOnly
                          value={service.title}
                          aria-readonly="true"
                          className={cn(
                            glassInputBase,
                            'cursor-default bg-white/90 pl-9 pr-3 font-semibold text-[#13281C] dark:bg-[#10261A] dark:text-[#E5F2EA]'
                          )}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Describe Your Requirements */}
                  <div>
                    <label
                      htmlFor="proposal-requirements"
                      className="mb-1 block text-[12px] font-semibold text-white/95"
                    >
                      Describe Your Requirements{' '}
                      <span className="text-[#F5C36A]">*</span>
                    </label>
                    <textarea
                      id="proposal-requirements"
                      rows={2}
                      placeholder={`Tell us about your ${service.title} scope, current stage, and timeline...`}
                      aria-invalid={Boolean(errors.requirements)}
                      {...register('requirements')}
                      className={cn(
                        glassInputBase,
                        'h-auto min-h-[64px] resize-y px-3.5 py-2'
                      )}
                    />
                    {errors.requirements ? (
                      <p className="mt-1 text-[11px] font-medium text-[#FFD27D]">
                        {errors.requirements.message}
                      </p>
                    ) : null}
                  </div>

                  {/* Row 5: Attach Documents (Optional) */}
                  <div className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur-md">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/14 text-[#8BE8AC]">
                          <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-[11.5px] font-semibold text-white">
                            Attach Documents (Optional)
                          </p>
                          <p className="text-[10.5px] text-white/75">
                            PDF, JPG or PNG (Max 10 MB each · up to 5 files)
                          </p>
                        </div>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                        onChange={handleFileSelection}
                        className="sr-only"
                        aria-label="Attach supporting documents"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/40 bg-white/95 px-3.5 py-1.5 text-[12px] font-semibold text-[#146736] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8BE8AC]"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload Files</span>
                      </button>
                    </div>

                    {fileError ? (
                      <p className="mt-2 text-[11px] font-medium text-[#FFD27D]">
                        {fileError}
                      </p>
                    ) : null}

                    {attachments.length > 0 ? (
                      <ul className="mt-2.5 flex flex-wrap gap-1.5">
                        {attachments.map((file, idx) => (
                          <li
                            key={`${file.name}-${file.size}`}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white"
                          >
                            <span className="max-w-[180px] truncate">
                              {file.name}
                            </span>
                            <span className="text-white/65">
                              ({formatBytes(file.size)})
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove ${file.name}`}
                              onClick={() => handleRemoveAttachment(idx)}
                              className="cursor-pointer rounded-full p-0.5 text-white/80 transition hover:bg-white/20 hover:text-white"
                            >
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-1">
                    <LiquidButton
                      type="submit"
                      variant="emerald"
                      size="default"
                      disabled={isSubmitting}
                      className="h-10 w-full justify-center text-[13px] font-semibold shadow-[0_10px_24px_rgba(0,0,0,0.28)]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2
                            className="h-4 w-4 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Submitting Request...</span>
                        </>
                      ) : (
                        <>
                          <span>Submit Request</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </>
                      )}
                    </LiquidButton>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
