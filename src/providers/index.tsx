'use client';

import * as React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  XCircle,
} from 'lucide-react';
import { ThemeProvider } from './theme-provider';
import { QueryProvider } from './query-provider';
import { Toaster } from 'sonner';
import { LazyMotion, domAnimation } from 'motion/react';
import { ImageWarmupProvider } from '@/components/providers/image-warmup-provider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <QueryProvider>
        <LazyMotion features={domAnimation}>
          <ImageWarmupProvider />
          {children}
          <Toaster
            position="top-right"
            gap={8}
            offset={18}
            duration={3500}
            icons={{
              success: (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#146736] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] dark:bg-[#2EB04B] dark:text-[#041A0E]">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.3} />
                </span>
              ),
              error: (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C2242B] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]">
                  <XCircle className="h-3.5 w-3.5" strokeWidth={2.3} />
                </span>
              ),
              warning: (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#C9A45C] text-[#1A1408] shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)]">
                  <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2.3} />
                </span>
              ),
              info: (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#146736]/15 text-[#146736] dark:bg-[#2EB04B]/20 dark:text-[#2EB04B]">
                  <Info className="h-3.5 w-3.5" strokeWidth={2.3} />
                </span>
              ),
              loading: (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#146736]/15 text-[#146736] dark:bg-[#2EB04B]/20 dark:text-[#2EB04B]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2.3} />
                </span>
              ),
            }}
          />
        </LazyMotion>
      </QueryProvider>
    </ThemeProvider>
  );
}
