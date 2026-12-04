'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, RefreshCw } from 'lucide-react';
import { LiquidButton } from '@/components/ui/liquid-glass-button';

interface MaintenanceViewProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function MaintenanceView({
  title = 'We Are Currently Under Maintenance',
  description = 'Our servers are temporarily unavailable while we perform maintenance or updates. Please try again in a moment or contact our team directly for immediate assistance.',
  onRetry,
}: MaintenanceViewProps) {
  const router = useRouter();

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    router.refresh();
  };

  return (
    <section
      aria-label="Service temporarily unavailable"
      className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-[#F7F6F1] py-20 dark:bg-[#06100C] sm:py-28"
    >
      <div className="mx-auto w-full max-w-2xl px-4 sm:px-6">
        <div className="rounded-[28px] border border-[#C9A45C]/40 bg-white/80 p-8 text-center shadow-[0_24px_60px_-28px_rgba(11,59,40,0.18)] backdrop-blur-md dark:border-[#C9A45C]/30 dark:bg-[#0B1D15]/80 sm:p-12">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#C9A45C]/40 bg-[#146736]/10 text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#6EE7A8]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#146736] dark:text-[#C9A45C]">
            SERVICE TEMPORARILY UNAVAILABLE
          </p>

          <h1 className="mt-2 font-serif text-[26px] font-semibold leading-tight text-[#0B3B28] dark:text-[#F4F0E8] sm:text-[34px]">
            {title}
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-[14.5px] leading-relaxed text-[#434A45] dark:text-[#C9D1CA]">
            {description}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <LiquidButton
              type="button"
              variant="emerald"
              onClick={handleRetry}
              className="h-10 gap-2 rounded-full px-5 text-[13px] font-semibold"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try Again</span>
            </LiquidButton>

            <LiquidButton
              asChild
              variant="glass"
              className="h-10 gap-2 rounded-full border-[#C9A45C]/45 bg-white/60 px-5 text-[13px] font-semibold text-[#0B3B28] dark:border-[#C9A45C]/35 dark:bg-[#0B1D15]/60 dark:text-[#F4F0E8]"
            >
              <Link href="/ae/contact">
                <span>Contact Our Team</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </LiquidButton>
          </div>
        </div>
      </div>
    </section>
  );
}
