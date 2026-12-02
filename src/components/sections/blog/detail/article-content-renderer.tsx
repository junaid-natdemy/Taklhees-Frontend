import type { ArticleContentBlock } from '@/features/blog/types';
import { ArticleHeading } from './article-heading';
import { ArticleImage } from './article-image';
import { ArticleInlineCTA } from './article-inline-cta';
import { ArticleList } from './article-list';
import { ArticleNotice } from './article-notice';
import { ArticleParagraph } from './article-paragraph';
import { ArticleQuote } from './article-quote';
import { ArticleSteps } from './article-steps';
import { ArticleTable } from './article-table';

export interface ArticleContentRendererProps {
  blocks: readonly ArticleContentBlock[];
}

export function ArticleContentRenderer({
  blocks,
}: ArticleContentRendererProps) {
  if (blocks.length === 0) return null;

  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading':
            return (
              <ArticleHeading
                key={block.id ?? index}
                id={block.id}
                level={block.level}
                text={block.text}
              />
            );
          case 'paragraph':
            return (
              <ArticleParagraph
                key={index}
                text={block.text}
                isHtml={block.isHtml}
              />
            );
          case 'image':
            return (
              <ArticleImage
                key={index}
                src={block.src}
                alt={block.alt}
                caption={block.caption}
                width={block.width}
                height={block.height}
              />
            );
          case 'table':
            return (
              <ArticleTable
                key={index}
                caption={block.caption}
                headers={block.headers}
                rows={block.rows}
              />
            );
          case 'steps':
            return (
              <ArticleSteps
                key={index}
                items={block.items}
                orientation={block.orientation}
              />
            );
          case 'list':
            return (
              <ArticleList
                key={index}
                ordered={block.ordered}
                items={block.items}
              />
            );
          case 'notice':
            return (
              <ArticleNotice
                key={index}
                variant={block.variant}
                title={block.title}
                body={block.body}
              />
            );
          case 'quote':
            return (
              <ArticleQuote
                key={index}
                text={block.text}
                attribution={block.attribution}
              />
            );
          case 'inline-cta':
            return (
              <ArticleInlineCTA
                key={index}
                heading={block.heading}
                description={block.description}
                ctaLabel={block.ctaLabel}
                ctaHref={block.ctaHref}
              />
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
