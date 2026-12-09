'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarClock,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Crop,
  Image as ImageIcon,
  Loader2,
  Newspaper,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { GalleryImageCropper } from '@/components/admin/gallery/gallery-image-cropper';
import { LiquidDateTimePicker } from '@/components/admin/ui/liquid-datetime-picker';
import { LiquidSelect } from '@/components/admin/ui/liquid-select';
import type {
  ArticleContentBlock,
  ArticleQuickFact,
  ArticleSectionBlock,
} from '@/features/blog/types';
import { useBlogMutations } from '@/hooks/useBlog';
import { getApiErrorMessage } from '@/lib/axios';
import {
  calculateReadingTimeMinutes,
  MASTER_BLOG_PROMPT,
  parseBlogAiOutput,
  type ParsedBlogAiData,
} from '@/lib/blog-ai-import';
import {
  getSchedulePresetLocal,
  isoToLocalDateTimeInput,
  localDateTimeInputToIso,
} from '@/lib/blog-schedule';
import { blogService } from '@/services/blog.service';
import {
  BLOG_FIELD_LIMITS,
  blogPostFormSchema,
  type BlogPostFormValues,
} from '@/schemas/blog.schema';
import type {
  AdminBlogCategory,
  AdminBlogPost,
  BlogAuthorType,
} from '@/types/blog.types';
import { cn } from '@/lib/utils';

interface BlogPostFormDrawerProps {
  open: boolean;
  post: AdminBlogPost | null;
  categories: readonly AdminBlogCategory[];
  defaultCategoryId?: number;
  nextSequence: number;
  onClose: () => void;
}

type EditorTab = 'basics' | 'overview' | 'body' | 'conclusion';
type PublishMode = 'publish' | 'schedule' | 'draft';

const CTA_PAGE_OPTIONS = [
  { value: '/ae/contact', label: 'Contact Us Page' },
  { value: '/ae/services', label: 'Services Directory' },
  { value: '/ae/branches', label: 'UAE Branches' },
  { value: '/ae/about', label: 'About Takhlees' },
  { value: '/ae/career', label: 'Career & Jobs' },
  { value: '/ae/gallery', label: 'Gallery' },
  { value: '/ae/blog', label: 'Blog & Insights' },
  { value: '/ae', label: 'UAE Home Page' },
] as const;

const INPUT_CLASS =
  'h-10 w-full rounded-xl border border-[#C9A45C]/30 bg-white/85 px-3.5 text-[13.5px] text-[#171B18] placeholder:text-[#78827B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-200 focus:border-[#146736]/65 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#146736]/18 dark:border-white/15 dark:bg-[#0D1E15]/90 dark:text-[#F4F1EA] dark:placeholder:text-white/35 dark:focus:border-[#2EB04B]/65 dark:focus:ring-[#2EB04B]/20';

const LABEL_CLASS =
  'mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.15em] text-[#35423A] dark:text-[#B8C4BC]';

export function BlogPostFormDrawer({
  open,
  post,
  categories,
  defaultCategoryId,
  nextSequence,
  onClose,
}: BlogPostFormDrawerProps) {
  if (!open) return null;

  return (
    <BlogPostModalContent
      key={post ? `edit-post-${post.id}` : 'create-post'}
      post={post}
      categories={categories}
      defaultCategoryId={defaultCategoryId}
      nextSequence={nextSequence}
      onClose={onClose}
    />
  );
}

