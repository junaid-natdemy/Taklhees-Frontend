import { cn } from '@/lib/utils';

function Bone({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-[#146736]/[0.08] dark:bg-white/[0.07]',
        className
      )}
    />
  );
}

export function AdminCardsGridSkeleton({
  count = 8,
  columns = 4,
  variant = 'page',
}: {
  count?: number;
  columns?: 3 | 4;
  variant?: 'page' | 'testimonial';
}) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading cards"
      className={cn(
        'grid grid-cols-1 gap-4',
        columns === 4
          ? 'sm:grid-cols-2 lg:grid-cols-4'
          : 'md:grid-cols-2 xl:grid-cols-3'
      )}
    >
      {Array.from({ length: count }).map((_, idx) =>
        variant === 'testimonial' ? (
          <div
            key={idx}
            className="flex flex-col justify-between gap-4 rounded-[22px] border border-[#146736]/10 bg-white/85 p-5 shadow-xs dark:border-white/10 dark:bg-[#0D1612]/85"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Bone className="h-5 w-16 rounded-md" />
                  <Bone className="h-5 w-20 rounded-full" />
                </div>
                <Bone className="h-4 w-20 rounded-md" />
              </div>
              <div className="space-y-2 pt-1">
                <Bone className="h-3.5 w-full" />
                <Bone className="h-3.5 w-11/12" />
                <Bone className="h-3.5 w-4/5" />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-black/5 pt-3 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <Bone className="h-9 w-9 shrink-0 rounded-full" />
                <div className="space-y-1.5">
                  <Bone className="h-3 w-28" />
                  <Bone className="h-2.5 w-20" />
                </div>
              </div>
              <Bone className="h-6 w-14 rounded-full" />
            </div>
          </div>
        ) : (
          <div
            key={idx}
            className="flex h-52 flex-col justify-between rounded-[22px] border border-[#146736]/10 bg-white/85 p-5 shadow-xs dark:border-white/10 dark:bg-[#0E1713]/85"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <Bone className="h-11 w-11 rounded-2xl" />
                <Bone className="h-5 w-20 rounded-full" />
              </div>
              <Bone className="mt-4 h-5 w-3/4" />
              <Bone className="mt-2 h-3 w-full" />
              <Bone className="mt-1.5 h-3 w-5/6" />
            </div>
            <div className="border-t border-black/5 pt-3.5 dark:border-white/10">
              <div className="flex items-center justify-between">
                <Bone className="h-3 w-24" />
                <Bone className="h-3 w-16" />
              </div>
              <Bone className="mt-3 h-3.5 w-28" />
            </div>
          </div>
        )
      )}
    </div>
  );
}

const ROW_TITLE_WIDTHS = ['w-40', 'w-52', 'w-36', 'w-48', 'w-44', 'w-56'] as const;
const ROW_SUB_WIDTHS = ['w-60', 'w-72', 'w-52', 'w-64', 'w-56', 'w-68'] as const;

export function AdminRowsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading list"
      className="divide-y divide-[#C9A45C]/15 dark:divide-white/[0.06]"
    >
      {/* Subtle table header placeholder on desktop to prevent vertical layout shift */}
      <div className="hidden items-center justify-between gap-4 bg-[#F6F3EB]/60 px-5 py-3 md:flex dark:bg-white/[0.02]">
        <div className="flex items-center gap-4">
          <Bone className="h-3 w-6 rounded-md" />
          <Bone className="h-3 w-20 rounded-md" />
        </div>
        <div className="flex items-center gap-8">
          <Bone className="h-3 w-14 rounded-md" />
          <Bone className="h-3 w-16 rounded-md" />
          <Bone className="h-3 w-14 rounded-md" />
          <Bone className="h-3 w-16 rounded-md" />
        </div>
      </div>

      {Array.from({ length: count }).map((_, idx) => {
        const titleW = ROW_TITLE_WIDTHS[idx % ROW_TITLE_WIDTHS.length];
        const subW = ROW_SUB_WIDTHS[idx % ROW_SUB_WIDTHS.length];
        return (
          <div
            key={idx}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <Bone className="hidden h-5 w-7 shrink-0 rounded-md sm:block" />
              <Bone className="h-11 w-11 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1 space-y-2">
                <Bone className={cn('h-4 max-w-full', titleW)} />
                <Bone className={cn('h-3 max-w-full opacity-80', subW)} />
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Bone className="hidden h-6 w-16 rounded-full sm:block" />
              <Bone className="h-6 w-18 rounded-full" />
              <Bone className="h-8 w-8 rounded-full" />
              <Bone className="h-8 w-8 rounded-full" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminContentEditorSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading page editor" className="space-y-5">
      {/* Top Bar Skeleton */}
      <div className="flex flex-col gap-4 rounded-[24px] border border-[#146736]/12 bg-white/85 p-5 shadow-xs dark:border-white/10 dark:bg-[#0D1612]/85 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Bone className="h-9 w-9 shrink-0 rounded-xl" />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Bone className="h-6 w-40" />
              <Bone className="h-5 w-20 rounded-full" />
            </div>
            <Bone className="h-3.5 w-72 max-w-full" />
          </div>
        </div>
        <Bone className="h-9 w-36 rounded-xl" />
      </div>

      {/* Form Card Skeleton */}
      <div className="space-y-6 rounded-[24px] border border-[#146736]/12 bg-white/90 p-6 shadow-xs dark:border-white/10 dark:bg-[#0D1612]/90">
        <div className="flex items-center justify-between border-b border-black/5 pb-4 dark:border-white/10">
          <div className="space-y-2">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-6 w-52" />
            <Bone className="h-3.5 w-80 max-w-full" />
          </div>
          <Bone className="h-9 w-28 rounded-xl" />
        </div>

        <div className="space-y-4">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="space-y-2">
              <div className="flex items-center justify-between">
                <Bone className="h-3.5 w-28" />
                <Bone className="h-5 w-14 rounded-full" />
              </div>
              <Bone className={row === 3 ? 'h-20 w-full' : 'h-11 w-full'} />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-black/5 pt-4 dark:border-white/10">
          <Bone className="h-4 w-56" />
          <Bone className="h-10 w-44 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function AdminWorkspaceLoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading workspace" className="space-y-5 p-2 sm:p-4">
      <div className="flex flex-col gap-3 rounded-[24px] border border-[#146736]/12 bg-white/85 p-6 shadow-xs dark:border-white/10 dark:bg-[#0D1612]/85 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2.5">
          <Bone className="h-4 w-32 rounded-full" />
          <Bone className="h-7 w-64" />
          <Bone className="h-3.5 w-80 max-w-full" />
        </div>
        <Bone className="h-9 w-36 rounded-xl" />
      </div>
      <AdminCardsGridSkeleton count={6} columns={3} variant="testimonial" />
    </div>
  );
}
