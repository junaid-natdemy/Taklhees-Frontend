import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export interface ArticleInlineCTAProps {
  heading: string;
  description?: string;
  ctaLabel: string;
  ctaHref: string;
}

export function ArticleInlineCTA({
  heading,
  description,
  ctaLabel,
  ctaHref,
}: ArticleInlineCTAProps) {
  if (!heading.trim() || !ctaLabel.trim()) return null;

  return (
    <aside className="flex flex-col justify-between gap-4 rounded-2xl border border-[#C9A45C]/35 bg-[linear-gradient(148deg,rgba(255,254,250,0.9)_0%,rgba(249,245,233,0.78)_56%,rgba(232,243,236,0.7)_100%)] px-5 py-5 ring-1 ring-inset ring-white/85 shadow-[0_14px_32px_-14px_rgba(12,38,24,0.12),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-150 dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.84)_0%,rgba(11,22,17,0.76)_60%,rgba(7,26,18,0.84)_100%)] dark:ring-white/10 sm:flex-row sm:items-center sm:px-6">
      <div className="min-w-0">
        <p className="font-serif text-lg font-bold text-[#171717] dark:text-[#F5F5F2]">
          {heading}
        </p>
        {description && (
          <p className="mt-1 text-sm leading-relaxed text-[#4E534F] dark:text-white/75">
            {description}
          </p>
        )}
      </div>

      <Link
        href={ctaHref}
        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#063D30] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B4A38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:bg-[#146736] dark:hover:bg-[#1A7D43]"
      >
        <span>{ctaLabel}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </aside>
  );
}
