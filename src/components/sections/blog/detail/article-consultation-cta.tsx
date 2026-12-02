import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calendar } from 'lucide-react';

export interface ArticleConsultationCTAProps {
  eyebrow?: string;
  heading?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function ArticleConsultationCTA({
  eyebrow = 'NEED PROFESSIONAL ASSISTANCE?',
  heading = 'Need Help Setting Up Your Business in the UAE?',
  description = 'Get expert guidance from Takhlees for trade licensing, business setup, and compliance in Abu Dhabi, Dubai, and across the UAE.',
  ctaLabel = 'Request a Free Proposal',
  ctaHref = '/ae/contact',
}: ArticleConsultationCTAProps) {
  return (
    <section
      aria-labelledby="article-consultation-cta-heading"
      className="relative overflow-hidden rounded-2xl border border-[#C9A45C]/35 bg-[linear-gradient(135deg,#063D30_0%,#084B3B_55%,#052E24_100%)] px-5 py-5 text-white ring-1 ring-inset ring-white/20 shadow-[0_18px_38px_-16px_rgba(6,61,48,0.5),inset_0_1px_1px_rgba(255,255,255,0.22)] backdrop-blur-sm md:backdrop-blur-xl dark:border-[#C9A45C]/25 dark:bg-[linear-gradient(135deg,#082E24_0%,#0B3B2E_55%,#051F18_100%)] dark:ring-white/12 sm:px-7 sm:py-6"
    >
      {/* Optical Top Specular Sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-[radial-gradient(110%_70%_at_50%_0%,rgba(255,255,255,0.16)_0%,transparent_75%)]"
      />
      {/* Subtle Architectural Image on Right Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] opacity-28 md:block"
      >
        <Image
          src="/images/corporate-towers.jpg"
          alt=""
          fill
          loading="eager"
          decoding="async"
          sizes="420px"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#063D30] via-[#063D30]/80 to-transparent dark:from-[#082E24] dark:via-[#082E24]/80" />
      </div>

      {/* Delicate Champagne-Gold Accent Line */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1120 180"
        preserveAspectRatio="none"
        fill="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <path
          d="M 620 180 C 780 120, 940 70, 1120 10"
          stroke="#C9A45C"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center lg:gap-10">
        <div className="max-w-[650px]">
          <div className="flex items-center gap-3">
            <span className="h-[1.5px] w-6 bg-[#C9A45C]" aria-hidden="true" />
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5C158]">
              {eyebrow}
            </p>
          </div>

          <h2
            id="article-consultation-cta-heading"
            className="mt-1.5 font-serif text-xl font-bold leading-[1.2] tracking-tight text-white sm:text-[24px]"
          >
            {heading}
          </h2>

          <p className="mt-1.5 text-[13.5px] leading-snug text-white/85 sm:text-[14.5px]">
            {description}
          </p>
        </div>

        <div className="shrink-0">
          <Link
            href={ctaHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/40 bg-gradient-to-r from-[#F3D78D] via-[#E5C158] to-[#D4A942] px-5 py-2.5 text-[13.5px] font-bold text-[#171717] shadow-[0_8px_20px_-6px_rgba(0,0,0,0.35),inset_0_1.5px_2px_rgba(255,255,255,0.65)] transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5DDA0] sm:w-auto"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
