import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ArticleInlineLink } from '@/features/blog/types';

export interface ArticleIntroductionProps {
  eyebrow: string;
  paragraphs: readonly string[];
  internalLinks?: readonly ArticleInlineLink[];
}

export function ArticleIntroduction({
  eyebrow,
  paragraphs,
  internalLinks,
}: ArticleIntroductionProps) {
  return (
    <section aria-label={eyebrow} className="space-y-5">
      <div className="flex items-center gap-3">
        <span className="h-[1.5px] w-7 bg-[#C9A45C]" aria-hidden="true" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#063D30] dark:text-[#6EE7A8]">
          {eyebrow}
        </p>
      </div>

      <div className="space-y-4 text-[15.5px] leading-[1.78] text-[#2A302C] dark:text-white/85 sm:text-[16.5px]">
        {paragraphs.map((paragraph, index) => (
          <p
            key={index}
            className={
              index === 0
                ? 'text-[16.5px] font-medium leading-[1.72] text-[#171717] dark:text-[#F5F5F2] sm:text-[17.5px]'
                : undefined
            }
          >
            {paragraph}
          </p>
        ))}
      </div>

      {internalLinks && internalLinks.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#C9A45C]/30 pt-4 dark:border-[#C9A45C]/20">
          {internalLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#146736] transition-colors hover:text-[#063D30] dark:text-[#6EE7A8] dark:hover:text-white"
            >
              <span className="underline decoration-[#C9A45C]/55 underline-offset-4 transition-colors group-hover:decoration-[#146736] dark:group-hover:decoration-[#6EE7A8]">
                {link.label}
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#C9A45C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
