import type {
  ArticleContentBlock,
  ArticleQuickFact,
  ArticleSectionBlock,
} from '@/features/blog/types';
import { BLOG_FIELD_LIMITS } from '@/schemas/blog.schema';
import type { BlogAuthorType } from '@/types/blog.types';

export const BLOG_AI_START_MARKER = '[[TAKHLEES_BLOG_START]]';
export const BLOG_AI_END_MARKER = '[[TAKHLEES_BLOG_END]]';

const LEGACY_START_MARKER = '<<<TAKHLEES_BLOG_START>>>';
const LEGACY_END_MARKER = '<<<TAKHLEES_BLOG_END>>>';

const ALLOWED_QUICK_FACT_ICONS = new Set<NonNullable<ArticleQuickFact['icon']>>([
  'briefcase',
  'map-pin',
  'clock',
  'coins',
  'file',
  'shield',
  'building',
]);

const ALLOWED_CTA_ROUTES = new Set<string>([
  '/ae/contact',
  '/ae/services',
  '/ae/branches',
  '/ae/about',
  '/ae/career',
  '/ae/gallery',
  '/ae/blog',
  '/ae',
]);

const ALLOWED_NOTICE_VARIANTS = new Set<'info' | 'tip' | 'warning' | 'takeaway'>([
  'info',
  'tip',
  'warning',
  'takeaway',
]);

