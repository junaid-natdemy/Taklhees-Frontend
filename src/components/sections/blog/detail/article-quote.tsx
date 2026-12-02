export interface ArticleQuoteProps {
  text: string;
  attribution?: string;
}

export function ArticleQuote({ text, attribution }: ArticleQuoteProps) {
  if (!text.trim()) return null;

  return (
    <figure className="rounded-r-xl border-y border-r border-l-2 border-[#C9A45C]/30 border-l-[#C9A45C] bg-[linear-gradient(145deg,rgba(255,254,250,0.86)_0%,rgba(247,243,233,0.7)_100%)] py-4 pr-5 pl-6 ring-1 ring-inset ring-white/80 shadow-[0_10px_24px_-14px_rgba(12,38,24,0.1)] backdrop-blur-xl backdrop-saturate-150 dark:border-[#C9A45C]/20 dark:border-l-[#C9A45C] dark:bg-[linear-gradient(145deg,rgba(16,32,24,0.78)_0%,rgba(10,20,15,0.7)_100%)] dark:ring-white/10">
      <blockquote className="font-serif text-[17.5px] italic leading-[1.65] text-[#171717] dark:text-[#F5F5F2] sm:text-[19px]">
        {text.trim()}
      </blockquote>
      {attribution && (
        <figcaption className="mt-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#525954] dark:text-[#C9A45C]">
          — {attribution}
        </figcaption>
      )}
    </figure>
  );
}
