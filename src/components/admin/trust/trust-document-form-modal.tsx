'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import {
  BadgeCheck,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { GalleryImageCropper } from '@/components/admin/gallery/gallery-image-cropper';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import {
  TRUST_LIMITS,
  type TrustCategoryDto,
  type TrustDocumentDto,
  type TrustDocumentPayload,
} from '@/lib/api/trust';
import { cn } from '@/lib/utils';

interface TrustDocumentFormModalProps {
  open: boolean;
  editingDoc: TrustDocumentDto | null;
  categories: TrustCategoryDto[];
  defaultCategoryId?: number;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: TrustDocumentPayload) => Promise<void>;
}

function CharCounter({ count, max }: { count: number; max: number }) {
  const ratio = count / max;
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 font-mono text-[10px] font-medium',
        count >= max
          ? 'bg-[#C2242B]/12 text-[#C2242B] dark:text-[#F26B71]'
          : ratio >= 0.85
            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
            : 'bg-black/5 text-[#5D6B62] dark:bg-white/10 dark:text-[#96A49B]'
      )}
    >
      {count} / {max}
    </span>
  );
}

export function TrustDocumentFormModal({
  open,
  editingDoc,
  categories,
  defaultCategoryId,
  submitting,
  onClose,
  onSubmit,
}: TrustDocumentFormModalProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [categoryId, setCategoryId] = React.useState<number>(0);
  const [title, setTitle] = React.useState('');
  const [badgeLabel, setBadgeLabel] = React.useState('Verified Document');
  const [issuer, setIssuer] = React.useState('');
  const [refNo, setRefNo] = React.useState('');
  const [issueDate, setIssueDate] = React.useState('');
  const [validUntil, setValidUntil] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [displayOrder, setDisplayOrder] = React.useState<number>(1);
  const [isActive, setIsActive] = React.useState(true);

  const [existingImageUrl, setExistingImageUrl] = React.useState('');
  const [croppedFile, setCroppedFile] = React.useState<File | null>(null);
  const [croppedPreviewUrl, setCroppedPreviewUrl] = React.useState('');
  const [clearImage, setClearImage] = React.useState(false);

  const [cropperOpen, setCropperOpen] = React.useState(false);
  const [rawImageSrc, setRawImageSrc] = React.useState('');
  const [rawFileName, setRawFileName] = React.useState('certificate.webp');

  React.useEffect(() => {
    if (!open) return;
    if (editingDoc) {
      setCategoryId(editingDoc.category);
      setTitle(editingDoc.title);
      setBadgeLabel(editingDoc.badge_label);
      setIssuer(editingDoc.issuer);
      setRefNo(editingDoc.ref_no);
      setIssueDate(editingDoc.issue_date);
      setValidUntil(editingDoc.valid_until);
      setDescription(editingDoc.description);
      setDisplayOrder(editingDoc.display_order);
      setIsActive(editingDoc.is_active);
      setExistingImageUrl(editingDoc.image || '');
      setCroppedFile(null);
      setCroppedPreviewUrl('');
      setClearImage(false);
    } else {
      const firstCat =
        (defaultCategoryId &&
          categories.find((c) => c.id === defaultCategoryId)?.id) ||
        categories[0]?.id ||
        0;
      setCategoryId(firstCat);
      setTitle('');
      setBadgeLabel('Verified Document');
      setIssuer('');
      setRefNo('');
      setIssueDate('');
      setValidUntil('');
      setDescription('');
      setDisplayOrder(1);
      setIsActive(true);
      setExistingImageUrl('');
      setCroppedFile(null);
      setCroppedPreviewUrl('');
      setClearImage(false);
    }
  }, [open, editingDoc, categories, defaultCategoryId]);

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !cropperOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, cropperOpen, onClose]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPG, PNG, WEBP, AVIF).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image must be 10MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawImageSrc(reader.result);
        setRawFileName(file.name.replace(/\.[^.]+$/, '') + '.webp');
        setCropperOpen(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
      toast.error('Please select a category.');
      return;
    }
    if (!title.trim() || !issuer.trim() || !refNo.trim() || !description.trim()) {
      toast.error('Please fill in all required certificate details.');
      return;
    }
    await onSubmit({
      category: categoryId,
      title,
      badge_label: badgeLabel || 'Verified Document',
      issuer,
      description,
      issue_date: issueDate || '01 Jan 2026',
      valid_until: validUntil || 'Ongoing',
      ref_no: refNo,
      display_order: Math.max(1, Number(displayOrder) || 1),
      is_active: isActive,
      certificate_image: croppedFile,
      clear_image: clearImage,
    });
  };

  if (!open || typeof document === 'undefined') {
    return null;
  }

  const activePreview = croppedPreviewUrl || (!clearImage ? existingImageUrl : '');

  return (
    <>
      {createPortal(
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="trust-doc-modal-title"
        >
          <div
            onClick={() => !submitting && onClose()}
            className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
          />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-[680px] flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.97] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/8 px-6 py-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#146736]/10 text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
                  <BadgeCheck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h2
                    id="trust-doc-modal-title"
                    className="font-serif text-lg font-bold text-[#141A15] dark:text-[#F5F1E8]"
                  >
                    {editingDoc ? 'Edit Certificate / Proof' : 'Add Certificate / Proof'}
                  </h2>
                  <p className="text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
                    Displayed in the Proof Behind Every Promise exhibition on /ae/about
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-[#55635A] transition hover:bg-black/5 dark:border-white/15 dark:text-[#A4B2A9] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <form
              onSubmit={handleSubmit}
              className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
            >
              {/* Certificate Image Upload + 4:3 Crop */}
              <div className="rounded-2xl border border-[#146736]/15 bg-white/80 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#1A241E] dark:text-[#F5F1E8]">
                      Certificate / Award Image (Optional)
                    </p>
                    <p className="text-[11px] text-[#5D6B62] dark:text-[#96A49B]">
                      Exact 3:4 portrait frame cropper (JPG, PNG, WEBP, AVIF up to 10MB)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleFilePick}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#146736] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#10532B] dark:bg-[#2EB04B] dark:text-black"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {activePreview ? 'Replace Image' : 'Upload & Crop'}
                    </button>
                    {activePreview ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCroppedFile(null);
                          setCroppedPreviewUrl('');
                          setExistingImageUrl('');
                          setClearImage(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#C2242B]/25 px-2.5 py-1.5 text-xs font-semibold text-[#C2242B] transition hover:bg-[#C2242B]/10 dark:text-[#F87171]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    ) : null}
                  </div>
                </div>

                {activePreview ? (
                  <div className="mt-3 overflow-hidden rounded-xl border border-black/10 bg-[#F5F1E6] dark:border-white/10 dark:bg-[#060D09]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activePreview}
                      alt="Certificate preview"
                      className="mx-auto aspect-[3/4] max-h-56 w-auto object-cover"
                    />
                  </div>
                ) : null}
              </div>

              {/* Category & Order */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                    Category <span className="text-[#C2242B]">*</span>
                  </label>
                  <LiquidSelect
                    ariaLabel="Certificate category"
                    value={String(categoryId || '')}
                    options={categories.map((cat) => ({
                      value: String(cat.id),
                      label: `${cat.label}${!cat.is_active ? ' (Hidden)' : ''}`,
                    }))}
                    onChange={(val) => setCategoryId(Number(val))}
                    placeholder="Select category..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>
              </div>

              {/* Title & Badge */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                      Certificate Title <span className="text-[#C2242B]">*</span>
                    </label>
                    <CharCounter count={title.length} max={TRUST_LIMITS.title} />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={TRUST_LIMITS.title}
                    value={title}
                    onChange={(e) =>
                      setTitle(e.target.value.slice(0, TRUST_LIMITS.title))
                    }
                    placeholder="e.g. Service Excellence Certification"
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                      Badge Label <span className="text-[#C2242B]">*</span>
                    </label>
                    <CharCounter
                      count={badgeLabel.length}
                      max={TRUST_LIMITS.badgeLabel}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={TRUST_LIMITS.badgeLabel}
                    value={badgeLabel}
                    onChange={(e) =>
                      setBadgeLabel(
                        e.target.value.slice(0, TRUST_LIMITS.badgeLabel)
                      )
                    }
                    placeholder="e.g. Verified Certificate"
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>
              </div>

              {/* Issuer & Ref No */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                      Issuing Authority <span className="text-[#C2242B]">*</span>
                    </label>
                    <CharCounter count={issuer.length} max={TRUST_LIMITS.issuer} />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={TRUST_LIMITS.issuer}
                    value={issuer}
                    onChange={(e) =>
                      setIssuer(e.target.value.slice(0, TRUST_LIMITS.issuer))
                    }
                    placeholder="e.g. Department of Economic Development"
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                      Reference No <span className="text-[#C2242B]">*</span>
                    </label>
                    <CharCounter count={refNo.length} max={TRUST_LIMITS.refNo} />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={TRUST_LIMITS.refNo}
                    value={refNo}
                    onChange={(e) =>
                      setRefNo(e.target.value.slice(0, TRUST_LIMITS.refNo))
                    }
                    placeholder="e.g. DED-2026-8812"
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>
              </div>

              {/* Issue Date & Valid Until */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                      Issue Date <span className="text-[#C2242B]">*</span>
                    </label>
                    <CharCounter
                      count={issueDate.length}
                      max={TRUST_LIMITS.issueDate}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={TRUST_LIMITS.issueDate}
                    value={issueDate}
                    onChange={(e) =>
                      setIssueDate(
                        e.target.value.slice(0, TRUST_LIMITS.issueDate)
                      )
                    }
                    placeholder="e.g. 01 Jan 2026"
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                      Valid Until <span className="text-[#C2242B]">*</span>
                    </label>
                    <CharCounter
                      count={validUntil.length}
                      max={TRUST_LIMITS.validUntil}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={TRUST_LIMITS.validUntil}
                    value={validUntil}
                    onChange={(e) =>
                      setValidUntil(
                        e.target.value.slice(0, TRUST_LIMITS.validUntil)
                      )
                    }
                    placeholder="e.g. 31 Dec 2027"
                    className="w-full rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#233128] dark:text-[#E8EFEA]">
                    Description <span className="text-[#C2242B]">*</span>
                  </label>
                  <CharCounter
                    count={description.length}
                    max={TRUST_LIMITS.description}
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  maxLength={TRUST_LIMITS.description}
                  value={description}
                  onChange={(e) =>
                    setDescription(
                      e.target.value.slice(0, TRUST_LIMITS.description)
                    )
                  }
                  placeholder="Concise summary shown in the right-hand certificate details panel..."
                  className="w-full resize-none rounded-xl border border-black/12 bg-white px-3.5 py-2.5 text-sm text-[#1A241E] focus:border-[#146736] focus:outline-none dark:border-white/15 dark:bg-[#0B130F] dark:text-[#F5F1E8]"
                />
              </div>

              {/* Active Status */}
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/25 bg-white/65 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div>
                  <p className="text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                    Published
                  </p>
                  <p className="text-[11px] text-[#55635A] dark:text-[#98A69C]">
                    Visible on /ae/about
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#146736]"
                />
              </label>

              {/* Footer */}
              <div className="flex justify-end gap-2.5 border-t border-black/8 pt-4 dark:border-white/10">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="admin-liquid-btn-glass rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#146736] px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#10532B] disabled:opacity-60 dark:bg-[#2EB04B] dark:text-black"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : null}
                  <span>
                    {editingDoc ? 'Save Changes' : 'Create Certificate'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      <GalleryImageCropper
        open={cropperOpen}
        imageSrc={rawImageSrc}
        fileName={rawFileName}
        outputWidth={1050}
        outputHeight={1400}
        frameLabel="Exact 3:4 Portrait Certificate Frame"
        applyLabel="Apply Certificate Crop"
        onCancel={() => setCropperOpen(false)}
        onCropComplete={(file, previewUrl) => {
          setCroppedFile(file);
          setCroppedPreviewUrl(previewUrl);
          setClearImage(false);
          setCropperOpen(false);
        }}
      />
    </>
  );
}
