import Image from 'next/image';
import { CheckCircle2, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { BlogArticle } from '@/features/blog/types';

export interface ArticleConclusionProps {
  article: BlogArticle;
}

export function ArticleConclusion({ article }: ArticleConclusionProps) {
  const conclusionText = article.conclusionContent?.trim();
  if (!conclusionText) {
    return null;
  }

  const heading =
    article.conclusionHeading?.trim() || `Final Takeaway: ${article.category}`;
  const takeaways =
    article.keyTakeaways?.filter((item) => item.trim().length > 0) ?? [];
  const hasImage = Boolean(article.conclusionImage?.trim());

  const gridColsClass =
    takeaways.length === 1
      ? 'grid-cols-1'
      : takeaways.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      aria-labelledby="article-conclusion-heading"
      className="border-t border-[#C9A45C]/30 pt-6 dark:border-[#C9A45C]/20"
    >
      <div
        className={cn(
          'grid grid-cols-1 gap-5',
          hasImage && 'lg:grid-cols-[minmax(0,1fr)_240px] lg:items-center lg:gap-8'
        )}
      >
        <div className="min-w-0 space-y-3">
          {/* Eyebrow */}
          <div className="flex items-center gap-2.5">
            <span className="h-[1.5px] w-6 bg-[#C9A45C]" aria-hidden="true" />
            <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#063D30] dark:text-[#6EE7A8]">
              Conclusion
            </p>
          </div>

          <h2
            id="article-conclusion-heading"
            className="font-serif text-[22px] font-bold leading-[1.18] tracking-tight text-[#171717] dark:text-[#F5F5F2] sm:text-[26px]"
          >
            {heading}
          </h2>

          <p className="max-w-[720px] text-[14.5px] leading-[1.6] text-[#2A302C] dark:text-white/85 sm:text-[15px]">
            {conclusionText}
          </p>

          {/* Optional Key Takeaways */}
          {takeaways.length > 0 && (
            <div className="rounded-xl border border-[#146736]/20 bg-[linear-gradient(145deg,rgba(236,246,239,0.9)_0%,rgba(225,240,230,0.74)_100%)] px-4 py-3.5 ring-1 ring-inset ring-white/80 shadow-[0_10px_24px_-12px_rgba(6,61,48,0.12),inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-xl backdrop-saturate-150 dark:border-[#2EB04B]/25 dark:bg-[linear-gradient(145deg,rgba(16,42,30,0.84)_0%,rgba(10,28,20,0.76)_100%)] dark:ring-white/10">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-md bg-[#D5E6DA] text-[#063D30] dark:bg-[#143324] dark:text-[#6EE7A8]"
                >
                  <Target className="h-3.5 w-3.5" />
                </span>
                <h3 className="font-serif text-[15px] font-bold text-[#063D30] dark:text-[#6EE7A8]">
                  Key Takeaways
                </h3>
              </div>

              <ul
                className={cn(
                  'mt-2.5 grid gap-3 sm:gap-4',
                  gridColsClass
                )}
              >
                {takeaways.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-[13px] leading-snug text-[#2A302C] dark:text-white/85"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#063D30] dark:text-[#6EE7A8]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Optional Supporting Visual */}
        {hasImage && article.conclusionImage && (
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#C9A45C]/35 bg-[#EFECE4] p-1.5 ring-1 ring-inset ring-white/80 shadow-[0_14px_30px_-14px_rgba(12,38,24,0.14)] backdrop-blur-md dark:border-[#C9A45C]/25 dark:bg-[#0D1310] dark:ring-white/10">
            <Image
              src={article.conclusionImage}
              alt={article.conclusionImageAlt?.trim() || article.title}
              fill
              loading="eager"
              decoding="async"
              sizes="(max-width: 1023px) 100vw, 240px"
              className="rounded-[10px] object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}
