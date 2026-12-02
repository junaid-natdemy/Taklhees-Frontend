import type { BlogArticle } from '@/features/blog/types';
import { ArticleKeyTakeaway } from './article-key-takeaway';
import { ArticleParagraph } from './article-paragraph';
import { ArticleQuickFacts } from './article-quick-facts';

export interface ArticleExecutiveOverviewProps {
  article: BlogArticle;
}

export function ArticleExecutiveOverview({
  article,
}: ArticleExecutiveOverviewProps) {
  const heading =
    article.overviewHeading?.trim() || `At a Glance: ${article.category}`;

  const introParagraphs =
    article.introduction && article.introduction.length > 0
      ? article.introduction.filter((p) => p.trim().length > 0)
      : article.content
          .filter(
            (p) =>
              p.trim().length > 0 &&
              !/^#{2,4}\s+/.test(p.trim()) &&
              !/^<(h[234]|ul|ol|blockquote|table)\b/i.test(p.trim()) &&
              p.trim() !== article.excerpt.trim()
          )
          .slice(0, 1);

  return (
    <section
      aria-labelledby="executive-overview-heading"
      className="space-y-6"
    >
      {/* Eyebrow Label */}
      <div className="flex items-center gap-3">
        <span className="h-[1.5px] w-7 bg-[#C9A45C]" aria-hidden="true" />
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#063D30] dark:text-[#6EE7A8]">
          Executive Overview
        </p>
      </div>

      {/* Article-Specific Overview H2 */}
      <h2
        id="executive-overview-heading"
        className="font-serif text-[26px] font-bold leading-[1.2] tracking-tight text-[#171717] dark:text-[#F5F5F2] sm:text-[32px]"
      >
        {heading}
      </h2>

      {/* Introduction Paragraphs (never duplicates hero excerpt) */}
      {introParagraphs.length > 0 && (
        <div className="space-y-4">
          {introParagraphs.map((paragraph, index) => {
            const trimmed = paragraph.trim();
            const isHtml = /<\/?(p|strong|em|b|i|a|code|br)\b/i.test(trimmed);
            const cleaned = trimmed
              .replace(/^<p[^>]*>/i, '')
              .replace(/<\/p>$/i, '');
            return (
              <ArticleParagraph key={index} text={cleaned} isHtml={isHtml} />
            );
          })}
        </div>
      )}

      {/* Optional Key Takeaway */}
      <ArticleKeyTakeaway takeaway={article.keyTakeaway} />

      {/* Optional Quick Facts Grid */}
      <ArticleQuickFacts facts={article.quickFacts} />
    </section>
  );
}
