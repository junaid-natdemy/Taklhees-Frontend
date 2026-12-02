import type { ArticleOverviewRow } from '@/features/blog/types';

export interface ArticleQuickOverviewProps {
  heading: string;
  subtitle: string;
  rows: readonly ArticleOverviewRow[];
  note: string;
}

export function ArticleQuickOverview({
  heading,
  subtitle,
  rows,
  note,
}: ArticleQuickOverviewProps) {
  return (
    <section
      aria-labelledby="article-quick-overview-heading"
      className="border border-[#C9A45C]/40 bg-[#FBF9F4] dark:border-[#C9A45C]/25 dark:bg-[#0C120F]"
    >
      {/* Top Emerald & Champagne Accent Rule */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#063D30] via-[#146736] to-[#C9A45C]"
      />

      <div className="border-b border-[#C9A45C]/30 px-5 py-4 dark:border-[#C9A45C]/20 sm:px-7 sm:py-5">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#9A7835] dark:text-[#C9A45C]">
          Quick Reference
        </p>
        <h2
          id="article-quick-overview-heading"
          className="mt-1 font-serif text-xl font-bold tracking-tight text-[#063D30] dark:text-[#F5F5F2] sm:text-2xl"
        >
          {heading}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-[#4E534F] dark:text-white/70">
          {subtitle}
        </p>
      </div>

      <dl className="divide-y divide-[#C9A45C]/25 dark:divide-white/10">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-1.5 px-5 py-3.5 sm:grid-cols-[190px_1fr] sm:gap-6 sm:px-7 sm:py-4"
          >
            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#063D30] dark:text-[#6EE7A8] sm:pt-0.5">
              {row.label}
            </dt>
            <dd className="text-[14.5px] leading-relaxed text-[#2A302C] dark:text-white/85">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="border-t border-[#C9A45C]/30 bg-[#F4F0E6]/75 px-5 py-3 dark:border-[#C9A45C]/20 dark:bg-[#090E0B] sm:px-7">
        <p className="text-xs leading-relaxed text-[#525954] dark:text-white/65">
          {note}
        </p>
      </div>
    </section>
  );
}
