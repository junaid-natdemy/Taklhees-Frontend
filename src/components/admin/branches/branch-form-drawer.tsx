'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  FileText,
  ImagePlus,
  Landmark,
  Layers,
  Loader2,
  MapPin,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  LiquidSelect,
  type LiquidSelectOption,
} from '@/components/admin/ui/liquid-select';
import { BranchImageFramer } from '@/components/admin/branches/branch-image-framer';
import { GalleryImageCropper } from '@/components/admin/gallery/gallery-image-cropper';
import { WorkingHoursPicker } from '@/components/admin/branches/working-hours-picker';
import {
  DEFAULT_BRANCH_SERVICES,
  type BranchServiceIconKey,
  type BranchServiceItem,
} from '@/features/branches/branches-data';
import { useBranchMutations } from '@/hooks/useBranches';
import { useAdminServiceCategories } from '@/hooks/useServices';
import { getApiErrorData, getApiErrorMessage } from '@/lib/axios';
import {
  BRANCH_FIELD_LIMITS,
  branchFormSchema,
  type BranchFormValues,
} from '@/schemas/branch.schema';
import type { AdminBranch, AdminBranchPayload } from '@/types/branch.types';
import { cn } from '@/lib/utils';

interface BranchFormDrawerProps {
  open: boolean;
  branch: AdminBranch | null;
  nextSequence: number;
  onClose: () => void;
  onSaved: () => void;
}

const SERVICE_ICONS: Record<BranchServiceIconKey, typeof Building2> = {
  building: Building2,
  'file-text': FileText,
  layers: Layers,
  landmark: Landmark,
};

const COUNTRY_OPTIONS: readonly LiquidSelectOption[] = [
  { value: 'UAE', label: 'UAE' },
  { value: 'INDIA', label: 'India' },
  { value: 'BOTH', label: 'Both (UAE & India)' },
];

const INPUT_CLASS =
  'h-10 w-full rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3.5 text-[13.5px] text-[#171B18] placeholder:text-[#78827B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 focus:border-[#146736]/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#146736]/18 dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA] dark:placeholder:text-white/35 dark:focus:border-[#2EB04B]/65 dark:focus:ring-[#2EB04B]/20';

const LABEL_CLASS =
  'mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]';

function mapCategoryIcon(iconName?: string): BranchServiceIconKey {
  const normalized = (iconName || '').toLowerCase();
  if (
    normalized.includes('file') ||
    normalized.includes('doc') ||
    normalized.includes('pro')
  ) {
    return 'file-text';
  }
  if (
    normalized.includes('layer') ||
    normalized.includes('visa') ||
    normalized.includes('stack')
  ) {
    return 'layers';
  }
  if (
    normalized.includes('land') ||
    normalized.includes('gov') ||
    normalized.includes('bank') ||
    normalized.includes('shield')
  ) {
    return 'landmark';
  }
  return 'building';
}

function getInitialServiceIds(branch: AdminBranch | null): string[] {
  if (branch?.services && branch.services.length > 0) {
    return branch.services.map((s) => s.id);
  }
  return [];
}