function BlogPostModalContent({
  post,
  categories,
  defaultCategoryId,
  nextSequence,
  onClose,
}: Omit<BlogPostFormDrawerProps, 'open'>) {
  const isEditing = Boolean(post);
  const { createPost, updatePost } = useBlogMutations();
  const [activeTab, setActiveTab] = React.useState<EditorTab>('basics');
  const [selectedCoverFile, setSelectedCoverFile] = React.useState<File | null>(
    null
  );
  const [coverPreview, setCoverPreview] = React.useState<string>(
    post?.image || ''
  );
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [aiPanelOpen, setAiPanelOpen] = React.useState<boolean>(!isEditing);
  const [aiPasteText, setAiPasteText] = React.useState<string>('');
  const [aiParseError, setAiParseError] = React.useState<string | null>(null);
  const [aiImportedOnce, setAiImportedOnce] = React.useState<boolean>(false);
  const [pendingOverwriteData, setPendingOverwriteData] =
    React.useState<ParsedBlogAiData | null>(null);
  const [publishMode, setPublishMode] = React.useState<PublishMode>(() => {
    if (!post) return 'publish';
    if (post.is_published) return 'publish';
    return post.scheduled_for ? 'schedule' : 'draft';
  });
  const [scheduledLocal, setScheduledLocal] = React.useState<string>(() =>
    post?.scheduled_for
      ? isoToLocalDateTimeInput(post.scheduled_for)
      : getSchedulePresetLocal('tomorrow')
  );

  // Structured JSON arrays managed cleanly alongside react-hook-form
  const [introduction, setIntroduction] = React.useState<string[]>(
    post?.introduction?.length ? post.introduction : ['']
  );
  const [quickFacts, setQuickFacts] = React.useState<ArticleQuickFact[]>(
    post?.quick_facts ?? []
  );
  const [keyTakeawayTitle, setKeyTakeawayTitle] = React.useState<string>(
    post?.key_takeaway?.title || ''
  );
  const [keyTakeawayBody, setKeyTakeawayBody] = React.useState<string>(
    post?.key_takeaway?.body || ''
  );
  const [blocks, setBlocks] = React.useState<ArticleContentBlock[]>(
    post?.blocks ?? []
  );
  const [sections, setSections] = React.useState<ArticleSectionBlock[]>(
    post?.sections ?? []
  );
  const [keyTakeaways, setKeyTakeaways] = React.useState<string[]>(
    post?.key_takeaways ?? []
  );

  const fallbackCategoryId = post?.category ?? defaultCategoryId ?? 0;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<BlogPostFormValues>({
    resolver: zodResolver(blogPostFormSchema),
    defaultValues: post
      ? {
          category: post.category,
          sequence_number: post.sequence_number,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          cover_image_url: post.cover_image_url || '',
          cover_image_alt: post.cover_image_alt || '',
          published_at: post.published_at,
          author_name: post.author_name,
          author_role: post.author_role,
          author_type: post.author_type,
          author_bio: post.author_bio || '',
          overview_heading: post.overview_heading || '',
          conclusion_heading: post.conclusion_heading || '',
          conclusion_content: post.conclusion_content || '',
          is_featured: post.is_featured,
          show_on_home: Boolean(post.show_on_home),
          is_published: post.is_published,
          show_in_listing: post.show_in_listing ?? true,
        }
      : {
          category: fallbackCategoryId,
          sequence_number: nextSequence,
          title: '',
          slug: '',
          excerpt: '',
          cover_image_url: '',
          cover_image_alt: '',
          published_at: new Date().toISOString().slice(0, 10),
          author_name: 'Takhlees Corporate Setup Team',
          author_role: 'Business Formation Specialists',
          author_type: 'organization',
          author_bio:
            'A team of UAE business setup specialists and regulatory researchers sharing practical guidance on company formation, licensing, and compliance across the Emirates.',
          overview_heading: '',
          conclusion_heading: '',
          conclusion_content: '',
          is_featured: false,
          show_on_home: false,
          is_published: true,
          show_in_listing: true,
        },
  });

  const watchedCategory = watch('category');
  const watchedTitle = watch('title') ?? '';
  const watchedExcerpt = watch('excerpt') ?? '';
  const watchedAuthorType = watch('author_type');
  const watchedShowInListing = watch('show_in_listing');

  const pendingInlineImages = React.useMemo(
    () =>
      blocks
        .map((block, idx) => ({ block, idx }))
        .filter(
          (
            item
          ): item is {
            block: Extract<ArticleContentBlock, { type: 'image' }>;
            idx: number;
          } => item.block.type === 'image' && !item.block.src
        ),
    [blocks]
  );

  const missingCategory = !watchedCategory || watchedCategory < 1;
  const missingCover = !coverPreview;

  const handleCopyAiPrompt = async () => {
    try {
      await navigator.clipboard.writeText(MASTER_BLOG_PROMPT);
      toast.success(
        'AI Blog Prompt copied! Paste it into ChatGPT or Gemini with your topic.'
      );
    } catch {
      toast.error('Could not access clipboard. Please allow clipboard access.');
    }
  };

  const applyParsedAiData = (data: ParsedBlogAiData) => {
    setValue('title', data.title, { shouldValidate: true });
    setValue('excerpt', data.excerpt, { shouldValidate: true });
    setValue('cover_image_alt', data.cover_image_alt);
    setValue('author_name', data.author_name, { shouldValidate: true });
    setValue('author_role', data.author_role);
    setValue('author_type', data.author_type);
    setValue('author_bio', data.author_bio);
    setValue('overview_heading', data.overview_heading);
    setValue('conclusion_heading', data.conclusion_heading);
    setValue('conclusion_content', data.conclusion_content);
    setIntroduction(data.introduction);
    setQuickFacts(data.quick_facts);
    setKeyTakeawayTitle(data.key_takeaway.title);
    setKeyTakeawayBody(data.key_takeaway.body);
    setBlocks(data.blocks);
    setSections([]);
    setKeyTakeaways(data.key_takeaways);
    setAiImportedOnce(true);
    setAiParseError(null);
    setPendingOverwriteData(null);
    setAiPanelOpen(false);
    toast.success('Article auto-filled! Complete any remaining steps below.');
  };

  const handleApplyAiPaste = () => {
    setAiParseError(null);
    setPendingOverwriteData(null);
    const res = parseBlogAiOutput(aiPasteText);
    if (!res.ok) {
      setAiParseError(res.error);
      return;
    }
    if (res.warnings.length > 0) {
      toast.info(res.warnings[0]);
    }
    const hasExistingContent =
      Boolean(watchedTitle.trim()) || blocks.length > 0;
    if (hasExistingContent) {
      setPendingOverwriteData(res.data);
      return;
    }
    applyParsedAiData(res.data);
  };

  const [uploadingBlockIdx, setUploadingBlockIdx] = React.useState<
    number | null
  >(null);
  const [cropTarget, setCropTarget] = React.useState<
    | { kind: 'cover'; src: string; fileName: string }
    | { kind: 'inline'; blockIdx: number; src: string; fileName: string }
    | null
  >(null);

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setServerError(null);
    setCropTarget({
      kind: 'cover',
      src: URL.createObjectURL(file),
      fileName: file.name,
    });
    e.target.value = '';
  };

  const openInlineCropper = (idx: number, file: File) => {
    setCropTarget({
      kind: 'inline',
      blockIdx: idx,
      src: URL.createObjectURL(file),
      fileName: file.name,
    });
  };

  const handleInlineImageUpload = async (idx: number, file: File) => {
    setUploadingBlockIdx(idx);
    try {
      const url = await blogService.uploadInlineImage(file);
      setBlocks((prev) => {
        const copy = [...prev];
        const target = copy[idx];
        if (target?.type === 'image') {
          copy[idx] = { ...target, src: url };
        }
        return copy;
      });
      toast.success('Inline image uploaded.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not upload inline image.'));
    } finally {
      setUploadingBlockIdx(null);
    }
  };

  const addBlock = (type: ArticleContentBlock['type']) => {
    const newBlock: ArticleContentBlock =
      type === 'heading'
        ? { type: 'heading', level: 2, text: '' }
        : type === 'paragraph'
          ? { type: 'paragraph', text: '' }
          : type === 'image'
            ? { type: 'image', src: '', alt: '', caption: '' }
            : type === 'list'
              ? { type: 'list', ordered: false, items: [{ text: '' }] }
              : type === 'steps'
                ? { type: 'steps', items: [{ title: '', description: '' }] }
                : type === 'table'
                  ? {
                      type: 'table',
                      caption: '',
                      headers: ['Column 1', 'Column 2'],
                      rows: [['', '']],
                    }
                  : type === 'notice'
                    ? { type: 'notice', variant: 'info', title: '', body: '' }
                    : type === 'quote'
                      ? { type: 'quote', text: '', attribution: '' }
                      : {
                          type: 'inline-cta',
                          heading: 'Need assistance with this procedure?',
                          description:
                            'Speak with our Abu Dhabi corporate advisory specialists.',
                          ctaLabel: 'Request Consultation',
                          ctaHref: '/ae/contact',
                        };
    setBlocks((prev) => [...prev, newBlock]);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    setBlocks((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const onSubmit = async (values: BlogPostFormValues) => {
    setServerError(null);
    try {
      const cleanIntro = introduction.map((p) => p.trim()).filter(Boolean);
      const cleanFacts = quickFacts.filter(
        (f) => f.label.trim() && f.value.trim()
      );
      const cleanTakeaway =
        keyTakeawayBody.trim() || keyTakeawayTitle.trim()
          ? { title: keyTakeawayTitle.trim(), body: keyTakeawayBody.trim() }
          : {};
      const cleanTakeaways = keyTakeaways.map((t) => t.trim()).filter(Boolean);

      let scheduledIso: string | null = null;
      if (publishMode === 'schedule') {
        scheduledIso = localDateTimeInputToIso(scheduledLocal);
        if (!scheduledIso || new Date(scheduledIso).getTime() <= Date.now()) {
          setServerError('Schedule date & time must be in the future.');
          return;
        }
      }

      const nextPublished = publishMode === 'publish';

      const payload = {
        category: values.category,
        sequence_number: values.sequence_number,
        slug: values.slug || undefined,
        title: values.title,
        excerpt: values.excerpt,
        cover_image: selectedCoverFile,
        cover_image_url: values.cover_image_url || undefined,
        cover_image_alt: values.cover_image_alt || values.title,
        published_at: values.published_at,
        reading_time_minutes: calculateReadingTimeMinutes({
          title: values.title,
          excerpt: values.excerpt,
          introduction: cleanIntro,
          blocks,
          sections,
          conclusionContent: values.conclusion_content,
        }),
        author_name: values.author_name,
        author_role: values.author_role,
        author_type: values.author_type,
        author_bio: values.author_bio,
        overview_heading: values.overview_heading,
        introduction: cleanIntro,
        quick_facts: cleanFacts,
        key_takeaway: cleanTakeaway,
        sections: sections.filter((s) => s.heading.trim()),
        blocks,
        conclusion_heading: values.conclusion_heading,
        conclusion_content: values.conclusion_content,
        key_takeaways: cleanTakeaways,
        is_featured:
          nextPublished && values.show_in_listing ? values.is_featured : false,
        show_on_home:
          nextPublished && values.show_in_listing ? values.show_on_home : false,
        is_published: nextPublished,
        show_in_listing: values.show_in_listing,
        scheduled_for: scheduledIso,
      };

      if (isEditing && post) {
        await updatePost.mutateAsync({ id: post.id, payload });
      } else {
        await createPost.mutateAsync(payload);
      }
      onClose();
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Failed to save blog article.'));
    }
  };

  const getValidationSummary = (
    fieldErrors: FieldErrors<BlogPostFormValues>
  ): { message: string; tab: EditorTab } | null => {
    const orderedFields: {
      key: keyof BlogPostFormValues;
      label: string;
      tab: EditorTab;
    }[] = [
      { key: 'category', label: 'Category', tab: 'basics' },
      { key: 'title', label: 'Article Title', tab: 'basics' },
      { key: 'excerpt', label: 'Summary Excerpt', tab: 'basics' },
      { key: 'published_at', label: 'Publish Date', tab: 'basics' },
      { key: 'author_name', label: 'Author Name', tab: 'basics' },
      { key: 'cover_image_alt', label: 'Cover Image Alt Text', tab: 'basics' },
      { key: 'slug', label: 'Slug', tab: 'basics' },
      { key: 'overview_heading', label: 'Overview Heading', tab: 'overview' },
      {
        key: 'conclusion_heading',
        label: 'Conclusion Heading',
        tab: 'conclusion',
      },
    ];

    const issues: { label: string; msg: string; tab: EditorTab }[] = [];
    for (const item of orderedFields) {
      const err = fieldErrors[item.key];
      if (err?.message) {
        issues.push({
          label: item.label,
          msg: String(err.message),
          tab: item.tab,
        });
      }
    }

    if (issues.length === 1) {
      return {
        message: `${issues[0].label}: ${issues[0].msg}`,
        tab: issues[0].tab,
      };
    }

    if (issues.length > 1) {
      return {
        message: `Please fix (${issues.length}): ${issues.map((i) => i.label).join(', ')}`,
        tab: issues[0].tab,
      };
    }

    const fallback = Object.values(fieldErrors).find((e) => e?.message);
    return fallback?.message
      ? { message: String(fallback.message), tab: 'basics' }
      : null;
  };

  const validationSummary = getValidationSummary(errors);
  const footerError = serverError || validationSummary?.message || null;

  const onInvalid = (fieldErrors: FieldErrors<BlogPostFormValues>) => {
    const summary = getValidationSummary(fieldErrors);
    if (summary) {
      setActiveTab(summary.tab);
      toast.error(summary.message);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit Blog Article' : 'New Blog Article'}
    >
      <div
        onClick={() => !isSubmitting && onClose()}
        className="fixed inset-0 bg-[#050B08]/55 backdrop-blur-md"
      />

      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-[#C9A45C]/40 bg-[#FCFBF7]/[0.98] shadow-2xl backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.98]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C9A45C]/30 bg-[#146736]/10 text-[#146736] dark:text-[#6EE7A8]">
              <Newspaper className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                {isEditing ? 'Edit Journal Article' : 'Create Journal Article'}
              </h3>
              <p className="text-xs text-[#55635A] dark:text-[#98A69C]">
                Structured editorial builder synced directly to /ae/blog
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAiPanelOpen((v) => !v)}
              className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
              <span>{aiPanelOpen ? 'Hide AI Fill' : 'AI Smart Fill'}</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              aria-label="Close"
              className="admin-liquid-btn-glass flex h-8 w-8 items-center justify-center rounded-full text-[#35423A] dark:text-[#D5DFD8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 4-Tab Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#C9A45C]/20 bg-white/50 px-6 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.02]">
          {(
            [
              { id: 'basics', label: '1. Basics & Cover' },
              { id: 'overview', label: '2. Overview & Facts' },
              {
                id: 'body',
                label: `3. Body Blocks (${blocks.length + sections.length})`,
              },
              { id: 'conclusion', label: '4. Conclusion' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all',
                activeTab === tab.id
                  ? 'admin-liquid-btn-emerald'
                  : 'text-[#55635A] hover:text-[#171B18] dark:text-[#98A69C] dark:hover:text-[#F4F1EA]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 [scrollbar-width:thin]">
          {/* AI Smart Fill Panel */}
          {aiPanelOpen ? (
            <div className="rounded-2xl border border-[#146736]/25 bg-gradient-to-br from-[#146736]/[0.06] via-white/80 to-[#C9A45C]/[0.08] p-4 space-y-3 dark:border-[#2EB04B]/25 dark:from-[#146736]/15 dark:via-[#0D1E15]/90 dark:to-[#C9A45C]/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ClipboardPaste className="h-4 w-4 text-[#146736] dark:text-[#6EE7A8]" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#146736] dark:text-[#6EE7A8]">
                      AI Smart Fill (30-Second Publishing)
                    </p>
                    <p className="text-[11px] text-[#55635A] dark:text-[#98A69C]">
                      1. Copy Prompt → 2. Generate in ChatGPT / Gemini → 3.
                      Paste full output below
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyAiPrompt}
                  className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy AI Blog Prompt</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={aiPasteText}
                onChange={(e) => {
                  setAiPasteText(e.target.value);
                  setAiParseError(null);
                  setPendingOverwriteData(null);
                }}
                placeholder="Paste the AI output here (must include [[TAKHLEES_BLOG_START]] ... [[TAKHLEES_BLOG_END]])..."
                className="w-full rounded-xl border border-[#C9A45C]/30 bg-white/90 px-3.5 py-2.5 text-xs text-[#171B18] placeholder:text-[#78827B] focus:border-[#146736]/60 focus:outline-none dark:border-white/15 dark:bg-[#08140F]/80 dark:text-[#F4F1EA]"
              />

              {aiParseError ? (
                <div className="flex items-start gap-2 rounded-xl border border-[#C2242B]/35 bg-[#C2242B]/10 px-3 py-2 text-xs font-medium text-[#C2242B]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{aiParseError}</span>
                </div>
              ) : null}

              {pendingOverwriteData ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C9A45C]/45 bg-[#C9A45C]/15 px-3.5 py-2.5 text-xs text-[#6B4E16] dark:text-[#F3D88B]">
                  <span>
                    Replace current article fields with pasted AI content?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPendingOverwriteData(null)}
                      className="rounded-full border border-black/15 px-3 py-1 font-semibold dark:border-white/20"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => applyParsedAiData(pendingOverwriteData)}
                      className="admin-liquid-btn-emerald rounded-full px-3.5 py-1 font-semibold"
                    >
                      Yes, Replace
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleApplyAiPaste}
                  disabled={!aiPasteText.trim()}
                  className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-[#146736] disabled:opacity-50 dark:text-[#6EE7A8]"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  <span>Auto-Fill Article</span>
                </button>
              </div>
            </div>
          ) : null}

          {/* Remaining Steps Checklist (shown only after AI Auto-Fill) */}
          {aiImportedOnce && (
            <div className="rounded-2xl border border-[#C9A45C]/30 bg-white/75 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
              {missingCategory ||
              missingCover ||
              pendingInlineImages.length > 0 ? (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#8A6721] dark:text-[#E5C158]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Remaining Steps Before Publishing</span>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {missingCategory ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#C9A45C]/35 bg-[#C9A45C]/10 px-3 py-2">
                        <span className="text-xs font-semibold text-[#6B4E16] dark:text-[#F3D88B]">
                          Select Category:
                        </span>
                        <div className="w-40">
                          <LiquidSelect
                            value={String(watchedCategory || '')}
                            placeholder="Choose..."
                            options={categories.map((c) => ({
                              value: String(c.id),
                              label: c.name,
                            }))}
                            onChange={(val) =>
                              setValue('category', Number(val), {
                                shouldValidate: true,
                              })
                            }
                          />
                        </div>
                      </div>
                    ) : null}

                    {missingCover ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#C9A45C]/35 bg-[#C9A45C]/10 px-3 py-2">
                        <span className="text-xs font-semibold text-[#6B4E16] dark:text-[#F3D88B]">
                          Cover Image
                        </span>
                        <label className="admin-liquid-btn-emerald inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold">
                          <Upload className="h-3 w-3" />
                          <span>Upload Cover</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            onChange={handleCoverChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    ) : null}

                    {pendingInlineImages.map(({ block, idx }) => (
                      <div
                        key={`pending-img-${idx}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#C9A45C]/35 bg-[#C9A45C]/10 px-3 py-2 sm:col-span-2"
                      >
                        <span className="truncate text-xs font-medium text-[#6B4E16] dark:text-[#F3D88B]">
                          Section Image #{idx + 1}:{' '}
                          <strong className="font-semibold">
                            {block.alt || 'Inline photo'}
                          </strong>
                        </span>
                        <label className="admin-liquid-btn-emerald inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold">
                          {uploadingBlockIdx === idx ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Upload className="h-3 w-3" />
                          )}
                          <span>
                            {uploadingBlockIdx === idx
                              ? 'Uploading...'
                              : 'Upload Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            disabled={uploadingBlockIdx === idx}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                openInlineCropper(idx, file);
                              }
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Category, Cover Image & Inline Images are all set — ready to
                    publish!
                  </span>
                </div>
              )}
            </div>
          )}

          {serverError ? (
            <div className="rounded-2xl border border-[#C2242B]/30 bg-[#C2242B]/10 px-4 py-2.5 text-xs font-semibold text-[#C2242B]">
              {serverError}
            </div>
          ) : null}

          {activeTab === 'basics' && (
            <div className="space-y-4">
              {/* Cover Upload */}
              <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={LABEL_CLASS}>Article Cover Image</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {coverPreview ? (
                      <button
                        type="button"
                        onClick={() =>
                          setCropTarget({
                            kind: 'cover',
                            src: coverPreview,
                            fileName: 'article-cover.webp',
                          })
                        }
                        className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#8A6721] dark:text-[#E5C158]"
                      >
                        <Crop className="h-3.5 w-3.5" />
                        <span>Crop / Rotate / Flip</span>
                      </button>
                    ) : null}
                    <label className="admin-liquid-btn-glass inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{coverPreview ? 'Replace Cover' : 'Upload Cover'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={handleCoverChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                {coverPreview ? (
                  <div className="mt-3 overflow-hidden rounded-2xl border border-[#C9A45C]/25 bg-[#F2EFE8] dark:border-white/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={coverPreview}
                      alt={watchedTitle || 'Cover preview'}
                      className="h-44 w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className={LABEL_CLASS}>Article Title *</label>
                  <span className="mb-1 text-[10.5px] text-[#78827B]">
                    {watchedTitle.length}/{BLOG_FIELD_LIMITS.title}
                  </span>
                </div>
                <input
                  {...register('title')}
                  maxLength={BLOG_FIELD_LIMITS.title}
                  placeholder="e.g. UAE Trade Licence 2026: Complete Step-by-Step Guide"
                  className={INPUT_CLASS}
                />
                {errors.title ? (
                  <p className="mt-1 text-xs text-[#C2242B]">
                    {errors.title.message}
                  </p>
                ) : null}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className={LABEL_CLASS}>Summary Excerpt *</label>
                  <span className="mb-1 text-[10.5px] text-[#78827B]">
                    {watchedExcerpt.length}/{BLOG_FIELD_LIMITS.excerpt}
                  </span>
                </div>
                <textarea
                  {...register('excerpt')}
                  rows={2}
                  maxLength={BLOG_FIELD_LIMITS.excerpt}
                  placeholder="Concise 1-2 sentence summary shown on blog cards and SEO meta description..."
                  className={`${INPUT_CLASS} h-auto py-2.5`}
                />
                {errors.excerpt ? (
                  <p className="mt-1 text-xs text-[#C2242B]">
                    {errors.excerpt.message}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLASS}>Category *</label>
                  <LiquidSelect
                    value={String(watchedCategory || '')}
                    placeholder="Select category..."
                    options={categories.map((c) => ({
                      value: String(c.id),
                      label: c.name,
                    }))}
                    onChange={(val) =>
                      setValue('category', Number(val), {
                        shouldValidate: true,
                      })
                    }
                  />
                  {errors.category ? (
                    <p className="mt-1 text-xs text-[#C2242B]">
                      {errors.category.message}
                    </p>
                  ) : null}
                </div>
                <div>
                  <label className={LABEL_CLASS}>Publish Date *</label>
                  <input
                    type="date"
                    {...register('published_at')}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Slug (Optional)</label>
                  <input
                    {...register('slug')}
                    maxLength={BLOG_FIELD_LIMITS.slug}
                    placeholder="auto-generated if blank"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Cover Image Alt Text</label>
                  <input
                    {...register('cover_image_alt')}
                    maxLength={BLOG_FIELD_LIMITS.altText}
                    placeholder="SEO alt description for cover photo"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Author Box */}
              <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 space-y-3 dark:border-white/10 dark:bg-white/[0.03]">
                <p className={LABEL_CLASS}>Author Attribution</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className={LABEL_CLASS}>Author Name *</label>
                    <input {...register('author_name')} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Role / Team</label>
                    <input {...register('author_role')} className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Schema Type</label>
                    <LiquidSelect
                      value={watchedAuthorType}
                      options={[
                        { value: 'organization', label: 'Organization' },
                        { value: 'person', label: 'Person' },
                      ]}
                      onChange={(v) =>
                        setValue('author_type', v as BlogAuthorType)
                      }
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Author Bio</label>
                  <textarea
                    {...register('author_bio')}
                    rows={2}
                    className={`${INPUT_CLASS} h-auto py-2`}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[#C9A45C]/25 bg-white/65 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                  <div>
                    <span className="block text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                      Show on Blog Page
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#55635A] dark:text-[#98A69C]">
                      {watchedShowInListing
                        ? "Visible on your website's Blog page and searchable on Google."
                        : "Hidden from your website's Blog page — only opens via direct link or Google search."}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={watchedShowInListing}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setValue('show_in_listing', next);
                      if (!next) {
                        setValue('is_featured', false);
                        setValue('show_on_home', false);
                      }
                    }}
                    className="h-4 w-4 shrink-0 accent-[#146736]"
                  />
                </label>

                {publishMode === 'publish' && watchedShowInListing ? (
                  <>
                    <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#C9A45C]/25 bg-white/65 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                      <span className="text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                        Featured Spotlight (3-Card Blog Hero)
                      </span>
                      <input
                        type="checkbox"
                        {...register('is_featured')}
                        className="h-4 w-4 accent-[#C9A45C]"
                      />
                    </label>

                    <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#146736]/20 bg-[#146736]/[0.04] px-4 py-3 dark:border-[#2EB04B]/20 dark:bg-[#2EB04B]/[0.05]">
                      <div>
                        <span className="block text-[13px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                          Show on Home Page Journal
                        </span>
                        <span className="text-[11px] text-[#55635A] dark:text-[#98A69C]">
                          Pin to The Takhlees Journal on /ae (Min 6, Max 9)
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        {...register('show_on_home')}
                        className="h-4 w-4 accent-[#146736]"
                      />
                    </label>
                  </>
                ) : null}
              </div>
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <label className={LABEL_CLASS}>Overview Section Heading</label>
                <input
                  {...register('overview_heading')}
                  placeholder="e.g. At a Glance: Abu Dhabi CCTV Permit"
                  className={INPUT_CLASS}
                />
              </div>

              {/* Introduction Paragraphs */}
              <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 space-y-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between">
                  <span className={LABEL_CLASS}>Introduction Paragraphs</span>
                  <button
                    type="button"
                    onClick={() => setIntroduction((p) => [...p, ''])}
                    className="admin-liquid-btn-glass inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
                  >
                    <Plus className="h-3 w-3" />
                    Add Paragraph
                  </button>
                </div>
                {introduction.map((para, idx) => (
                  <div key={idx} className="flex gap-2">
                    <textarea
                      rows={2}
                      value={para}
                      onChange={(e) => {
                        const copy = [...introduction];
                        copy[idx] = e.target.value;
                        setIntroduction(copy);
                      }}
                      placeholder={`Opening paragraph ${idx + 1}...`}
                      className={`${INPUT_CLASS} h-auto flex-1 py-2`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setIntroduction((p) => p.filter((_, i) => i !== idx))
                      }
                      className="admin-liquid-btn-danger flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Quick Facts */}
              <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 space-y-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between">
                  <span className={LABEL_CLASS}>Quick Facts (At a Glance)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuickFacts((p) => [
                        ...p,
                        { label: '', value: '', icon: 'file' },
                      ])
                    }
                    className="admin-liquid-btn-glass inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
                  >
                    <Plus className="h-3 w-3" />
                    Add Fact
                  </button>
                </div>
                {quickFacts.map((fact, idx) => (
                  <div key={idx} className="grid gap-2 sm:grid-cols-12">
                    <input
                      value={fact.label}
                      onChange={(e) => {
                        const copy = [...quickFacts];
                        copy[idx] = { ...fact, label: e.target.value };
                        setQuickFacts(copy);
                      }}
                      placeholder="Label (e.g. Authority)"
                      className={`${INPUT_CLASS} sm:col-span-4`}
                    />
                    <input
                      value={fact.value}
                      onChange={(e) => {
                        const copy = [...quickFacts];
                        copy[idx] = { ...fact, value: e.target.value };
                        setQuickFacts(copy);
                      }}
                      placeholder="Value (e.g. ADDED / DET)"
                      className={`${INPUT_CLASS} sm:col-span-7`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setQuickFacts((p) => p.filter((_, i) => i !== idx))
                      }
                      className="admin-liquid-btn-danger flex h-10 w-10 items-center justify-center rounded-full sm:col-span-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Executive Key Takeaway */}
              <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 space-y-3 dark:border-white/10 dark:bg-white/[0.03]">
                <span className={LABEL_CLASS}>Executive Key Takeaway Box</span>
                <input
                  value={keyTakeawayTitle}
                  onChange={(e) => setKeyTakeawayTitle(e.target.value)}
                  placeholder="Title (e.g. Key Takeaway)"
                  className={INPUT_CLASS}
                />
                <textarea
                  rows={2}
                  value={keyTakeawayBody}
                  onChange={(e) => setKeyTakeawayBody(e.target.value)}
                  placeholder="Highlighted takeaway message shown above the article body..."
                  className={`${INPUT_CLASS} h-auto py-2`}
                />
              </div>
            </div>
          )}

          {activeTab === 'body' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#55635A] dark:text-[#98A69C]">
                  Add Block:
                </span>
                {(
                  [
                    ['heading', 'Heading'],
                    ['paragraph', 'Paragraph'],
                    ['image', 'Image'],
                    ['list', 'Bullet List'],
                    ['steps', 'Steps'],
                    ['table', 'Table'],
                    ['notice', 'Notice'],
                    ['quote', 'Quote'],
                    ['inline-cta', 'CTA'],
                  ] as const
                ).map(([type, label]) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addBlock(type)}
                    className="admin-liquid-btn-glass inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
                  >
                    <Plus className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>

              {blocks.map((block, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#C9A45C]/25 bg-white/75 p-4 space-y-2.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#146736]/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#146736] dark:text-[#6EE7A8]">
                      #{idx + 1} · {block.type}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, -1)}
                        className="admin-liquid-btn-glass flex h-7 w-7 items-center justify-center rounded-full"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(idx, 1)}
                        className="admin-liquid-btn-glass flex h-7 w-7 items-center justify-center rounded-full"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBlocks((p) => p.filter((_, i) => i !== idx))
                        }
                        className="admin-liquid-btn-danger flex h-7 w-7 items-center justify-center rounded-full"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {block.type === 'heading' && (
                    <div className="flex gap-2">
                      <select
                        value={block.level}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = {
                            ...block,
                            level: Number(e.target.value) as 2 | 3 | 4,
                          };
                          setBlocks(copy);
                        }}
                        className="h-10 rounded-xl border border-[#C9A45C]/30 bg-white px-2.5 text-xs font-semibold dark:bg-[#0D1E15]"
                      >
                        <option value={2}>H2 (TOC)</option>
                        <option value={3}>H3 (Sub)</option>
                      </select>
                      <input
                        value={block.text}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = { ...block, text: e.target.value };
                          setBlocks(copy);
                        }}
                        placeholder="Heading text..."
                        className={INPUT_CLASS}
                      />
                    </div>
                  )}

                  {block.type === 'paragraph' && (
                    <textarea
                      rows={3}
                      value={block.text}
                      onChange={(e) => {
                        const copy = [...blocks];
                        copy[idx] = { ...block, text: e.target.value };
                        setBlocks(copy);
                      }}
                      placeholder="Paragraph text..."
                      className={`${INPUT_CLASS} h-auto py-2`}
                    />
                  )}

                  {block.type === 'list' && (
                    <textarea
                      rows={3}
                      value={block.items.map((i) => i.text).join('\n')}
                      onChange={(e) => {
                        const copy = [...blocks];
                        copy[idx] = {
                          ...block,
                          items: e.target.value
                            .split('\n')
                            .map((text) => ({ text })),
                        };
                        setBlocks(copy);
                      }}
                      placeholder="One bullet item per line..."
                      className={`${INPUT_CLASS} h-auto py-2`}
                    />
                  )}

                  {block.type === 'steps' && (
                    <textarea
                      rows={3}
                      value={block.items
                        .map((s) =>
                          s.description ? `${s.title} | ${s.description}` : s.title
                        )
                        .join('\n')}
                      onChange={(e) => {
                        const copy = [...blocks];
                        copy[idx] = {
                          ...block,
                          items: e.target.value.split('\n').map((line) => {
                            const [title, ...rest] = line.split('|');
                            return {
                              title: (title || '').trim(),
                              description: rest.join('|').trim() || undefined,
                            };
                          }),
                        };
                        setBlocks(copy);
                      }}
                      placeholder="One step per line: Step Title | Optional description"
                      className={`${INPUT_CLASS} h-auto py-2`}
                    />
                  )}

                  {block.type === 'table' && (
                    <div className="space-y-2">
                      <input
                        value={block.headers.join(' | ')}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = {
                            ...block,
                            headers: e.target.value
                              .split('|')
                              .map((h) => h.trim()),
                          };
                          setBlocks(copy);
                        }}
                        placeholder="Headers separated by | (e.g. Jurisdiction | Regulator | Cost)"
                        className={INPUT_CLASS}
                      />
                      <textarea
                        rows={3}
                        value={block.rows.map((r) => r.join(' | ')).join('\n')}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = {
                            ...block,
                            rows: e.target.value
                              .split('\n')
                              .map((row) =>
                                row.split('|').map((cell) => cell.trim())
                              ),
                          };
                          setBlocks(copy);
                        }}
                        placeholder="One row per line, cells separated by |"
                        className={`${INPUT_CLASS} h-auto py-2`}
                      />
                    </div>
                  )}

                  {block.type === 'notice' && (
                    <div className="space-y-2">
                      <input
                        value={block.title || ''}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = { ...block, title: e.target.value };
                          setBlocks(copy);
                        }}
                        placeholder="Notice title (e.g. Important)"
                        className={INPUT_CLASS}
                      />
                      <textarea
                        rows={2}
                        value={block.body}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = { ...block, body: e.target.value };
                          setBlocks(copy);
                        }}
                        placeholder="Notice body..."
                        className={`${INPUT_CLASS} h-auto py-2`}
                      />
                    </div>
                  )}

                  {block.type === 'quote' && (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={block.text}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = { ...block, text: e.target.value };
                          setBlocks(copy);
                        }}
                        placeholder="Quote text..."
                        className={`${INPUT_CLASS} h-auto py-2`}
                      />
                      <input
                        value={block.attribution || ''}
                        onChange={(e) => {
                          const copy = [...blocks];
                          copy[idx] = { ...block, attribution: e.target.value };
                          setBlocks(copy);
                        }}
                        placeholder="Attribution (optional)"
                        className={INPUT_CLASS}
                      />
                    </div>
                  )}

                  {block.type === 'inline-cta' && (
                    <div className="space-y-2">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={block.heading}
                          onChange={(e) => {
                            const copy = [...blocks];
                            copy[idx] = { ...block, heading: e.target.value };
                            setBlocks(copy);
                          }}
                          placeholder="CTA Heading (e.g. Need help with this?)"
                          className={INPUT_CLASS}
                        />
                        <input
                          value={block.ctaLabel}
                          onChange={(e) => {
                            const copy = [...blocks];
                            copy[idx] = { ...block, ctaLabel: e.target.value };
                            setBlocks(copy);
                          }}
                          placeholder="Button Text (e.g. Request Consultation)"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={block.description || ''}
                          onChange={(e) => {
                            const copy = [...blocks];
                            copy[idx] = {
                              ...block,
                              description: e.target.value,
                            };
                            setBlocks(copy);
                          }}
                          placeholder="Short description (optional)"
                          className={INPUT_CLASS}
                        />
                        <LiquidSelect
                          value={block.ctaHref}
                          placeholder="Choose destination page..."
                          options={CTA_PAGE_OPTIONS}
                          onChange={(val) => {
                            const copy = [...blocks];
                            copy[idx] = { ...block, ctaHref: val };
                            setBlocks(copy);
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {block.type === 'image' && (
                    <div className="space-y-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-[#C9A45C]/30 bg-[#146736]/[0.04] dark:border-white/15 dark:bg-white/[0.04]">
                          {block.src ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={block.src}
                              alt={block.alt || 'Inline article image'}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#78827B]">
                              <ImageIcon className="h-5 w-5" />
                              <span className="text-[10px] font-medium">
                                No image
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="admin-liquid-btn-glass inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]">
                              {uploadingBlockIdx === idx ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {uploadingBlockIdx === idx
                                  ? 'Uploading...'
                                  : block.src
                                    ? 'Replace Image'
                                    : 'Upload Image'}
                              </span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif"
                                disabled={uploadingBlockIdx === idx}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    openInlineCropper(idx, file);
                                  }
                                  e.target.value = '';
                                }}
                                className="hidden"
                              />
                            </label>
                            {block.src ? (
                              <button
                                type="button"
                                disabled={uploadingBlockIdx === idx}
                                onClick={() =>
                                  setCropTarget({
                                    kind: 'inline',
                                    blockIdx: idx,
                                    src: block.src,
                                    fileName: `section-image-${idx + 1}.webp`,
                                  })
                                }
                                className="admin-liquid-btn-glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-[#8A6721] dark:text-[#E5C158]"
                              >
                                <Crop className="h-3.5 w-3.5" />
                                <span>Crop / Rotate / Flip</span>
                              </button>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-[#55635A] dark:text-[#98A69C]">
                            Exact 16:10 crop, rotate &amp; flip editor opens automatically (JPG, PNG, WEBP, AVIF up to 10MB).
                          </p>
                        </div>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <input
                          value={block.alt}
                          onChange={(e) => {
                            const copy = [...blocks];
                            copy[idx] = { ...block, alt: e.target.value };
                            setBlocks(copy);
                          }}
                          placeholder="Image Alt Text (for accessibility & SEO)"
                          className={INPUT_CLASS}
                        />
                        <input
                          value={block.caption || ''}
                          onChange={(e) => {
                            const copy = [...blocks];
                            copy[idx] = { ...block, caption: e.target.value };
                            setBlocks(copy);
                          }}
                          placeholder="Caption below image (optional)"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {/* Simple Sections Fallback (for articles using sections[]) */}
              {sections.length > 0 && (
                <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 space-y-3 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="flex items-center justify-between">
                    <span className={LABEL_CLASS}>
                      Outline Sections ({sections.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSections((s) => [
                          ...s,
                          { heading: '', level: 2, paragraphs: [''] },
                        ])
                      }
                      className="admin-liquid-btn-glass inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
                    >
                      <Plus className="h-3 w-3" />
                      Add Section
                    </button>
                  </div>
                  {sections.map((sec, sIdx) => (
                    <div key={sIdx} className="space-y-2 border-t border-black/5 pt-2.5">
                      <div className="flex gap-2">
                        <input
                          value={sec.heading}
                          onChange={(e) => {
                            const copy = [...sections];
                            copy[sIdx] = { ...sec, heading: e.target.value };
                            setSections(copy);
                          }}
                          placeholder="Section heading..."
                          className={INPUT_CLASS}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setSections((p) => p.filter((_, i) => i !== sIdx))
                          }
                          className="admin-liquid-btn-danger flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={sec.paragraphs.join('\n\n')}
                        onChange={(e) => {
                          const copy = [...sections];
                          copy[sIdx] = {
                            ...sec,
                            paragraphs: e.target.value
                              .split('\n\n')
                              .map((p) => p.trim()),
                          };
                          setSections(copy);
                        }}
                        placeholder="Section paragraphs..."
                        className={`${INPUT_CLASS} h-auto py-2`}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'conclusion' && (
            <div className="space-y-4">
              <div>
                <label className={LABEL_CLASS}>Conclusion Heading</label>
                <input
                  {...register('conclusion_heading')}
                  placeholder="e.g. Final Takeaway: UAE Trade Licence"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Conclusion Summary</label>
                <textarea
                  {...register('conclusion_content')}
                  rows={4}
                  placeholder="Final editorial summary shown in the conclusion card..."
                  className={`${INPUT_CLASS} h-auto py-2.5`}
                />
              </div>

              <div className="rounded-2xl border border-[#C9A45C]/25 bg-white/65 p-4 space-y-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between">
                  <span className={LABEL_CLASS}>
                    Conclusion Key Takeaways ({keyTakeaways.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setKeyTakeaways((p) => [...p, ''])}
                    className="admin-liquid-btn-glass inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-[#146736] dark:text-[#6EE7A8]"
                  >
                    <Plus className="h-3 w-3" />
                    Add Takeaway
                  </button>
                </div>
                {keyTakeaways.map((tk, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={tk}
                      onChange={(e) => {
                        const copy = [...keyTakeaways];
                        copy[idx] = e.target.value;
                        setKeyTakeaways(copy);
                      }}
                      placeholder={`Takeaway ${idx + 1}...`}
                      className={INPUT_CLASS}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setKeyTakeaways((p) => p.filter((_, i) => i !== idx))
                      }
                      className="admin-liquid-btn-danger flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Publishing Mode Bar (Publish Now / Schedule / Draft) */}
        <div className="border-t border-[#C9A45C]/20 bg-white/60 px-6 py-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#55635A] dark:text-[#98A69C]">
                Publishing:
              </span>
              {(
                [
                  { id: 'publish', label: 'Publish Now' },
                  { id: 'schedule', label: 'Schedule' },
                  { id: 'draft', label: 'Save as Draft' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setPublishMode(mode.id);
                    setServerError(null);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-all',
                    publishMode === mode.id
                      ? mode.id === 'schedule'
                        ? 'border-[#C9A45C]/55 bg-[#C9A45C]/20 text-[#7A5714] dark:text-[#F3D88B]'
                        : mode.id === 'draft'
                          ? 'border-[#C2242B]/40 bg-[#C2242B]/10 text-[#C2242B]'
                          : 'border-[#146736]/45 bg-[#146736]/15 text-[#146736] dark:border-[#2EB04B]/45 dark:text-[#6EE7A8]'
                      : 'border-black/10 bg-white/75 text-[#55635A] hover:border-black/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-[#98A69C]'
                  )}
                >
                  {mode.id === 'schedule' ? (
                    <CalendarClock className="h-3 w-3" />
                  ) : null}
                  <span>{mode.label}</span>
                </button>
              ))}
            </div>

            {publishMode === 'schedule' ? (
              <div className="flex flex-wrap items-center gap-2">
                <LiquidDateTimePicker
                  compact
                  value={scheduledLocal}
                  onChange={(val) => {
                    setScheduledLocal(val);
                    setServerError(null);
                  }}
                />
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      ['tomorrow', 'Tomorrow 9 AM'],
                      ['3days', 'In 3 Days'],
                      ['next_monday', 'Next Mon'],
                    ] as const
                  ).map(([preset, label]) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setScheduledLocal(getSchedulePresetLocal(preset));
                        setServerError(null);
                      }}
                      className="rounded-full border border-[#C9A45C]/30 bg-white/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#6B4E16] hover:bg-[#C9A45C]/15 dark:border-white/10 dark:bg-white/[0.05] dark:text-[#E5C158]"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#C9A45C]/20 px-6 py-4 dark:border-white/[0.08]">
          <div className="min-w-0 flex-1">
            {footerError ? (
              <p className="inline-flex items-start gap-1.5 text-xs font-semibold text-[#C2242B]">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-2" title={footerError}>
                  {footerError}
                </span>
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="admin-liquid-btn-glass rounded-full px-4 py-2 text-xs font-semibold text-[#35423A] dark:text-[#D5DFD8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="admin-liquid-btn-emerald inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
            >
              {isSubmitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : null}
              <span>
                {publishMode === 'schedule'
                  ? isEditing && post?.scheduled_for
                    ? 'Update Schedule'
                    : 'Schedule Article'
                  : publishMode === 'draft'
                    ? 'Save as Draft'
                    : isEditing
                      ? 'Save Article'
                      : 'Publish Article'}
              </span>
            </button>
          </div>
        </div>
      </form>

      <GalleryImageCropper
        open={Boolean(cropTarget)}
        imageSrc={cropTarget?.src ?? ''}
        fileName={cropTarget?.fileName}
        outputWidth={1600}
        outputHeight={cropTarget?.kind === 'inline' ? 900 : 1000}
        frameLabel={
          cropTarget?.kind === 'inline'
            ? 'Exact 16:9 Inline Article Frame'
            : 'Exact 16:10 Blog Cover Frame'
        }
        applyLabel={
          cropTarget?.kind === 'inline' ? 'Apply 16:9 Crop' : 'Apply 16:10 Crop'
        }
        onCancel={() => setCropTarget(null)}
        onCropComplete={(croppedFile, croppedPreviewUrl) => {
          const target = cropTarget;
          setCropTarget(null);
          if (!target) return;
          if (target.kind === 'cover') {
            setSelectedCoverFile(croppedFile);
            setCoverPreview(croppedPreviewUrl);
            setServerError(null);
          } else {
            void handleInlineImageUpload(target.blockIdx, croppedFile);
          }
        }}
      />
    </div>,
    document.body
  );
}