export const MASTER_BLOG_PROMPT = `You are a senior UAE Corporate Setup, Legal, PRO & Regulatory Editorial Writer for Takhlees Business (Abu Dhabi & UAE).

Turn the topic or rough notes at the bottom into a comprehensive, authoritative, publication-ready UAE guide formatted strictly for the Takhlees Blog CMS.

CRITICAL FORMAT RULES (MUST FOLLOW EXACTLY):
1. Return ONE single code block (using \`\`\`text ... \`\`\`) so the user can click "Copy code" in 1 click.
2. Inside that code block:
   - The VERY FIRST line must be literally: ${BLOG_AI_START_MARKER}
   - The VERY LAST line must be literally: ${BLOG_AI_END_MARKER}
   - Everything between those two lines must be strictly valid JSON (no comments, no trailing commas, no markdown fences inside).
3. Do NOT include "category" or "readingTimeMinutes" — the admin selects category manually and reading time is calculated automatically.
4. For every inline "image" block, ALWAYS set "src": "" (empty string). Never invent or guess URLs. Include 1 or 2 well-placed image blocks with rich "alt" and "caption".
5. Keep strict character limits:
   - "title": max ${BLOG_FIELD_LIMITS.title} characters
   - "excerpt": max ${BLOG_FIELD_LIMITS.excerpt} characters
   - "coverImageAlt": max ${BLOG_FIELD_LIMITS.altText} characters
   - "overviewHeading" and "conclusionHeading": max ${BLOG_FIELD_LIMITS.overviewHeading} characters
6. Allowed "quickFacts" icon values ONLY: "briefcase" | "map-pin" | "clock" | "coins" | "file" | "shield" | "building"
7. Allowed "inline-cta" "ctaHref" values ONLY: "/ae/contact" | "/ae/services" | "/ae/branches" | "/ae/about" | "/ae/career" | "/ae/gallery" | "/ae/blog" | "/ae"
8. Allowed "notice" variant values ONLY: "info" | "tip" | "warning" | "takeaway"

EDITORIAL DEPTH & QUALITY RULES:
- Write a thorough, high-value guide (around 900–1,400 words total across 14–22 blocks). Never write thin 1-line placeholders.
- Structure "blocks" naturally with numbered H2 headings ("1. ...", "2. ...", etc.) and H3 subheadings where helpful.
- Include:
  * Multiple rich "paragraph" blocks using **bold** for key UAE authorities (ADJD, TAMM, ADDED, DET, ICP, MOHRE, MOFA, etc.), legal terms, and requirements.
  * At least 1 "steps" block (4–6 clear sequential steps) for any application or registration process.
  * At least 1 "table" block comparing options, eligibility, fees, or timelines.
  * At least 1 "list" block for required documents or eligibility criteria.
  * 1–2 "notice" blocks ("tip" or "warning") with practical compliance advice.
  * 1–2 "image" blocks ("src": "") placed naturally after key sections.
  * 1 "quote" block and 1 "inline-cta" block near the end.

EXACT OUTPUT FORMAT:
\`\`\`text
${BLOG_AI_START_MARKER}
{
  "title": "Clear SEO-friendly article title",
  "excerpt": "Concise 1-2 sentence summary shown on blog cards and SEO meta description.",
  "coverImageAlt": "Descriptive alt text for the main article cover image",
  "authorName": "Takhlees Corporate Setup Team",
  "authorRole": "Business Formation Specialists",
  "authorType": "organization",
  "authorBio": "A team of UAE business setup specialists and regulatory researchers sharing practical guidance on company formation, licensing, and compliance across the Emirates.",
  "overviewHeading": "At a Glance: <Short Topic Name>",
  "introduction": [
    "First executive overview paragraph explaining why this topic matters in the UAE.",
    "Second paragraph summarizing what readers will learn in this guide."
  ],
  "keyTakeaway": {
    "title": "Key Takeaway",
    "body": "High-impact 1-2 sentence executive takeaway."
  },
  "quickFacts": [
    { "label": "Jurisdiction", "value": "Abu Dhabi & UAE", "icon": "map-pin" },
    { "label": "Authority", "value": "ADJD / TAMM / MOFA", "icon": "building" },
    { "label": "Timeline", "value": "3-5 Working Days", "icon": "clock" }
  ],
  "blocks": [
    { "type": "heading", "level": 2, "text": "1. Overview & Legal Framework" },
    { "type": "paragraph", "text": "Detailed editorial paragraph explaining **key requirement** clearly." },
    { "type": "image", "src": "", "alt": "Descriptive alt text for section image", "caption": "Editorial caption explaining what the image illustrates." },
    { "type": "heading", "level": 2, "text": "2. Step-by-Step Procedure" },
    { "type": "steps", "items": [{ "title": "Step 1", "description": "Actionable detail." }, { "title": "Step 2", "description": "Actionable detail." }] },
    { "type": "heading", "level": 2, "text": "3. Comparison & Requirements" },
    { "type": "table", "caption": "Key comparison overview", "headers": ["Criteria", "Details"], "rows": [["Example Row", "Requirement detail"]] },
    { "type": "list", "ordered": false, "items": [{ "text": "Required document 1" }, { "text": "Required document 2" }] },
    { "type": "notice", "variant": "tip", "title": "Advisory Tip", "body": "Practical compliance tip to avoid delays." },
    { "type": "quote", "text": "Short insightful statement from our advisory desk.", "attribution": "Takhlees Advisory Desk" },
    { "type": "inline-cta", "heading": "Need assistance with this procedure?", "description": "Speak with our UAE advisory specialists.", "ctaLabel": "Request Consultation", "ctaHref": "/ae/contact" }
  ],
  "conclusionHeading": "Final Takeaway: <Short Topic Name>",
  "conclusionContent": "Clear, reassuring closing summary paragraph.",
  "keyTakeaways": [
    "Actionable takeaway 1",
    "Actionable takeaway 2",
    "Actionable takeaway 3"
  ]
}
${BLOG_AI_END_MARKER}
\`\`\`

--- TOPIC / SOURCE NOTES (PASTE YOUR TOPIC OR ROUGH NOTES BELOW) ---
`;

