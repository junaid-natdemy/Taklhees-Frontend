export interface ArticleStepItem {
  title: string;
  description?: string;
}

export interface ArticleStepsProps {
  items: readonly ArticleStepItem[];
  orientation?: 'horizontal' | 'vertical';
}

export function ArticleSteps({
  items,
  orientation = 'horizontal',
}: ArticleStepsProps) {
  if (items.length === 0) return null;

  const useHorizontal =
    orientation === 'horizontal' && items.length >= 2 && items.length <= 5;

  if (useHorizontal) {
    return (
      <ol
        className="relative grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4"
        style={
          items.length < 5
            ? undefined
            : undefined
        }
      >
        {items.map((step, index) => (
          <li key={index} className="relative flex flex-col lg:items-center lg:text-center">
            {/* Connector line between step circles on desktop */}
            {index < items.length - 1 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-[calc(50%+18px)] hidden h-px w-[calc(100%-20px)] bg-[#C9A45C]/45 dark:bg-[#C9A45C]/30 lg:block"
              />
            )}

            <div className="flex items-start gap-3.5 lg:flex-col lg:items-center lg:gap-2.5">
              <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D5E6DA] font-sans text-xs font-bold text-[#063D30] dark:bg-[#143324] dark:text-[#6EE7A8]">
                {index + 1}
              </span>
              <div>
                <p className="font-sans text-[13.5px] font-bold leading-snug text-[#171717] dark:text-[#F5F5F2]">
                  {step.title}
                </p>
                {step.description && (
                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#525954] dark:text-white/70">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <ol className="relative space-y-4 border-l border-[#C9A45C]/40 pl-6 dark:border-[#C9A45C]/25">
      {items.map((step, index) => (
        <li key={index} className="relative">
          <span className="absolute -left-[37px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-[#D5E6DA] font-sans text-[11px] font-bold text-[#063D30] dark:bg-[#143324] dark:text-[#6EE7A8]">
            {index + 1}
          </span>
          <p className="font-sans text-[14.5px] font-bold text-[#171717] dark:text-[#F5F5F2]">
            {step.title}
          </p>
          {step.description && (
            <p className="mt-1 text-[14px] leading-relaxed text-[#4E534F] dark:text-white/75">
              {step.description}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
