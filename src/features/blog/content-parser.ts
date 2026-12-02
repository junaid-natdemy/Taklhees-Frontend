import type {
  ArticleContentBlock,
  ArticleTocItem,
  BlogArticle,
} from './types';

function toHeadingSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function makeUniqueId(raw: string, used: Set<string>): string {
  const base = toHeadingSlug(raw) || 'section';
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  used.add(candidate);
  return candidate;
}

function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]+>/g, '').trim();
}

/**
 * Strips executable scripts, unsafe tags, inline event handlers, and dangerous URLs
 * from legacy rich-text HTML before rendering.
 */
export function sanitizeRichTextHtml(html: string): string {
  return html
    .replace(/<(script|style|iframe|object|embed|form|input)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|input)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi, '$1="#"')
    .trim();
}

function parseLegacyContentBlocks(
  article: BlogArticle,
  usedIds: Set<string>
): ArticleContentBlock[] {
  const blocks: ArticleContentBlock[] = [];
  const shouldSkipFirstPlainParagraph =
    (!article.introduction || article.introduction.length === 0) &&
    !article.sections?.length &&
    !article.blocks?.length;

  let skippedFirstPlain = false;

  for (const rawItem of article.content) {
    const trimmed = rawItem.trim();
    if (!trimmed) continue;

    // 1. Markdown headings (##, ###, ####)
    const mdHeading = /^(#{2,4})\s+(.+)$/.exec(trimmed);
    if (mdHeading) {
      const level = mdHeading[1].length as 2 | 3 | 4;
      const text = mdHeading[2].trim();
      blocks.push({
        type: 'heading',
        id: makeUniqueId(text, usedIds),
        level,
        text,
      });
      continue;
    }

    // 2. Legacy HTML headings (<h2>, <h3>, <h4>)
    const htmlHeading = /^<(h[234])[^>]*>([\s\S]*?)<\/\1>$/i.exec(trimmed);
    if (htmlHeading) {
      const level = Number(htmlHeading[1].slice(1)) as 2 | 3 | 4;
      const text = stripHtmlTags(htmlHeading[2]);
      if (text) {
        blocks.push({
          type: 'heading',
          id: makeUniqueId(text, usedIds),
          level,
          text,
        });
      }
      continue;
    }

    // 3. Legacy HTML lists (<ul> or <ol>)
    const htmlList = /^<(ul|ol)[^>]*>([\s\S]*?)<\/\1>$/i.exec(trimmed);
    if (htmlList) {
      const ordered = htmlList[1].toLowerCase() === 'ol';
      const items: { text: string }[] = [];
      const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
      let match = liRegex.exec(htmlList[2]);
      while (match) {
        const text = stripHtmlTags(match[1]);
        if (text) items.push({ text });
        match = liRegex.exec(htmlList[2]);
      }
      if (items.length > 0) {
        blocks.push({ type: 'list', ordered, items });
      }
      continue;
    }

    // 4. Legacy HTML blockquote
    const htmlQuote = /^<blockquote[^>]*>([\s\S]*?)<\/blockquote>$/i.exec(trimmed);
    if (htmlQuote) {
      const text = stripHtmlTags(htmlQuote[1]);
      if (text) {
        blocks.push({ type: 'quote', text });
      }
      continue;
    }

    // 5. Legacy HTML paragraph (<p>...</p>) or plain text
    const isHtmlParagraph = /^<p[^>]*>[\s\S]*<\/p>$/i.test(trimmed) || /<\/?(strong|em|b|i|a|code|br)\b/i.test(trimmed);
    if (shouldSkipFirstPlainParagraph && !skippedFirstPlain) {
      skippedFirstPlain = true;
      continue;
    }

    if (isHtmlParagraph) {
      const unwrapped = trimmed.replace(/^<p[^>]*>/i, '').replace(/<\/p>$/i, '');
      const sanitized = sanitizeRichTextHtml(unwrapped);
      if (sanitized) {
        blocks.push({ type: 'paragraph', text: sanitized, isHtml: true });
      }
      continue;
    }

    blocks.push({ type: 'paragraph', text: trimmed });
  }

  return blocks;
}

/**
 * Normalizes structured `blocks`, `sections`, or legacy `content` into a unified
 * array of `ArticleContentBlock` items with guaranteed-unique heading IDs.
 */
export function getNormalizedArticleBlocks(
  article: BlogArticle
): ArticleContentBlock[] {
  const usedIds = new Set<string>();

  if (article.blocks && article.blocks.length > 0) {
    return article.blocks.map((block) => {
      if (block.type !== 'heading') return block;
      return {
        ...block,
        id: makeUniqueId(block.id?.trim() || block.text, usedIds),
      };
    });
  }

  if (article.sections && article.sections.length > 0) {
    const out: ArticleContentBlock[] = [];
    for (const section of article.sections) {
      if (!section.heading.trim()) continue;
      out.push({
        type: 'heading',
        id: makeUniqueId(section.id?.trim() || section.heading, usedIds),
        level: section.level,
        text: section.heading.trim(),
      });
      for (const p of section.paragraphs) {
        if (p.trim()) {
          out.push({ type: 'paragraph', text: p.trim() });
        }
      }
    }
    return out;
  }

  return parseLegacyContentBlocks(article, usedIds);
}

/**
 * Automatically extracts primary H2 Table of Contents items from the article's actual headings.
 */
export function extractArticleHeadings(article: BlogArticle): ArticleTocItem[] {
  const blocks = getNormalizedArticleBlocks(article);
  const headings = blocks.filter(
    (b): b is Extract<ArticleContentBlock, { type: 'heading' }> =>
      b.type === 'heading' && b.level === 2
  );

  return headings.map((h) => ({
    id: h.id ?? toHeadingSlug(h.text),
    label: h.text,
  }));
}