export interface ParsedBlogAiData {
  title: string;
  excerpt: string;
  cover_image_alt: string;
  author_name: string;
  author_role: string;
  author_type: BlogAuthorType;
  author_bio: string;
  overview_heading: string;
  introduction: string[];
  key_takeaway: { title: string; body: string };
  quick_facts: ArticleQuickFact[];
  blocks: ArticleContentBlock[];
  conclusion_heading: string;
  conclusion_content: string;
  key_takeaways: string[];
}

export type ParseBlogAiResult =
  | { ok: true; data: ParsedBlogAiData; warnings: string[] }
  | { ok: false; error: string };

function clampText(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function sanitizeJsonText(rawInsideMarkers: string): string {
  let cleaned = rawInsideMarkers.trim();
  // Strip optional markdown code fences if AI wrapped JSON inside markers
  cleaned = cleaned
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  // Replace smart quotes with straight quotes
  cleaned = cleaned
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'");
  // Remove trailing commas before } or ]
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');
  return cleaned;
}

function isVerifiedImageUrl(src: string): boolean {
  if (!src) return false;
  return src.startsWith('/images/') || src.startsWith('/media/');
}

function sanitizeBlocks(
  rawBlocks: unknown,
  warnings: string[]
): ArticleContentBlock[] {
  if (!Array.isArray(rawBlocks)) return [];

  const result: ArticleContentBlock[] = [];
  let strippedFakeImageCount = 0;

  for (const item of rawBlocks) {
    if (!item || typeof item !== 'object') continue;
    const b = item as Record<string, unknown>;
    const type = asString(b.type);

    if (type === 'heading') {
      const text = asString(b.text);
      if (!text) continue;
      const lvl = Number(b.level);
      const level: 2 | 3 | 4 = lvl === 3 ? 3 : lvl === 4 ? 4 : 2;
      result.push({ type: 'heading', level, text });
    } else if (type === 'paragraph') {
      const text = asString(b.text);
      if (!text) continue;
      result.push({ type: 'paragraph', text });
    } else if (type === 'image') {
      const rawSrc = asString(b.src);
      const safeSrc = isVerifiedImageUrl(rawSrc) ? rawSrc : '';
      if (rawSrc && !safeSrc) {
        strippedFakeImageCount += 1;
      }
      result.push({
        type: 'image',
        src: safeSrc,
        alt: clampText(b.alt, BLOG_FIELD_LIMITS.altText),
        caption: asString(b.caption),
      });
    } else if (type === 'list') {
      const rawItems = Array.isArray(b.items) ? b.items : [];
      const items = rawItems
        .map((it) => {
          if (typeof it === 'string') return { text: it.trim() };
          if (it && typeof it === 'object') {
            return { text: asString((it as Record<string, unknown>).text) };
          }
          return { text: '' };
        })
        .filter((it) => Boolean(it.text));
      if (items.length === 0) continue;
      result.push({
        type: 'list',
        ordered: Boolean(b.ordered),
        items,
      });
    } else if (type === 'steps') {
      const rawItems = Array.isArray(b.items) ? b.items : [];
      const items = rawItems
        .map((it) => {
          if (!it || typeof it !== 'object') return { title: '', description: '' };
          const obj = it as Record<string, unknown>;
          return {
            title: asString(obj.title),
            description: asString(obj.description),
          };
        })
        .filter((it) => Boolean(it.title || it.description));
      if (items.length === 0) continue;
      result.push({ type: 'steps', items });
    } else if (type === 'table') {
      const headers = Array.isArray(b.headers)
        ? b.headers.map((h) => String(h ?? '').trim()).filter(Boolean)
        : [];
      if (headers.length === 0) continue;
      const rawRows = Array.isArray(b.rows) ? b.rows : [];
      const rows = rawRows
        .filter((r) => Array.isArray(r))
        .map((r) => {
          const cells = (r as unknown[]).map((c) => String(c ?? '').trim());
          while (cells.length < headers.length) cells.push('');
          return cells.slice(0, headers.length);
        });
      result.push({
        type: 'table',
        caption: asString(b.caption),
        headers,
        rows,
      });
    } else if (type === 'notice') {
      const body = asString(b.body);
      if (!body) continue;
      const rawVariant = asString(b.variant) as
        | 'info'
        | 'tip'
        | 'warning'
        | 'takeaway';
      const variant = ALLOWED_NOTICE_VARIANTS.has(rawVariant)
        ? rawVariant
        : 'info';
      result.push({
        type: 'notice',
        variant,
        title: asString(b.title),
        body,
      });
    } else if (type === 'quote') {
      const text = asString(b.text);
      if (!text) continue;
      result.push({
        type: 'quote',
        text,
        attribution: asString(b.attribution),
      });
    } else if (type === 'inline-cta') {
      const heading = asString(b.heading) || 'Need assistance with this procedure?';
      const ctaLabel = asString(b.ctaLabel) || 'Request Consultation';
      const rawHref = asString(b.ctaHref);
      const ctaHref = ALLOWED_CTA_ROUTES.has(rawHref) ? rawHref : '/ae/contact';
      result.push({
        type: 'inline-cta',
        heading,
        description: asString(b.description),
        ctaLabel,
        ctaHref,
      });
    }
  }

  if (strippedFakeImageCount > 0) {
    warnings.push(
      `Cleared ${strippedFakeImageCount} unverified AI image URL(s) — please upload real image file(s) below.`
    );
  }

  return result;
}

export function parseBlogAiOutput(raw: string): ParseBlogAiResult {
  const input = raw.trim();
  if (!input) {
    return { ok: false, error: 'Paste the AI output first.' };
  }

  const startMarker = input.includes(BLOG_AI_START_MARKER)
    ? BLOG_AI_START_MARKER
    : LEGACY_START_MARKER;
  const endMarker = input.includes(BLOG_AI_END_MARKER)
    ? BLOG_AI_END_MARKER
    : LEGACY_END_MARKER;

  const startIdx = input.indexOf(startMarker);
  const endIdx = input.indexOf(endMarker);

  if (startIdx === -1 && endIdx === -1) {
    return {
      ok: false,
      error: `This text was not generated using the Takhlees Blog Prompt (missing ${BLOG_AI_START_MARKER}). Click "Copy AI Prompt" first.`,
    };
  }

  if (startIdx !== -1 && endIdx === -1) {
    return {
      ok: false,
      error: `Looks like your copy was cut off — please copy all the way down to ${BLOG_AI_END_MARKER}.`,
    };
  }

  if (endIdx <= startIdx) {
    return {
      ok: false,
      error: `Invalid marker order. Ensure ${BLOG_AI_START_MARKER} appears before ${BLOG_AI_END_MARKER}.`,
    };
  }

  const betweenMarkers = input.slice(startIdx + startMarker.length, endIdx);
  const cleanedJson = sanitizeJsonText(betweenMarkers);

  let parsedUnknown: unknown;
  try {
    parsedUnknown = JSON.parse(cleanedJson);
  } catch {
    return {
      ok: false,
      error:
        'Could not parse the JSON inside the markers. Ask the AI to output valid JSON only between the markers.',
    };
  }

  if (!parsedUnknown || typeof parsedUnknown !== 'object' || Array.isArray(parsedUnknown)) {
    return {
      ok: false,
      error: 'The AI output must be a single JSON object.',
    };
  }

  const obj = parsedUnknown as Record<string, unknown>;
  const warnings: string[] = [];

  const title = clampText(obj.title, BLOG_FIELD_LIMITS.title);
  const excerpt = clampText(obj.excerpt, BLOG_FIELD_LIMITS.excerpt);
  if (!title || !excerpt) {
    return {
      ok: false,
      error: 'AI output is missing required "title" or "excerpt".',
    };
  }

  const rawAuthorType = asString(obj.authorType);
  const author_type: BlogAuthorType =
    rawAuthorType === 'person' ? 'person' : 'organization';

  const introduction = Array.isArray(obj.introduction)
    ? obj.introduction.map((p) => asString(p)).filter(Boolean)
    : [];

  const rawKt =
    obj.keyTakeaway && typeof obj.keyTakeaway === 'object'
      ? (obj.keyTakeaway as Record<string, unknown>)
      : {};

  const quick_facts: ArticleQuickFact[] = Array.isArray(obj.quickFacts)
    ? obj.quickFacts
        .filter((f) => f && typeof f === 'object')
        .map((f) => {
          const fact = f as Record<string, unknown>;
          const rawIcon = asString(fact.icon) as NonNullable<
            ArticleQuickFact['icon']
          >;
          return {
            label: asString(fact.label),
            value: asString(fact.value),
            icon: ALLOWED_QUICK_FACT_ICONS.has(rawIcon) ? rawIcon : 'file',
          };
        })
        .filter((f) => Boolean(f.label && f.value))
    : [];

  const blocks = sanitizeBlocks(obj.blocks, warnings);

  const key_takeaways = Array.isArray(obj.keyTakeaways)
    ? obj.keyTakeaways.map((t) => asString(t)).filter(Boolean)
    : [];

  return {
    ok: true,
    warnings,
    data: {
      title,
      excerpt,
      cover_image_alt:
        clampText(obj.coverImageAlt, BLOG_FIELD_LIMITS.altText) || title,
      author_name:
        clampText(obj.authorName, BLOG_FIELD_LIMITS.authorName) ||
        'Takhlees Corporate Setup Team',
      author_role:
        clampText(obj.authorRole, BLOG_FIELD_LIMITS.authorRole) ||
        'Business Formation Specialists',
      author_type,
      author_bio: asString(obj.authorBio),
      overview_heading: clampText(
        obj.overviewHeading,
        BLOG_FIELD_LIMITS.overviewHeading
      ),
      introduction: introduction.length > 0 ? introduction : [''],
      key_takeaway: {
        title: asString(rawKt.title) || 'Key Takeaway',
        body: asString(rawKt.body),
      },
      quick_facts,
      blocks,
      conclusion_heading: clampText(
        obj.conclusionHeading,
        BLOG_FIELD_LIMITS.conclusionHeading
      ),
      conclusion_content: asString(obj.conclusionContent),
      key_takeaways,
    },
  };
}

export function calculateReadingTimeMinutes(parts: {
  title?: string;
  excerpt?: string;
  introduction?: readonly string[];
  blocks?: readonly ArticleContentBlock[];
  sections?: readonly ArticleSectionBlock[];
  conclusionContent?: string;
}): number {
  const chunks: string[] = [];
  if (parts.title) chunks.push(parts.title);
  if (parts.excerpt) chunks.push(parts.excerpt);
  if (parts.introduction) chunks.push(...parts.introduction);
  if (parts.conclusionContent) chunks.push(parts.conclusionContent);

  for (const sec of parts.sections ?? []) {
    if (sec.heading) chunks.push(sec.heading);
    chunks.push(...(sec.paragraphs ?? []));
  }

  for (const b of parts.blocks ?? []) {
    if (b.type === 'heading' || b.type === 'paragraph' || b.type === 'quote') {
      chunks.push(b.text);
    } else if (b.type === 'list') {
      chunks.push(...b.items.map((i) => i.text));
    } else if (b.type === 'steps') {
      chunks.push(
        ...b.items.flatMap((i) => [i.title, i.description ?? ''])
      );
    } else if (b.type === 'table') {
      chunks.push(...b.headers, ...b.rows.flat());
    } else if (b.type === 'notice') {
      chunks.push(b.title ?? '', b.body);
    } else if (b.type === 'inline-cta') {
      chunks.push(b.heading, b.description ?? '');
    }
  }

  const words = chunks
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const estimated = Math.ceil(words / 200);
  return Math.max(2, Math.min(60, estimated || 2));
}
