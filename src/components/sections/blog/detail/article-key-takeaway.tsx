import { Target } from 'lucide-react';
import type { ArticleKeyTakeawayData } from '@/features/blog/types';

export interface ArticleKeyTakeawayProps {
  takeaway?: ArticleKeyTakeawayData;
}

export function ArticleKeyTakeaway({ takeaway }: ArticleKeyTakeawayProps) {
  if (!takeaway?.body?.trim()) {
    return null;
  }

  return (
    <aside
      aria-label={takeaway.title?.trim() || 'Key Takeaway'}
      className="relative flex items-start gap-4 overflow-hidden rounded-xl border border-[#146736]/20 bg-[linear-gradient(145deg,rgba(236,246,239,0.9)_0%,rgba(225,240,230,0.74)_100%)] px-5 py-4 ring-1 ring-inset ring-white/80 shadow-[0_10px_26px_-12px_rgba(6,61,48,0.12),inset_0_1px_1px_rgba(255,255,255,0.85)] backdrop-blur-sm md:backdrop-blur-xl backdrop-saturate-150 dark:border-[#2EB04B]/25 dark:bg-[linear-gradient(145deg,rgba(16,42,30,0.84)_0%,rgba(10,28,20,0.76)_100%)] dark:ring-white/10 dark:shadow-[0_14px_28px_-14px_rgba(0,0,0,0.5)]"
    >
      <div
        aria-hidden="true"
        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D5E6DA] text-[#063D30] dark:bg-[#143324] dark:text-[#6EE7A8]"
      >
        <Target className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0">
        <h3 className="font-sans text-[15px] font-bold text-[#063D30] dark:text-[#6EE7A8]">
          {takeaway.title?.trim() || 'Key Takeaway'}
        </h3>
        <p className="mt-1 text-[14.5px] leading-[1.65] text-[#2A302C] dark:text-white/85">
          {takeaway.body.trim()}
        </p>
      </div>
    </aside>
  );
}
