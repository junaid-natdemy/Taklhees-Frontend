'use client';

import * as React from 'react';
import Link from 'next/link';
import { renderHeadingWithLastAccent } from '@/components/ui/heading-accent';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  FileUp,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Trash2,
  User,
} from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';
import { ThemeImage } from '@/components/ui/theme-image';
import { submitJobApplication } from '@/lib/api/careers';
import { cn } from '@/lib/utils';
import type {
  JobApplicationResponse,
  JobOpening,
} from '@/types/career.types';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MAX_CV_BYTES = 10 * 1024 * 1024;
const ALLOWED_CV_EXTENSIONS = /\.(pdf|docx?)$/i;
const ALLOWED_CV_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

type RoleTabKey = 'about' | 'responsibilities' | 'requirements' | 'skills';

const ROLE_TABS: readonly { key: RoleTabKey; label: string }[] = [
  { key: 'about', label: 'About the Role' },
  { key: 'responsibilities', label: 'Responsibilities' },
  { key: 'requirements', label: 'Requirements' },
  { key: 'skills', label: 'Skills' },
] as const;

const EXPERIENCE_OPTIONS = [
  '0–1 Years',
  '1–3 Years',
  '3–5 Years',
  '5–8 Years',
  '8+ Years',
  'Other',
] as const;

const NOTICE_PERIOD_OPTIONS = [
  'Immediate',
  '15 Days',
  '1 Month',
  '2 Months',
  '3 Months',
  'Other',
] as const;

const applicationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Full name must be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter your email address.')
    .email('Please enter a valid email address.'),
  phoneNumber: z
    .string()
    .trim()
    .min(6, 'Please enter a valid phone number.')
    .max(32, 'Phone number is too long.'),
  currentLocation: z
    .string()
    .trim()
    .min(2, 'Please enter your current city or country.')
    .max(100, 'Location must be 100 characters or fewer.'),
  yearsOfExperience: z.string().trim().optional(),
  customExperience: z.string().trim().max(40).optional(),
  noticePeriod: z.string().trim().optional(),
  customNoticePeriod: z.string().trim().max(60).optional(),
  coverLetter: z
    .string()
    .max(2000, 'Cover letter must be 2,000 characters or fewer.')
    .optional(),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

interface GlassOptionSelectProps {
  id: string;
  value: string;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  icon: React.ComponentType<{ className?: string }>;
  hasError?: boolean;
  onChange: (nextValue: string) => void;
  prefersReducedMotion: boolean | null;
}

