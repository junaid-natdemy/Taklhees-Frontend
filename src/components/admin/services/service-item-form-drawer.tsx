'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Check,
  ClipboardPaste,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import { GalleryImageCropper } from '@/components/admin/gallery/gallery-image-cropper';
import { useServiceMutations } from '@/hooks/useServices';
import { getApiErrorMessage } from '@/lib/axios';
import type {
  ServiceProcessStep,
  ServiceRequirementDoc,
} from '@/lib/api/services';
import {
  UAE_AUTHORITY_PRESETS,
  UAE_DOCUMENT_PRESETS,
  type AdminServiceCategory,
  type AdminServiceItem,
  type AdminServiceItemPayload,
} from '@/types/service.types';
import { cn } from '@/lib/utils';

const SERVICE_LIMITS = {
  title: 80,
  authority: 60,
  summary: 280,
  bullet: 120,
  docName: 120,
  docNote: 140,
  stepTitle: 80,
  stepDesc: 220,
} as const;

const serviceItemSchema = z.object({
  category: z.number().int().min(1, 'Please select a service category.'),
  sequence_number: z.number().int().min(1).max(999),
  title: z
    .string()
    .trim()
    .min(2, 'Service title is required.')
    .max(SERVICE_LIMITS.title, `Keep title under ${SERVICE_LIMITS.title} characters.`),
  slug: z.string().trim().max(160).optional(),
  authority: z
    .string()
    .trim()
    .max(SERVICE_LIMITS.authority, `Keep authority under ${SERVICE_LIMITS.authority} characters.`)
    .optional(),
  summary: z
    .string()
    .trim()
    .max(SERVICE_LIMITS.summary, `Keep summary under ${SERVICE_LIMITS.summary} characters.`)
    .optional(),
  is_featured: z.boolean(),
  is_published: z.boolean(),
});

type ServiceItemFormValues = z.infer<typeof serviceItemSchema>;

