import { AlertTriangle, Info, Lightbulb, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ArticleNoticeProps {
  variant?: 'info' | 'tip' | 'warning' | 'takeaway';
  title?: string;
  body: string;
}

const DEFAULT_TITLES: Record<
  NonNullable<ArticleNoticeProps['variant']>,
  string
> = {
  info: 'Important',
  tip: 'Advisory Tip',
  warning: 'Compliance Notice',
  takeaway: 'Key Takeaway',
};

function NoticeIcon({
  variant,
}: {
  variant: NonNullable<ArticleNoticeProps['variant']>;
}) {
  if (variant === 'warning') {
    return (
      <AlertTriangle
        className="h-4.5 w-4.5 shrink-0 text-[#9A7835] dark:text-[#E5C158]"
        aria-hidden="true"
      />
    );
  }
  if (variant === 'tip') {
    return (
      <Lightbulb
        className="h-4.5 w-4.5 shrink-0 text-[#146736] dark:text-[#6EE7A8]"
        aria-hidden="true"
      />
    );
  }
  if (variant === 'takeaway') {
    return (
      <Target
        className="h-4.5 w-4.5 shrink-0 text-[#063D30] dark:text-[#6EE7A8]"
        aria-hidden="true"
      />
    );
  }
  return (
    <Info
      className="h-4.5 w-4.5 shrink-0 text-[#063D30] dark:text-[#6EE7A8]"
      aria-hidden="true"
    />
  );
}

export function ArticleNotice({
  variant = 'info',
  title,
  body,
}: ArticleNoticeProps) {
  if (!body.trim()) return null;

  const isWarning = variant === 'warning';

  return (
    <aside
      aria-label={title?.trim() || DEFAULT_TITLES[variant]}
      className={cn(
        'flex items-start gap-3.5 rounded-xl border px-5 py-4 ring-1 ring-inset ring-white/80 backdrop-blur-xl backdrop-saturate-150 dark:ring-white/10',
        isWarning
          ? 'border-[#C9A45C]/45 bg-[linear-gradient(145deg,rgba(252,246,232,0.9)_0%,rgba(247,238,216,0.76)_100%)] shadow-[0_10px_24px_-12px_rgba(154,120,53,0.14),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:border-[#C9A45C]/30 dark:bg-[linear-gradient(145deg,rgba(28,22,10,0.86)_0%,rgba(18,14,6,0.78)_100%)]'
          : 'border-[#146736]/20 bg-[linear-gradient(145deg,rgba(236,246,239,0.9)_0%,rgba(225,240,230,0.74)_100%)] shadow-[0_10px_24px_-12px_rgba(6,61,48,0.12),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:border-[#2EB04B]/25 dark:bg-[linear-gradient(145deg,rgba(16,42,30,0.84)_0%,rgba(10,28,20,0.76)_100%)]'
      )}
    >
      <div className="mt-0.5">
        <NoticeIcon variant={variant} />
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            'text-[14.5px] font-bold',
            isWarning
              ? 'text-[#7A5D24] dark:text-[#E5C158]'
              : 'text-[#063D30] dark:text-[#6EE7A8]'
          )}
        >
          {title?.trim() || DEFAULT_TITLES[variant]}
        </p>
        <p className="mt-1 text-[14.5px] leading-[1.65] text-[#2A302C] dark:text-white/85">
          {body.trim()}
        </p>
      </div>
    </aside>
  );
}
