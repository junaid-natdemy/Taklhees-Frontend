import {
  Briefcase,
  Building2,
  Clock,
  Coins,
  FileText,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import type { ArticleQuickFact } from '@/features/blog/types';

export interface ArticleQuickFactsProps {
  facts?: readonly ArticleQuickFact[];
  heading?: string;
}

function QuickFactIcon({
  icon,
}: {
  icon?: ArticleQuickFact['icon'];
}) {
  const iconClass = 'h-4.5 w-4.5 text-[#063D30] dark:text-[#6EE7A8]';
  switch (icon) {
    case 'map-pin':
      return <MapPin className={iconClass} aria-hidden="true" />;
    case 'clock':
      return <Clock className={iconClass} aria-hidden="true" />;
    case 'coins':
      return <Coins className={iconClass} aria-hidden="true" />;
    case 'file':
      return <FileText className={iconClass} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={iconClass} aria-hidden="true" />;
    case 'building':
      return <Building2 className={iconClass} aria-hidden="true" />;
    case 'briefcase':
    default:
      return <Briefcase className={iconClass} aria-hidden="true" />;
  }
}

export function ArticleQuickFacts({
  facts,
  heading = 'Quick Facts',
}: ArticleQuickFactsProps) {
  const validFacts =
    facts?.filter((item) => item.label?.trim() && item.value?.trim()) ?? [];

  if (validFacts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h3 className="font-serif text-xl font-bold tracking-tight text-[#171717] dark:text-[#F5F5F2] sm:text-2xl">
        {heading}
      </h3>

      <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {validFacts.map((fact) => (
          <div
            key={fact.label}
            className="relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#C9A45C]/35 bg-[linear-gradient(148deg,rgba(255,254,250,0.88)_0%,rgba(249,245,233,0.76)_56%,rgba(232,243,236,0.68)_100%)] px-4 py-4 ring-1 ring-inset ring-white/85 shadow-[0_10px_24px_-12px_rgba(12,38,24,0.1),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl backdrop-saturate-150 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#146736]/35 hover:shadow-[0_14px_28px_-12px_rgba(12,38,24,0.14)] dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(148deg,rgba(16,32,24,0.84)_0%,rgba(11,22,17,0.76)_60%,rgba(7,26,18,0.84)_100%)] dark:ring-white/10 dark:hover:border-[#2EB04B]/40"
          >
            <div>
              <QuickFactIcon icon={fact.icon} />
              <dt className="mt-2.5 text-[13.5px] font-bold leading-snug text-[#171717] dark:text-[#F5F5F2]">
                {fact.label}
              </dt>
            </div>
            <dd className="mt-1 text-[13px] leading-relaxed text-[#525954] dark:text-white/75">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