export function BranchFormDrawer({
  open,
  branch,
  nextSequence,
  onClose,
  onSaved,
}: BranchFormDrawerProps) {
  if (!open) return null;

  return (
    <BranchFormModalContent
      key={branch ? `edit-${branch.id}` : 'create'}
      branch={branch}
      nextSequence={nextSequence}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function BranchFormModalContent({
  branch,
  nextSequence,
  onClose,
  onSaved,
}: Omit<BranchFormDrawerProps, 'open'>) {
  const isEditing = Boolean(branch);
  const { createBranch, updateBranch } = useBranchMutations();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string>(
    branch?.image || ''
  );
  const { data: serviceCategories = [], isLoading: categoriesLoading } =
    useAdminServiceCategories({ is_active: true });

  const catalogServices = React.useMemo<BranchServiceItem[]>(() => {
    if (serviceCategories.length > 0) {
      return serviceCategories.map((cat) => ({
        id: cat.slug,
        title: cat.name,
        href: `/ae/services#${cat.slug}`,
        icon: mapCategoryIcon(cat.icon_name),
      }));
    }
    return [...DEFAULT_BRANCH_SERVICES];
  }, [serviceCategories]);

  const allKnownServices = React.useMemo<BranchServiceItem[]>(() => {
    const map = new Map<string, BranchServiceItem>();
    for (const svc of catalogServices) {
      map.set(svc.id, svc);
    }
    if (branch?.services) {
      for (const svc of branch.services) {
        if (!map.has(svc.id)) {
          map.set(svc.id, svc);
        }
      }
    }
    return Array.from(map.values());
  }, [catalogServices, branch?.services]);

  const [selectedServiceIds, setSelectedServiceIds] = React.useState<string[]>(
    () => getInitialServiceIds(branch)
  );
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BranchFormValues>({
    resolver: zodResolver(branchFormSchema),
    defaultValues: branch
      ? {
          name: branch.name,
          sequence_number: branch.sequence_number,
          country: branch.country,
          location_label: branch.location_label || 'Takhlees Branch',
          description: branch.description || '',
          phone: branch.phone || '',
          email: branch.email || '',
          address: branch.address || '',
          working_hours: branch.working_hours || '',
          google_maps_url: branch.google_maps_url || '',
          hero_image_position: branch.hero_image_position || '50% 35%',
          image_framing: branch.image_framing || undefined,
          is_featured: branch.is_featured,
          is_active: branch.is_active,
        }
      : {
          name: '',
          sequence_number: nextSequence,
          country: 'UAE',
          location_label: 'Takhlees Branch',
          description: '',
          phone: '',
          email: '',
          address: '',
          working_hours: '',
          google_maps_url: '',
          hero_image_position: '50% 35%',
          image_framing: undefined,
          is_featured: false,
          is_active: true,
        },
  });

  const watchedName = watch('name') ?? '';
  const watchedCountry = watch('country');
  const watchedAddress = watch('address') ?? '';
  const watchedDescription = watch('description') ?? '';
  const watchedWorkingHours = watch('working_hours') ?? '';
  const watchedHeroPosition = watch('hero_image_position') || '50% 35%';
  const watchedImageFraming = watch('image_framing') ?? {};

  React.useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSubmitting, onClose]);

  const [cropTarget, setCropTarget] = React.useState<{
    src: string;
    fileName: string;
  } | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setCropTarget({
      src: URL.createObjectURL(file),
      fileName: file.name,
    });
  };

  const toggleService = (serviceId: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const onSubmit = async (values: BranchFormValues) => {
    setServerError(null);
    const chosenServices: BranchServiceItem[] = allKnownServices.filter(
      (svc) => selectedServiceIds.includes(svc.id)
    );

    const payload: AdminBranchPayload = {
      name: values.name,
      sequence_number: values.sequence_number,
      country: values.country,
      location_label: values.location_label || 'Takhlees Branch',
      description: values.description || '',
      phone: values.phone || '',
      email: values.email || '',
      address: values.address || '',
      working_hours: values.working_hours || '',
      google_maps_url: values.google_maps_url || '',
      hero_image_position:
        values.image_framing?.hero?.position ||
        values.hero_image_position ||
        '50% 35%',
      image_framing: values.image_framing,
      image_file: selectedFile,
      services: chosenServices,
      is_featured: values.is_featured,
      is_active: values.is_active,
    };

    try {
      if (branch) {
        await updateBranch.mutateAsync({ id: branch.id, payload });
        toast.success(`Updated ${values.name}.`);
      } else {
        await createBranch.mutateAsync(payload);
      }
      onSaved();
      onClose();
    } catch (error) {
      const data = getApiErrorData(error);
      const firstFieldError = data?.errors
        ? Object.values(data.errors).flat()[0]
        : undefined;
      setServerError(
        firstFieldError ||
          getApiErrorMessage(
            error,
            'Unable to reach Django API. Please try again.'
          )
      );
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="branch-drawer-title"
    >
      {/* Full-Viewport Blurred Backdrop */}
      <div
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md transition-opacity"
      />

      {/* Centered Scrollable Frosted-Glass Modal */}
      <div
        data-testid="branch-form-drawer"
        className="relative z-10 flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/45 bg-[#FCFBF7]/[0.95] shadow-[0_32px_90px_-18px_rgba(4,48,29,0.38)] backdrop-blur-2xl animate-in fade-in-0 zoom-in-95 duration-200 dark:border-[#C9A45C]/25 dark:bg-[#08150F]/[0.96] dark:shadow-[0_36px_96px_-16px_rgba(0,0,0,0.92)]"
      >
        {/* Top Champagne-Emerald Horizon Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#146736] via-[#C9A45C] to-[#146736]"
        />

        {/* Sticky Modal Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C9A45C]/35 bg-[#146736]/10 text-[#146736] dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
              <Building2 className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2
                id="branch-drawer-title"
                className="font-serif text-[21px] font-semibold text-[#141A15] dark:text-[#F5F1E8]"
              >
                {isEditing ? `Edit ${branch?.name}` : 'Add New Branch'}
              </h2>
              <p className="text-[11.5px] text-[#5C6A61] dark:text-[#8E9B92]">
                Manage branch details, available services, and cover image.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#171B18] dark:text-[#F4F1EA]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {serverError && (
              <div
                role="alert"
                className="rounded-2xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-3 text-[13px] font-medium text-[#A31C1B] dark:border-[#F87171]/30 dark:text-[#FCA5A5]"
              >
                {serverError}
              </div>
            )}

            {/* Primary Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="branch-name" className={LABEL_CLASS}>
                    Branch Name *
                  </label>
                  <span className="mb-1.5 text-[10.5px] font-medium text-[#6B786F] dark:text-[#8E9B92]">
                    {watchedName.length}/{BRANCH_FIELD_LIMITS.name}
                  </span>
                </div>
                <input
                  id="branch-name"
                  type="text"
                  maxLength={BRANCH_FIELD_LIMITS.name}
                  placeholder="e.g. MBZ 12"
                  {...register('name')}
                  className={INPUT_CLASS}
                />
                {errors.name && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="branch-seq" className={LABEL_CLASS}>
                  Display Order *
                </label>
                <input
                  id="branch-seq"
                  type="number"
                  min={1}
                  {...register('sequence_number')}
                  className={INPUT_CLASS}
                />
                {errors.sequence_number && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                    {errors.sequence_number.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="branch-country" className={LABEL_CLASS}>
                  Region
                </label>
                <LiquidSelect
                  id="branch-country"
                  ariaLabel="Region"
                  testId="branch-country"
                  value={watchedCountry}
                  options={COUNTRY_OPTIONS}
                  onChange={(val) =>
                    setValue('country', val as 'UAE' | 'INDIA' | 'BOTH', {
                      shouldDirty: true,
                    })
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="branch-label" className={LABEL_CLASS}>
                  Location Label
                </label>
                <input
                  id="branch-label"
                  type="text"
                  maxLength={BRANCH_FIELD_LIMITS.location_label}
                  placeholder="Takhlees Branch"
                  {...register('location_label')}
                  className={INPUT_CLASS}
                />
                {errors.location_label && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                    {errors.location_label.message}
                  </p>
                )}
              </div>
            </div>

            {/* Available Services Dropdown & Multi-Select */}
            <div className="rounded-2xl border border-[#C9A45C]/30 bg-white/55 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={LABEL_CLASS}>Available Services</span>
                <div className="mb-1.5 flex items-center gap-2.5 text-[11px] font-medium text-[#5C6A61] dark:text-[#8E9B92]">
                  <span>
                    {selectedServiceIds.length} of {allKnownServices.length}{' '}
                    selected
                  </span>
                  {catalogServices.length > 0 &&
                    selectedServiceIds.length < catalogServices.length && (
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedServiceIds(
                            catalogServices.map((svc) => svc.id)
                          )
                        }
                        className="font-semibold text-[#146736] hover:underline dark:text-[#2EB04B]"
                      >
                        Select all
                      </button>
                    )}
                  {selectedServiceIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedServiceIds([])}
                      className="font-semibold text-[#C2242B] hover:underline dark:text-red-400"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-1">
                <LiquidSelect
                  id="branch-services-select"
                  testId="branch-services-select"
                  ariaLabel="Select available services"
                  value=""
                  selectedValues={selectedServiceIds}
                  closeOnSelect={false}
                  placeholder={
                    categoriesLoading
                      ? 'Loading services from catalog...'
                      : selectedServiceIds.length > 0
                        ? `${selectedServiceIds.length} selected — click to add or remove...`
                        : 'Select services from catalog...'
                  }
                  options={catalogServices.map((svc) => ({
                    value: svc.id,
                    label: svc.title,
                  }))}
                  onChange={(serviceId) => {
                    if (serviceId) {
                      toggleService(serviceId);
                    }
                  }}
                />
              </div>

              {selectedServiceIds.length > 0 ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {allKnownServices
                    .filter((svc) => selectedServiceIds.includes(svc.id))
                    .map((service) => {
                      const Icon = SERVICE_ICONS[service.icon] || Building2;
                      return (
                        <div
                          key={service.id}
                          data-testid={`branch-service-${service.id}`}
                          className="admin-liquid-btn-emerald flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-[12.5px] font-semibold"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{service.title}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleService(service.id)}
                            aria-label={`Remove ${service.title}`}
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <p className="mt-2.5 text-[12px] text-[#5C6A61] dark:text-[#8E9B92]">
                  No services selected yet. Choose services from the dropdown
                  above.
                </p>
              )}
            </div>

            {/* Contact & Hours */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="branch-phone" className={LABEL_CLASS}>
                  Phone Number
                </label>
                <input
                  id="branch-phone"
                  type="text"
                  maxLength={BRANCH_FIELD_LIMITS.phone}
                  placeholder="+971 2 ..."
                  {...register('phone')}
                  className={INPUT_CLASS}
                />
                {errors.phone && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="branch-email" className={LABEL_CLASS}>
                  Branch Email
                </label>
                <input
                  id="branch-email"
                  type="email"
                  maxLength={BRANCH_FIELD_LIMITS.email}
                  placeholder="branch@takhleesbusiness.com"
                  {...register('email')}
                  className={INPUT_CLASS}
                />
                {errors.email && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <WorkingHoursPicker
                  value={watchedWorkingHours}
                  defaultEnabled={branch ? Boolean(branch.working_hours) : true}
                  labelClassName={LABEL_CLASS}
                  onChange={(formatted) =>
                    setValue('working_hours', formatted, { shouldDirty: true })
                  }
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="branch-address" className={LABEL_CLASS}>
                    Full Address
                  </label>
                  <span className="mb-1.5 text-[10.5px] font-medium text-[#6B786F] dark:text-[#8E9B92]">
                    {watchedAddress.length}/{BRANCH_FIELD_LIMITS.address}
                  </span>
                </div>
                <textarea
                  id="branch-address"
                  rows={2}
                  maxLength={BRANCH_FIELD_LIMITS.address}
                  placeholder="Building, street, emirate / city"
                  {...register('address')}
                  className={cn(INPUT_CLASS, 'h-auto py-2.5')}
                />
                {errors.address && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="branch-maps" className={LABEL_CLASS}>
                  Google Maps URL
                </label>
                <div className="relative flex items-center">
                  <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-[#5C6A61]" />
                  <input
                    id="branch-maps"
                    type="url"
                    placeholder="https://www.google.com/maps/..."
                    {...register('google_maps_url')}
                    className={cn(INPUT_CLASS, 'pl-9')}
                  />
                </div>
                {errors.google_maps_url && (
                  <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                    {errors.google_maps_url.message}
                  </p>
                )}
              </div>
            </div>

            {/* Clean Image Upload Only (No Static Asset Path Input) */}
            <div className="rounded-2xl border border-[#C9A45C]/30 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <span className={LABEL_CLASS}>Branch Cover Image</span>

              <div className="mt-2 flex items-center gap-4">
                <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:bg-[#0B1D15]">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="Branch preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-[#7A877E]" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <label className="admin-liquid-btn-glass inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[12px] font-semibold text-[#146736] dark:text-[#6EE7A8]">
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {selectedFile
                        ? selectedFile.name
                        : previewUrl
                          ? 'Replace Image'
                          : 'Upload Image'}
                    </span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-[#6B786F] dark:text-[#8E9B92]">
                    JPG, PNG, or WebP up to 5 MB. Stored automatically in Django
                    media.
                  </p>
                </div>
              </div>

              <BranchImageFramer
                previewUrl={previewUrl}
                hasLocalFile={Boolean(selectedFile)}
                fallbackPosition={watchedHeroPosition}
                framing={watchedImageFraming}
                onFramingChange={(next) => {
                  setValue('image_framing', next, { shouldDirty: true });
                  if (next.hero?.position) {
                    setValue('hero_image_position', next.hero.position, {
                      shouldDirty: true,
                    });
                  }
                }}
                onCroppedFile={(file, nextUrl) => {
                  setSelectedFile(file);
                  setPreviewUrl(nextUrl);
                }}
              />
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="branch-desc" className={LABEL_CLASS}>
                  Branch Description
                </label>
                <span className="mb-1.5 text-[10.5px] font-medium text-[#6B786F] dark:text-[#8E9B92]">
                  {watchedDescription.length}/{BRANCH_FIELD_LIMITS.description}
                </span>
              </div>
              <textarea
                id="branch-desc"
                rows={3}
                maxLength={BRANCH_FIELD_LIMITS.description}
                placeholder="Overview shown on the public branch page..."
                {...register('description')}
                className={cn(INPUT_CLASS, 'h-auto py-2.5')}
              />
              {errors.description && (
                <p className="mt-1 text-[11.5px] font-medium text-[#C2242B]">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Toggles */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/30 bg-white/70 px-3.5 py-3 dark:border-white/10 dark:bg-white/[0.04]">
                <span className="text-[12.5px] font-semibold text-[#171B18] dark:text-[#F4F1EA]">
                  Featured
                </span>
                <input
                  type="checkbox"
                  {...register('is_featured')}
                  className="h-4 w-4 accent-[#146736]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/30 bg-white/70 px-3.5 py-3 dark:border-white/10 dark:bg-white/[0.04]">
                <span className="text-[12.5px] font-semibold text-[#171B18] dark:text-[#F4F1EA]">
                  Active
                </span>
                <input
                  type="checkbox"
                  {...register('is_active')}
                  className="h-4 w-4 accent-[#146736]"
                />
              </label>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#C9A45C]/25 px-6 py-4 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="admin-liquid-btn-glass rounded-full px-5 py-2 text-[13px] font-semibold text-[#35423A] dark:text-[#D5DFD8]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="branch-save-button"
              className="admin-liquid-btn-emerald inline-flex items-center gap-2 rounded-full px-6 py-2 text-[13px] font-semibold disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Create Branch'}</span>
            </button>
          </div>
        </form>
      </div>

      <GalleryImageCropper
        open={Boolean(cropTarget)}
        imageSrc={cropTarget?.src ?? ''}
        fileName={cropTarget?.fileName}
        outputWidth={1600}
        outputHeight={900}
        frameLabel="Exact 16:9 Branch Card Frame"
        applyLabel="Apply 16:9 Crop"
        onCancel={() => setCropTarget(null)}
        onCropComplete={(croppedFile, croppedUrl) => {
          setSelectedFile(croppedFile);
          setPreviewUrl(croppedUrl);
          setCropTarget(null);
        }}
      />
    </div>,
    document.body
  );
}