function GlassOptionSelect({
  id,
  value,
  placeholder,
  options,
  icon: Icon,
  hasError,
  onChange,
  prefersReducedMotion,
}: GlassOptionSelectProps) {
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

  const selected = options.find((opt) => opt.value === value);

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
          selected
            ? 'text-[#16221B] dark:text-[#F4F1EA]'
            : 'text-[#6B7870] dark:text-[#8DA095]'
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Icon className="h-4 w-4 shrink-0 text-[#5B6B61] dark:text-[#8DA095]" />
          <span className="truncate">{selected ? selected.label : placeholder}</span>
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
              const isSelected = option.value === value;
              return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium transition-colors',
                      isSelected
                        ? 'bg-[#146736] text-white dark:bg-[#1E8A49]'
                        : 'text-[#18261E] hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#E2ECE6] dark:hover:bg-white/10 dark:hover:text-[#6EE7A8]'
                    )}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected ? (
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

interface JobRoleDetailProps {
  job: JobOpening;
}

export function JobRoleDetail({ job }: JobRoleDetailProps) {
  const prefersReducedMotion = useReducedMotion();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const tabContentRef = React.useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = React.useState<RoleTabKey>('about');
  const [tabPanelHeight, setTabPanelHeight] = React.useState<number | 'auto'>(
    'auto'
  );

  React.useEffect(() => {
    const el = tabContentRef.current;
    if (!el) return;

    const updateHeight = () => {
      const next = el.getBoundingClientRect().height;
      if (next > 0) {
        setTabPanelHeight(next);
      }
    };

    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab]);
  const [cvFile, setCvFile] = React.useState<File | null>(null);
  const [cvError, setCvError] = React.useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState<number>(0);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submittedResult, setSubmittedResult] =
    React.useState<JobApplicationResponse | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    setError,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      currentLocation: '',
      yearsOfExperience: '',
      customExperience: '',
      noticePeriod: '',
      customNoticePeriod: '',
      coverLetter: '',
    },
  });

  const yearsOfExperience = watch('yearsOfExperience') ?? '';
  const noticePeriod = watch('noticePeriod') ?? '';
  const coverLetter = watch('coverLetter') ?? '';

  const handleCvSelection = (file: File | null) => {
    setCvError(null);
    if (!file) {
      setCvFile(null);
      return;
    }

    const validExt = ALLOWED_CV_EXTENSIONS.test(file.name);
    const validMime = !file.type || ALLOWED_CV_MIMES.has(file.type);

    if (!validExt || !validMime) {
      setCvFile(null);
      setCvError(
        'Unsupported format. Please upload a PDF, DOC, or DOCX resume.'
      );
      return;
    }

    if (file.size > MAX_CV_BYTES) {
      setCvFile(null);
      setCvError('File exceeds the 10 MB limit. Please choose a smaller file.');
      return;
    }

    setCvFile(file);
  };

  const handleExplicitReset = () => {
    reset();
    setCvFile(null);
    setCvError(null);
    setSubmitError(null);
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = async (values: ApplicationFormValues) => {
    if (isSubmitting || submittedResult) return;
    setSubmitError(null);

    if (!cvFile) {
      setCvError('Please upload your CV or resume (PDF, DOC, or DOCX).');
      return;
    }

    const fullPhone = values.phoneNumber.trim();

    const resolvedExp =
      values.yearsOfExperience === 'Other'
        ? (values.customExperience || '').trim()
        : values.yearsOfExperience || '';
    const resolvedNotice =
      values.noticePeriod === 'Other'
        ? (values.customNoticePeriod || '').trim()
        : values.noticePeriod || '';

    const formData = new FormData();
    formData.append('job_id', String(job.id));
    formData.append('full_name', values.fullName.trim());
    formData.append('email', values.email.trim());
    formData.append('phone', fullPhone);
    formData.append('current_location', values.currentLocation.trim());
    if (resolvedExp) formData.append('years_of_experience', resolvedExp);
    if (resolvedNotice) formData.append('notice_period', resolvedNotice);
    if (values.coverLetter?.trim()) {
      formData.append('cover_letter', values.coverLetter.trim());
    }
    formData.append('cv_file', cvFile);

    setIsSubmitting(true);
    setUploadProgress(5);

    const result = await submitJobApplication(formData, (pct) => {
      setUploadProgress(pct);
    });

    setIsSubmitting(false);

    if (result.ok && result.data) {
      setUploadProgress(100);
      setSubmittedResult(result.data);
      reset();
      setCvFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setUploadProgress(0);
    setSubmitError(
      result.errorMessage ||
        'Unable to submit your application. Please check your details and try again.'
    );

    if (result.fieldErrors) {
      if (result.fieldErrors.full_name?.[0]) {
        setError('fullName', { message: result.fieldErrors.full_name[0] });
      }
      if (result.fieldErrors.email?.[0]) {
        setError('email', { message: result.fieldErrors.email[0] });
      }
      if (result.fieldErrors.phone?.[0]) {
        setError('phoneNumber', { message: result.fieldErrors.phone[0] });
      }
      if (result.fieldErrors.current_location?.[0]) {
        setError('currentLocation', {
          message: result.fieldErrors.current_location[0],
        });
      }
      if (result.fieldErrors.cv_file?.[0]) {
        setCvError(result.fieldErrors.cv_file[0]);
      }
    }
  };

  return (
    <article className="relative isolate overflow-hidden bg-[#F7F5F0] text-[#212121] transition-colors duration-300 dark:bg-[#080909] dark:text-[#F4F1EA]">
      {/* Subtle Atmospheric Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[420px] select-none overflow-hidden"
      >
        <ThemeImage
          lightSrc="/images/gallery/gallery-hero-bg-light.webp"
          darkSrc="/images/gallery/gallery-hero-bg-dark.webp"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-center opacity-60 dark:opacity-70"
        />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F7F5F0] via-[#F7F5F0]/75 to-transparent dark:from-[#080909] dark:via-[#080909]/80" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#F7F5F0] via-[#F7F5F0]/65 to-transparent dark:from-[#080909] dark:via-[#080909]/70" />
      </div>

      {/* Compact Editorial Role Header */}
      <header className="relative z-10 mx-auto max-w-7xl px-4 pt-[74px] pb-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-[12px] font-medium text-[#4E5C54] dark:text-[#A4B3AA]"
            >
              <Link
                href="/ae"
                className="transition-colors hover:text-[#146736] dark:hover:text-[#6EE7A8]"
              >
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              <Link
                href="/ae/career"
                className="transition-colors hover:text-[#146736] dark:hover:text-[#6EE7A8]"
              >
                Career
              </Link>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              <span
                aria-current="page"
                className="truncate font-semibold text-[#146736] dark:text-[#6EE7A8]"
              >
                {job.title}
              </span>
            </nav>

            {job.is_new ? (
              <span className="inline-flex items-center rounded-full border border-[#146736]/20 bg-[#146736]/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#146736]/30 dark:text-[#6EE7A8]">
                New
              </span>
            ) : null}
            {job.is_featured ? (
              <span className="inline-flex items-center rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#8A6924] dark:border-[#C9A45C]/35 dark:bg-[#C9A45C]/20 dark:text-[#E5C98B]">
                Featured
              </span>
            ) : null}
          </div>

          <Link
            href="/ae/career#current-opportunities"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#146736] transition-colors hover:underline dark:text-[#6EE7A8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Open Positions</span>
          </Link>
        </div>

        <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
          <h1 className="font-serif text-[1.6rem] font-semibold leading-[1.1] tracking-[-0.02em] text-[#18261E] dark:text-[#F4F1EA] sm:text-[1.85rem] lg:text-[2rem]">
            {renderHeadingWithLastAccent(job.title, 'emerald')}
          </h1>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[12px] font-medium text-[#3D4B43] dark:text-[#B4BEB7]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]"
                aria-hidden="true"
              />
              <span>{job.location}</span>
            </span>
            <span aria-hidden="true" className="opacity-40">
              •
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BarChart3
                className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]"
                aria-hidden="true"
              />
              <span>{job.department}</span>
            </span>
            <span aria-hidden="true" className="opacity-40">
              •
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Briefcase
                className="h-3.5 w-3.5 text-[#146736] dark:text-[#6EE7A8]"
                aria-hidden="true"
              />
              <span>{job.employment_type_label || job.employment_type}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Two Parallel Panels (50% Left Tabbed Job Details | 50% Right Always-Visible Application Form) */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8 lg:pb-8">
        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-2 lg:gap-6">
          {/* LEFT PANEL (50%) — Content-Sized Tab-Based Job Details */}
          <section
            aria-label="Job details"
            className="service-item-liquid-glass relative flex flex-col overflow-hidden rounded-[20px] border border-[#146736]/12 p-4 dark:border-white/10 sm:p-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent opacity-85 dark:via-white/25"
            />

            {/* Segmented Tab Control — Exactly 4 Tabs */}
            <div
              role="tablist"
              aria-label="Job detail sections"
              className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#146736]/12 bg-[#EFECE4]/70 p-1.5 dark:border-white/10 dark:bg-white/[0.04] xl:grid-cols-4"
            >
              {ROLE_TABS.map((tab) => {
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    id={`role-tab-${tab.key}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`role-tabpanel-${tab.key}`}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'cursor-pointer rounded-xl px-2.5 py-2 text-center text-[12px] font-semibold leading-tight transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#146736]/40',
                      isSelected
                        ? 'bg-[#146736] text-white shadow-[0_6px_16px_-4px_rgba(20,103,54,0.45)] dark:bg-[#20B765]'
                        : 'text-[#2B3830] hover:bg-[#146736]/10 hover:text-[#146736] dark:text-[#D2DDD6] dark:hover:bg-white/10 dark:hover:text-white'
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Active Tab Panel (Smooth Height & Content Transition) */}
            <motion.div
              initial={false}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { height: tabPanelHeight }
              }
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              className="mt-4 overflow-hidden"
            >
              <div ref={tabContentRef}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeTab}
                    id={`role-tabpanel-${activeTab}`}
                    role="tabpanel"
                    aria-labelledby={`role-tab-${activeTab}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 4 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
                  >
              {activeTab === 'about' ? (
                <div className="space-y-4">
                  <h2 className="font-serif text-[1.35rem] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    About the Role
                  </h2>

                  {job.summary ? (
                    <p className="text-[14.5px] font-medium leading-[1.65] text-[#2B3830] dark:text-[#DDE6E0]">
                      {job.summary}
                    </p>
                  ) : null}

                  {job.description ? (
                    <p className="whitespace-pre-line text-[14px] leading-[1.7] text-[#3F4D45] dark:text-[#B9C4BD]">
                      {job.description}
                    </p>
                  ) : !job.summary ? (
                    <p className="text-[14px] text-[#5B6B61] dark:text-[#8DA095]">
                      Detailed overview for this role is available upon enquiry.
                    </p>
                  ) : null}

                  {job.benefits.length > 0 ? (
                    <div className="border-t border-[#146736]/10 pt-4 dark:border-white/10">
                      <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#146736] dark:text-[#6EE7A8]">
                        Benefits
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {job.benefits.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-[13.5px] leading-[1.6] text-[#3F4D45] dark:text-[#C1C8C1]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#146736] dark:text-[#2EB04B]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {job.additional_info?.trim() ? (
                    <div className="rounded-xl border border-[#C9A45C]/30 bg-[#C9A45C]/[0.08] px-4 py-3 text-[13px] leading-relaxed text-[#5C491D] dark:border-[#C9A45C]/25 dark:text-[#E5C98B]">
                      {job.additional_info}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {activeTab === 'responsibilities' ? (
                <div className="space-y-4">
                  <h2 className="font-serif text-[1.35rem] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    Key Responsibilities
                  </h2>
                  {job.responsibilities.length > 0 ? (
                    <ul className="space-y-2.5">
                      {job.responsibilities.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[14px] leading-[1.62] text-[#3F4D45] dark:text-[#C1C8C1]"
                        >
                          <CheckCircle2
                            className="mt-1 h-4 w-4 shrink-0 text-[#146736] dark:text-[#2EB04B]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[14px] text-[#5B6B61] dark:text-[#8DA095]">
                      Specific responsibilities will be shared with shortlisted
                      candidates during the interview process.
                    </p>
                  )}
                </div>
              ) : null}

              {activeTab === 'requirements' ? (
                <div className="space-y-4">
                  <h2 className="font-serif text-[1.35rem] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    Requirements &amp; Qualifications
                  </h2>
                  {job.qualifications.length > 0 ? (
                    <ul className="space-y-2.5">
                      {job.qualifications.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[14px] leading-[1.62] text-[#3F4D45] dark:text-[#C1C8C1]"
                        >
                          <CheckCircle2
                            className="mt-1 h-4 w-4 shrink-0 text-[#146736] dark:text-[#2EB04B]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[14px] text-[#5B6B61] dark:text-[#8DA095]">
                      No additional qualification criteria specified in the CMS
                      for this opening.
                    </p>
                  )}
                </div>
              ) : null}

              {activeTab === 'skills' ? (
                <div className="space-y-5">
                  <h2 className="font-serif text-[1.35rem] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                    Skills &amp; Experience
                  </h2>

                  {job.skills.length > 0 ? (
                    <div>
                      <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#146736] dark:text-[#6EE7A8]">
                        Required Skills
                      </h3>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {job.skills.map((skill) => (
                          <span
                            key={skill}
                            className="category-control-liquid-glass inline-flex items-center rounded-full border border-[#146736]/15 px-3.5 py-1 text-[12.5px] font-medium text-[#18261E] dark:border-white/15 dark:text-[#E2ECE6]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {job.experience_requirements?.trim() ? (
                    <div
                      className={cn(
                        job.skills.length > 0 &&
                          'border-t border-[#146736]/10 pt-4 dark:border-white/10'
                      )}
                    >
                      <h3 className="text-[12px] font-bold uppercase tracking-wider text-[#146736] dark:text-[#6EE7A8]">
                        Experience Requirements
                      </h3>
                      <p className="mt-2 flex items-start gap-2.5 text-[14px] leading-[1.65] text-[#3F4D45] dark:text-[#C1C8C1]">
                        <Clock
                          className="mt-1 h-4 w-4 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
                          aria-hidden="true"
                        />
                        <span>{job.experience_requirements}</span>
                      </p>
                    </div>
                  ) : null}

                  {job.skills.length === 0 &&
                  !job.experience_requirements?.trim() ? (
                    <p className="text-[14px] text-[#5B6B61] dark:text-[#8DA095]">
                      Skill and experience preferences will be discussed during
                      candidate screening.
                    </p>
                  ) : null}
                </div>
              ) : null}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </section>

          {/* RIGHT PANEL (50%) — Permanently Visible Deep Emerald Application Form */}
          <section
            aria-labelledby="apply-panel-heading"
            className="relative isolate flex h-full flex-col overflow-hidden rounded-[20px] border border-[#146736]/25 bg-gradient-to-br from-[#0F4A28] via-[#12562F] to-[#0A341C] p-3.5 text-white shadow-[0_24px_55px_-18px_rgba(10,45,24,0.45),inset_0_1px_0_rgba(255,255,255,0.2)] sm:p-4"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(ellipse_90%_80%_at_50%_0%,rgba(201,164,92,0.16),transparent_70%)]"
            />

            {submittedResult ? (
              <div className="relative py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-[#86EFAC]">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2
                  id="apply-panel-heading"
                  className="mt-4 font-serif text-[1.6rem] font-semibold text-white"
                >
                  Application Submitted
                </h2>
                <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-relaxed text-white/85">
                  Thank you for applying for{' '}
                  <strong className="font-semibold text-white">
                    {submittedResult.job_title}
                  </strong>
                  . Our recruitment team has received your CV and will review
                  your profile shortly.
                </p>

                <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-[#E5C98B]/40 bg-white/10 px-4 py-1.5 text-[12.5px] font-semibold text-[#F4DFA8]">
                  <span>Reference:</span>
                  <span className="font-mono">
                    {submittedResult.reference_code}
                  </span>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <LiquidButton
                    variant="glass"
                    size="sm"
                    asChild
                    className="h-9 border-white/25 bg-white/15 px-5 text-[12.5px] font-semibold text-white hover:bg-white/20"
                  >
                    <Link href="/ae/career#current-opportunities">
                      <span>Browse More Openings</span>
                    </Link>
                  </LiquidButton>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="relative space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/15 pb-2">
                  <div>
                    <h2
                      id="apply-panel-heading"
                      className="font-serif text-[1.2rem] font-semibold text-white"
                    >
                      Apply for This Position
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-white/80">
                      Submit your application for{' '}
                      <span className="font-semibold text-[#F4DFA8]">
                        {job.title}
                      </span>{' '}
                      <span className="text-white/65">(ID #{job.id})</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExplicitReset}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11.5px] font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Clear Form</span>
                  </button>
                </div>

                {submitError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-[#F5C36A]/50 bg-[#5C1A1B]/65 px-3.5 py-2.5 text-[12.5px] text-[#FFE5E5]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#F5C36A]"
                      aria-hidden="true"
                    />
                    <span>{submitError}</span>
                  </div>
                ) : null}

                {/* Row 1: Full Name & Email */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apply-full-name"
                      className="mb-1 block text-[12px] font-semibold text-white/90"
                    >
                      Full Name <span className="text-[#F5C36A]">*</span>
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
                        aria-hidden="true"
                      />
                      <input
                        id="apply-full-name"
                        type="text"
                        placeholder="Enter your full name"
                        {...register('fullName')}
                        className={cn(
                          'h-9 w-full rounded-lg border bg-white/95 pl-9 pr-3 text-[12.5px] font-medium text-[#16221B] placeholder:text-[#6B7870] focus:border-[#D9BA73] focus:outline-none focus:ring-2 focus:ring-[#D9BA73]/30 dark:bg-[#0D2116]/90 dark:text-[#F4F1EA]',
                          errors.fullName
                            ? 'border-[#F5C36A]'
                            : 'border-white/25'
                        )}
                      />
                    </div>
                    {errors.fullName ? (
                      <p className="mt-1 text-[11.5px] text-[#F5C36A]">
                        {errors.fullName.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="apply-email"
                      className="mb-1 block text-[12px] font-semibold text-white/90"
                    >
                      Email Address <span className="text-[#F5C36A]">*</span>
                    </label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
                        aria-hidden="true"
                      />
                      <input
                        id="apply-email"
                        type="email"
                        placeholder="name@example.com"
                        {...register('email')}
                        className={cn(
                          'h-9 w-full rounded-lg border bg-white/95 pl-9 pr-3 text-[12.5px] font-medium text-[#16221B] placeholder:text-[#6B7870] focus:border-[#D9BA73] focus:outline-none focus:ring-2 focus:ring-[#D9BA73]/30 dark:bg-[#0D2116]/90 dark:text-[#F4F1EA]',
                          errors.email ? 'border-[#F5C36A]' : 'border-white/25'
                        )}
                      />
                    </div>
                    {errors.email ? (
                      <p className="mt-1 text-[11.5px] text-[#F5C36A]">
                        {errors.email.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Row 2: Phone Number + Current Location */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apply-phone"
                      className="mb-1 block text-[12px] font-semibold text-white/90"
                    >
                      Phone Number <span className="text-[#F5C36A]">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
                        aria-hidden="true"
                      />
                      <input
                        id="apply-phone"
                        type="tel"
                        placeholder="+971 50 123 4567"
                        {...register('phoneNumber')}
                        className={cn(
                          'h-9 w-full rounded-lg border bg-white/95 pl-9 pr-3 text-[12.5px] font-medium text-[#16221B] placeholder:text-[#6B7870] focus:border-[#D9BA73] focus:outline-none focus:ring-2 focus:ring-[#D9BA73]/30 dark:bg-[#0D2116]/90 dark:text-[#F4F1EA]',
                          errors.phoneNumber
                            ? 'border-[#F5C36A]'
                            : 'border-white/25'
                        )}
                      />
                    </div>
                    {errors.phoneNumber ? (
                      <p className="mt-1 text-[11.5px] text-[#F5C36A]">
                        {errors.phoneNumber.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="apply-location"
                      className="mb-1 block text-[12px] font-semibold text-white/90"
                    >
                      Current Location <span className="text-[#F5C36A]">*</span>
                    </label>
                    <div className="relative">
                      <MapPin
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B61]"
                        aria-hidden="true"
                      />
                      <input
                        id="apply-location"
                        type="text"
                        placeholder="e.g. Dubai, UAE"
                        {...register('currentLocation')}
                        className={cn(
                          'h-9 w-full rounded-lg border bg-white/95 pl-9 pr-3 text-[12.5px] font-medium text-[#16221B] placeholder:text-[#6B7870] focus:border-[#D9BA73] focus:outline-none focus:ring-2 focus:ring-[#D9BA73]/30 dark:bg-[#0D2116]/90 dark:text-[#F4F1EA]',
                          errors.currentLocation
                            ? 'border-[#F5C36A]'
                            : 'border-white/25'
                        )}
                      />
                    </div>
                    {errors.currentLocation ? (
                      <p className="mt-1 text-[11.5px] text-[#F5C36A]">
                        {errors.currentLocation.message}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Row 3: Years of Experience & Notice Period */}
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <div>
                    <label
                      htmlFor="apply-experience"
                      className="mb-1 block text-[12px] font-semibold text-white/90"
                    >
                      Years of Experience
                    </label>
                    <GlassOptionSelect
                      id="apply-experience"
                      value={yearsOfExperience}
                      placeholder="Select experience"
                      options={EXPERIENCE_OPTIONS.map((v) => ({
                        value: v,
                        label: v,
                      }))}
                      icon={Briefcase}
                      onChange={(val) => setValue('yearsOfExperience', val)}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                    {yearsOfExperience === 'Other' ? (
                      <input
                        type="text"
                        placeholder="Specify experience"
                        {...register('customExperience')}
                        className="mt-2 h-9 w-full rounded-lg border border-white/25 bg-white/95 px-3 text-[12px] font-medium text-[#16221B] placeholder:text-[#6B7870] focus:border-[#D9BA73] focus:outline-none"
                      />
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="apply-notice-period"
                      className="mb-1 block text-[12px] font-semibold text-white/90"
                    >
                      Notice Period
                    </label>
                    <GlassOptionSelect
                      id="apply-notice-period"
                      value={noticePeriod}
                      placeholder="Select notice period"
                      options={NOTICE_PERIOD_OPTIONS.map((v) => ({
                        value: v,
                        label: v,
                      }))}
                      icon={Clock}
                      onChange={(val) => setValue('noticePeriod', val)}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                    {noticePeriod === 'Other' ? (
                      <input
                        type="text"
                        placeholder="Specify notice period"
                        {...register('customNoticePeriod')}
                        className="mt-2 h-9 w-full rounded-lg border border-white/25 bg-white/95 px-3 text-[12px] font-medium text-[#16221B] placeholder:text-[#6B7870] focus:border-[#D9BA73] focus:outline-none"
                      />
                    ) : null}
                  </div>
                </div>

                {/* Cover Letter */}
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="apply-cover-letter"
                      className="text-[12px] font-semibold text-white/90"
                    >
                      Cover Letter (Optional)
                    </label>
                    <span className="text-[11px] text-white/65">
                      {coverLetter.length} / 2000
                    </span>
                  </div>
                  <textarea
                    id="apply-cover-letter"
                    rows={1}
                    maxLength={2000}
                    placeholder="Share a brief note on your relevant UAE experience and interest in this role..."
                    {...register('coverLetter')}
                    className="w-full rounded-lg border border-white/25 bg-white/95 px-3 py-2 text-[12.5px] font-medium text-[#16221B] placeholder:text-[#6B7870] focus:border-[#D9BA73] focus:outline-none focus:ring-2 focus:ring-[#D9BA73]/30 dark:bg-[#0D2116]/90 dark:text-[#F4F1EA]"
                  />
                  {errors.coverLetter ? (
                    <p className="mt-1 text-[11.5px] text-[#F5C36A]">
                      {errors.coverLetter.message}
                    </p>
                  ) : null}
                </div>

                {/* Required CV / Resume Upload */}
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-white/90">
                    CV / Resume <span className="text-[#F5C36A]">*</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(e) =>
                      handleCvSelection(e.target.files?.[0] ?? null)
                    }
                    className="sr-only"
                    aria-label="Upload CV or resume"
                  />

                  {!cvFile ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        'flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed bg-white/[0.08] px-4 py-2 text-left transition-colors hover:bg-white/[0.13] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9BA73]',
                        cvError ? 'border-[#F5C36A]' : 'border-white/30'
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[#E5C98B]">
                          <FileUp className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-[12.5px] font-semibold text-white">
                            Upload CV / Resume
                          </span>
                          <span className="block text-[11px] text-white/70">
                            PDF, DOC, or DOCX (Max 10 MB)
                          </span>
                        </span>
                      </span>
                      <span className="rounded-lg border border-white/25 bg-white/15 px-3 py-1 text-[11.5px] font-semibold text-white">
                        Choose File
                      </span>
                    </button>
                  ) : (
                    <div className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <FileText
                            className="h-4 w-4 shrink-0 text-[#E5C98B]"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-semibold text-white">
                              {cvFile.name}
                            </p>
                            <p className="text-[11px] text-white/75">
                              {formatBytes(cvFile.size)}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => fileInputRef.current?.click()}
                            aria-label="Replace CV file"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2 py-1 text-[11px] font-medium text-white transition-colors hover:bg-white/20 disabled:opacity-50"
                          >
                            <RefreshCw
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                            <span>Replace</span>
                          </button>
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => {
                              setCvFile(null);
                              if (fileInputRef.current) {
                                fileInputRef.current.value = '';
                              }
                            }}
                            aria-label="Remove CV file"
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2 py-1 text-[11px] font-medium text-[#FFD0D0] transition-colors hover:bg-white/20 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      {isSubmitting && uploadProgress > 0 ? (
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-[11px] text-white/80">
                            <span>Uploading CV...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full bg-[#6EE7A8] transition-all duration-200"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {cvError ? (
                    <p className="mt-1 text-[11.5px] text-[#F5C36A]">
                      {cvError}
                    </p>
                  ) : null}
                </div>

                {/* Submit Button */}
                <div className="pt-1">
                  <LiquidButton
                    type="submit"
                    variant="glass"
                    size="default"
                    disabled={isSubmitting}
                    className="h-9 w-full border-white/30 bg-white text-[13px] font-bold text-[#146736] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.35)] hover:bg-[#F7F5F0] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Application</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </LiquidButton>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