function SimpleBulletBuilder({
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
    <div className="space-y-2.5">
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
          className="inline-flex items-center gap-1 rounded-full border border-[#C9A45C]/35 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#146736] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#6EE7A8]"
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
            placeholder="Paste items (one per line)..."
            className="w-full rounded-xl border border-[#C9A45C]/30 bg-white px-3 py-2 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0D1310] dark:text-[#F4F1EA]"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleBulkImport}
              className="admin-liquid-btn-emerald rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold"
            >
              Add Lines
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
          maxLength={SERVICE_LIMITS.bullet}
          className="h-10 flex-1 rounded-xl border border-[#C9A45C]/35 bg-white px-3.5 text-[13px] text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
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
              className="flex items-start justify-between gap-2 rounded-xl border border-[#146736]/12 bg-white/75 px-3 py-2 text-[12.5px] text-[#1F2722] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#E5EAE6]"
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

interface ServiceItemFormDrawerProps {
  open: boolean;
  service: AdminServiceItem | null;
  categories: AdminServiceCategory[];
  defaultCategoryId?: number;
  nextSequence: number;
  onClose: () => void;
}

export function ServiceItemFormDrawer({
  open,
  service,
  categories,
  defaultCategoryId,
  nextSequence,
  onClose,
}: ServiceItemFormDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const { createService, updateService } = useServiceMutations();

  const [deliverables, setDeliverables] = React.useState<string[]>([]);
  const [requiredDocs, setRequiredDocs] = React.useState<
    ServiceRequirementDoc[]
  >([]);
  const [eligibility, setEligibility] = React.useState<string[]>([]);
  const [processSteps, setProcessSteps] = React.useState<ServiceProcessStep[]>(
    []
  );

  // Draft states for Required Document & Process Step rows
  const [docName, setDocName] = React.useState('');
  const [docNote, setDocNote] = React.useState('');
  const [docMandatory, setDocMandatory] = React.useState(true);
  const [stepTitle, setStepTitle] = React.useState('');
  const [stepDesc, setStepDesc] = React.useState('');
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [cropTarget, setCropTarget] = React.useState<{
    src: string;
    fileName: string;
  } | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = React.useState<string | null>(
    null
  );
  const [removeExistingImage, setRemoveExistingImage] = React.useState(false);

  const [serverError, setServerError] = React.useState<string | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const headingId = React.useId();

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const fallbackCategoryId = defaultCategoryId || categories[0]?.id || 1;

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ServiceItemFormValues>({
    resolver: zodResolver(serviceItemSchema),
    defaultValues: {
      category: fallbackCategoryId,
      sequence_number: nextSequence,
      title: '',
      slug: '',
      authority: '',
      summary: '',
      is_featured: false,
      is_published: true,
    },
  });

  const currentTitle = watch('title') || '';
  const currentAuthority = watch('authority') || '';
  const currentSummary = watch('summary') || '';

  React.useEffect(() => {
    if (!open) return;
    setServerError(null);
    if (service) {
      reset({
        category: service.category,
        sequence_number: service.sequence_number || 1,
        title: service.title,
        slug: service.slug,
        authority: service.authority || '',
        summary: service.summary || '',
        is_featured: Boolean(service.is_featured),
        is_published: service.is_published,
      });
      setDeliverables(service.deliverables ?? []);
      setRequiredDocs(service.required_documents ?? []);
      setEligibility(service.eligibility_criteria ?? []);
      setProcessSteps(service.process_steps ?? []);
      setImageFile(null);
      setImagePreviewUrl(service.image || service.thumbnail || null);
      setRemoveExistingImage(false);
    } else {
      reset({
        category: fallbackCategoryId,
        sequence_number: nextSequence,
        title: '',
        slug: '',
        authority: '',
        summary: '',
        is_featured: false,
        is_published: true,
      });
      setDeliverables([]);
      setRequiredDocs([]);
      setEligibility([]);
      setProcessSteps([]);
      setImageFile(null);
      setImagePreviewUrl(null);
      setRemoveExistingImage(false);
    }
  }, [open, service, fallbackCategoryId, nextSequence, reset]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const addRequiredDoc = (doc: ServiceRequirementDoc) => {
    const cleanedName = doc.name.trim();
    if (!cleanedName) return;
    if (requiredDocs.some((d) => d.name.toLowerCase() === cleanedName.toLowerCase())) {
      return;
    }
    setRequiredDocs((prev) => [
      ...prev,
      {
        name: cleanedName,
        mandatory: doc.mandatory ?? true,
        note: doc.note?.trim() ?? '',
      },
    ]);
  };

  const addProcessStep = () => {
    const cleanedTitle = stepTitle.trim();
    if (!cleanedTitle) return;
    setProcessSteps((prev) => [
      ...prev,
      { title: cleanedTitle, description: stepDesc.trim() },
    ]);
    setStepTitle('');
    setStepDesc('');
  };

  const onSubmit = async (values: ServiceItemFormValues) => {
    setServerError(null);
    const payload: AdminServiceItemPayload = {
      category: values.category,
      sequence_number: values.sequence_number,
      title: values.title,
      slug: values.slug?.trim() || undefined,
      authority: values.authority?.trim() || '',
      summary: values.summary?.trim() || '',
      deliverables,
      required_documents: requiredDocs,
      eligibility_criteria: eligibility,
      process_steps: processSteps,
      image_file: imageFile,
      ...(removeExistingImage && !imageFile ? { image: null } : {}),
      is_featured: values.is_featured,
      is_published: values.is_published,
    };

    try {
      if (service) {
        await updateService.mutateAsync({ id: service.id, payload });
      } else {
        await createService.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      setServerError(
        getApiErrorMessage(error, 'Could not save service. Please check fields.')
      );
    }
  };

  if (!mounted) return null;

  const categoryOptions = categories.map((c) => ({
    value: String(c.id),
    label: c.name,
  }));

  return createPortal(
    <AnimatePresence>
      {open ? (
        <m.div
          key="service-item-drawer-root"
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
                  UAE Services Management
                </p>
                <h3
                  id={headingId}
                  className="mt-0.5 font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]"
                >
                  {service ? `Edit: ${service.title}` : 'Add New UAE Service'}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close service drawer"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A45C]/25 bg-white/80 text-[#3F4D44] transition hover:bg-white dark:border-white/15 dark:bg-white/[0.06] dark:text-[#D5DDD7]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
                {serverError ? (
                  <div className="rounded-xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-3 text-[12.5px] font-medium text-[#991B1B] dark:text-[#FCA5A5]">
                    {serverError}
                  </div>
                ) : null}

                {/* 1. Identity */}
                <div className="space-y-5 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                    1. Service Identity
                  </h4>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="svc-category"
                        className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Service Category *
                      </label>
                      <Controller
                        control={control}
                        name="category"
                        render={({ field }) => (
                          <LiquidSelect
                            id="svc-category"
                            value={String(field.value)}
                            onChange={(val) => field.onChange(Number(val))}
                            options={categoryOptions}
                          />
                        )}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="svc-sequence"
                        className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Order *
                      </label>
                      <input
                        id="svc-sequence"
                        type="number"
                        min={1}
                        {...register('sequence_number', {
                          valueAsNumber: true,
                        })}
                        className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="svc-title"
                        className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Service Title *
                      </label>
                      <span className="text-[11px] font-medium text-[#6B786F]">
                        {currentTitle.length} / {SERVICE_LIMITS.title}
                      </span>
                    </div>
                    <input
                      id="svc-title"
                      type="text"
                      maxLength={SERVICE_LIMITS.title}
                      {...register('title')}
                      placeholder="e.g. Trade, Commercial & Industrial Licenses"
                      className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                    {errors.title ? (
                      <p className="mt-1 text-[11.5px] text-[#C2242B]">
                        {errors.title.message}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="svc-authority"
                        className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Issuing Authority
                      </label>
                      <span className="text-[11px] font-medium text-[#6B786F]">
                        {currentAuthority.length} / {SERVICE_LIMITS.authority}
                      </span>
                    </div>
                    <input
                      id="svc-authority"
                      type="text"
                      maxLength={SERVICE_LIMITS.authority}
                      {...register('authority')}
                      placeholder="e.g. ADDED / DED"
                      className="h-11 w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 text-[13.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                    {errors.authority ? (
                      <p className="mt-1 text-[11.5px] text-[#C2242B]">
                        {errors.authority.message}
                      </p>
                    ) : null}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {UAE_AUTHORITY_PRESETS.map((auth) => (
                        <button
                          key={auth}
                          type="button"
                          onClick={() =>
                            setValue('authority', auth, { shouldValidate: true })
                          }
                          className={cn(
                            'rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                            currentAuthority === auth
                              ? 'border-[#146736] bg-[#146736] text-white'
                              : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] hover:border-[#146736]/50 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                          )}
                        >
                          {auth}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="svc-summary"
                        className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]"
                      >
                        Service Summary
                      </label>
                      <span className="text-[11px] font-medium text-[#6B786F]">
                        {currentSummary.length} / {SERVICE_LIMITS.summary}
                      </span>
                    </div>
                    <textarea
                      id="svc-summary"
                      rows={3}
                      maxLength={SERVICE_LIMITS.summary}
                      {...register('summary')}
                      placeholder="Concise overview of scope, compliance, and regulatory support..."
                      className="w-full rounded-xl border border-[#C9A45C]/35 bg-white px-4 py-3 text-[13px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                    {errors.summary ? (
                      <p className="mt-1 text-[11.5px] text-[#C2242B]">
                        {errors.summary.message}
                      </p>
                    ) : null}
                  </div>

                  {/* Service Hero Image Upload */}
                  <div>
                    <span className="mb-2 block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                      Service Hero Image (Optional)
                    </span>
                    <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#C9A45C]/40 bg-white/70 p-4 sm:flex-row sm:items-center dark:border-white/15 dark:bg-white/[0.02]">
                      <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-[#C9A45C]/25 bg-[#146736]/[0.05] dark:border-white/10">
                        {imagePreviewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imagePreviewUrl}
                            alt="Service hero preview"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center text-[#6B786F]">
                            <ImagePlus
                              className="h-5 w-5"
                              aria-hidden="true"
                            />
                            <span className="mt-1 text-[10px] font-medium">
                              Default Visual
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-2">
                        <p className="text-[11.5px] text-[#55635A] dark:text-[#98A69C]">
                          Shown on the service detail hero. Leave empty to use
                          the category&apos;s curated UAE visual automatically.
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#146736]/30 bg-[#146736]/10 px-3.5 text-[12px] font-semibold text-[#146736] transition hover:bg-[#146736]/15 dark:border-[#2EB04B]/30 dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {imagePreviewUrl ? 'Change Image' : 'Upload Image'}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                if (!file) return;
                                setCropTarget({
                                  src: URL.createObjectURL(file),
                                  fileName: file.name,
                                });
                              }}
                            />
                          </label>
                          {imagePreviewUrl ? (
                            <button
                              type="button"
                              onClick={() => {
                                setImageFile(null);
                                setImagePreviewUrl(null);
                                setRemoveExistingImage(true);
                              }}
                              className="inline-flex h-9 items-center gap-1 rounded-full border border-[#C2242B]/25 px-3 text-[12px] font-semibold text-[#C2242B] transition hover:bg-[#C2242B]/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Deliverables / Scope */}
                <div className="space-y-4 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                    2. Deliverables &amp; Included Scope
                  </h4>
                  <SimpleBulletBuilder
                    label="Included Deliverables"
                    hint="Shown as scope tags in the hero and included items."
                    items={deliverables}
                    placeholder="e.g. Initial Name & Activity Approval"
                    onChange={setDeliverables}
                  />
                </div>

                {/* 3. Required Documents */}
                <div className="space-y-4 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <div>
                    <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                      3. Required Documents
                    </h4>
                    <p className="mt-0.5 text-[11px] text-[#5B6860] dark:text-[#98A69C]">
                      Add documents with Mandatory/Optional badge and optional
                      notes.
                    </p>
                  </div>

                  {/* Quick-Add UAE Documents */}
                  <div className="flex flex-wrap gap-1.5">
                    {UAE_DOCUMENT_PRESETS.map((preset) => {
                      const exists = requiredDocs.some(
                        (d) =>
                          d.name.toLowerCase() === preset.name.toLowerCase()
                      );
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => addRequiredDoc(preset)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                            exists
                              ? 'border-[#146736] bg-[#146736]/12 text-[#146736] dark:text-[#6EE7A8]'
                              : 'border-[#C9A45C]/30 bg-white/80 text-[#3F4D44] hover:border-[#146736]/50 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#C5D0C9]'
                          )}
                        >
                          {exists ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Document Row */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      placeholder="Document name..."
                      className="h-10 rounded-xl border border-[#C9A45C]/35 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none sm:col-span-5 dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                    <input
                      type="text"
                      value={docNote}
                      onChange={(e) => setDocNote(e.target.value)}
                      placeholder="Optional note (e.g. Attested)"
                      className="h-10 rounded-xl border border-[#C9A45C]/35 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none sm:col-span-4 dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                    />
                    <div className="flex items-center gap-1.5 sm:col-span-3">
                      <button
                        type="button"
                        onClick={() => setDocMandatory((v) => !v)}
                        className={cn(
                          'h-10 flex-1 rounded-xl border px-2 text-[11px] font-semibold transition',
                          docMandatory
                            ? 'border-[#C9A45C] bg-[#C9A45C]/15 text-[#7B5B17] dark:text-[#F3D78F]'
                            : 'border-[#146736]/25 bg-[#146736]/10 text-[#146736] dark:text-[#6EE7A8]'
                        )}
                      >
                        {docMandatory ? 'Mandatory' : 'Optional'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!docName.trim()) return;
                          addRequiredDoc({
                            name: docName,
                            mandatory: docMandatory,
                            note: docNote,
                          });
                          setDocName('');
                          setDocNote('');
                        }}
                        aria-label="Add document"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#146736] text-white"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {requiredDocs.length > 0 ? (
                    <ul className="space-y-1.5">
                      {requiredDocs.map((doc, idx) => (
                        <li
                          key={`${idx}-${doc.name}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#146736]/12 bg-white/75 px-3 py-2 text-[12.5px] dark:border-white/10 dark:bg-white/[0.04]"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[#17221C] dark:text-[#F4F1EA]">
                              {doc.name}
                            </p>
                            {doc.note ? (
                              <p className="text-[11px] text-[#5B6860] dark:text-[#98A69C]">
                                {doc.note}
                              </p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setRequiredDocs((prev) =>
                                prev.map((d, i) =>
                                  i === idx
                                    ? { ...d, mandatory: !d.mandatory }
                                    : d
                                )
                              )
                            }
                            className={cn(
                              'shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold',
                              doc.mandatory
                                ? 'border border-[#C9A45C]/40 bg-[#FDF7E8] text-[#8A611C]'
                                : 'border border-[#146736]/20 bg-[#EDF7F0] text-[#146736]'
                            )}
                          >
                            {doc.mandatory ? 'Mandatory' : 'Optional'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setRequiredDocs((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label={`Remove ${doc.name}`}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#78827B] hover:bg-[#C2242B]/10 hover:text-[#C2242B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                {/* 4. Eligibility & Process Steps */}
                <div className="space-y-5 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <h4 className="text-[11.5px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:text-[#6EE7A8]">
                    4. Eligibility Criteria &amp; Process Steps
                  </h4>

                  <SimpleBulletBuilder
                    label="Eligibility Criteria"
                    hint="Displayed in the Eligibility tab on the service detail page."
                    items={eligibility}
                    placeholder="e.g. Valid UAE Trade License or Investor Passport"
                    onChange={setEligibility}
                  />

                  <div className="space-y-2.5 border-t border-[#C9A45C]/15 pt-4 dark:border-white/10">
                    <span className="block text-[12.5px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                      Process Steps
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <input
                        type="text"
                        value={stepTitle}
                        onChange={(e) => setStepTitle(e.target.value)}
                        placeholder="Step title (e.g. Document Review)"
                        className="h-10 rounded-xl border border-[#C9A45C]/35 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none sm:col-span-5 dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                      />
                      <input
                        type="text"
                        value={stepDesc}
                        onChange={(e) => setStepDesc(e.target.value)}
                        placeholder="Short description (optional)"
                        className="h-10 rounded-xl border border-[#C9A45C]/35 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none sm:col-span-5 dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                      />
                      <button
                        type="button"
                        onClick={addProcessStep}
                        className="inline-flex h-10 items-center justify-center gap-1 rounded-xl bg-[#146736] px-3 text-[12px] font-semibold text-white sm:col-span-2"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                    </div>

                    {processSteps.length > 0 ? (
                      <ol className="space-y-1.5">
                        {processSteps.map((st, idx) => (
                          <li
                            key={`${idx}-${st.title}`}
                            className="flex items-start justify-between gap-2 rounded-xl border border-[#146736]/12 bg-white/75 px-3 py-2 text-[12.5px] dark:border-white/10 dark:bg-white/[0.04]"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-[#17221C] dark:text-[#F4F1EA]">
                                <span className="mr-1.5 text-[#146736] dark:text-[#6EE7A8]">
                                  Step {idx + 1}:
                                </span>
                                {st.title}
                              </p>
                              {st.description ? (
                                <p className="text-[11.5px] text-[#5B6860] dark:text-[#98A69C]">
                                  {st.description}
                                </p>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setProcessSteps((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              aria-label={`Remove step ${idx + 1}`}
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[#78827B] hover:bg-[#C2242B]/10 hover:text-[#C2242B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ol>
                    ) : null}
                  </div>
                </div>

                {/* 5. Visibility & Optional Slug */}
                <div className="space-y-3 rounded-2xl border border-[#C9A45C]/25 bg-white/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#C9A45C]/30 bg-[#FAF6EC]/80 px-4 py-3 dark:border-[#C9A45C]/20 dark:bg-white/[0.04]">
                    <div>
                      <span className="block text-[13px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                        Show on Home Page (Max 4)
                      </span>
                      <span className="text-[11px] text-[#5B6860] dark:text-[#98A69C]">
                        Pin this service in the 4-card showcase on /ae
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      {...register('is_featured')}
                      className="h-4 w-4 accent-[#C9A45C]"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#146736]/15 bg-white/90 px-4 py-3 dark:border-white/10 dark:bg-white/[0.04]">
                    <div>
                      <span className="block text-[13px] font-semibold text-[#18261E] dark:text-[#F4F1EA]">
                        Publish Live on Website
                      </span>
                      <span className="text-[11px] text-[#5B6860] dark:text-[#98A69C]">
                        Immediately visible under /ae/services
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      {...register('is_published')}
                      className="h-4 w-4 accent-[#146736]"
                    />
                  </label>

                  <details className="rounded-xl border border-[#C9A45C]/20 bg-white/60 px-4 py-2.5 dark:border-white/10 dark:bg-white/[0.02]">
                    <summary className="cursor-pointer text-[12px] font-semibold text-[#55635A] dark:text-[#98A69C]">
                      Optional Settings (Custom URL Slug)
                    </summary>
                    <div className="mt-2.5">
                      <label
                        htmlFor="svc-slug"
                        className="mb-1 block text-[11.5px] font-medium text-[#3F4D44] dark:text-[#B4BEB7]"
                      >
                        URL Slug (auto-generated from title if blank)
                      </label>
                      <input
                        id="svc-slug"
                        type="text"
                        {...register('slug')}
                        placeholder="trade-commercial-industrial-licenses"
                        className="h-10 w-full rounded-xl border border-[#C9A45C]/25 bg-white px-3 text-[12.5px] text-[#171B18] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0A0F0D] dark:text-[#F4F1EA]"
                      />
                    </div>
                  </details>
                </div>
              </div>

              {/* Footer */}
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
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>
                      {service ? 'Save & Publish Service' : 'Create Service'}
                    </span>
                  )}
                </button>
              </div>
            </form>

            <GalleryImageCropper
              open={Boolean(cropTarget)}
              imageSrc={cropTarget?.src ?? ''}
              fileName={cropTarget?.fileName}
              outputWidth={1600}
              outputHeight={1000}
              frameLabel="Exact 16:10 Service Hero Frame"
              applyLabel="Apply 16:10 Crop"
              onCancel={() => setCropTarget(null)}
              onCropComplete={(croppedFile, croppedUrl) => {
                setImageFile(croppedFile);
                setRemoveExistingImage(false);
                setImagePreviewUrl(croppedUrl);
                setCropTarget(null);
              }}
            />
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
