'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  Building2,
  FileText,
  Home,
  Image as ImageIcon,
  Info,
  Layers,
  Mail,
  Newspaper,
  ShieldCheck,
} from 'lucide-react';
import { useOptionalAdminSession } from '@/components/admin/admin-shell';
import { AdminCardsGridSkeleton } from '@/components/admin/ui/admin-skeletons';
import { buildAdminHref } from '@/config/admin-nav';
import { fetchAdminPageCards } from '@/lib/api/pages';
import { getApiErrorMessage } from '@/lib/axios';
import { cn } from '@/lib/utils';

const PAGE_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home,
  about: Info,
  services: Layers,
  branches: Building2,
  gallery: ImageIcon,
  career: Briefcase,
  blog: Newspaper,
  contact: Mail,
};

function formatUpdated(iso: string | null): string {
  if (!iso) return 'Seeded default';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Seeded default';
  return date.toLocaleDateString('en-AE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

interface ContentPagesGridProps {
  isSubdomain?: boolean;
}

export function ContentPagesGrid({
  isSubdomain: isSubdomainProp,
}: ContentPagesGridProps) {
  const session = useOptionalAdminSession();
  const isSubdomain = isSubdomainProp ?? session?.isSubdomain ?? false;
  const {
    data: pages = [],
    isLoading: loading,
    isError,
    error: queryError,
  } = useQuery({
    queryKey: ['admin-content-pages'],
    queryFn: fetchAdminPageCards,
  });

  const error = isError
    ? getApiErrorMessage(queryError, 'Unable to load page cards.')
    : null;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-[24px] border border-[#146736]/12 bg-white/80 p-6 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#0D1612]/80">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#146736]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#146736] dark:bg-[#2EB04B]/15 dark:text-[#2EB04B]">
              <FileText className="h-3.5 w-3.5" />
              Editorial Content CMS
            </div>
            <h1 className="mt-2.5 font-serif text-2xl font-bold tracking-tight text-[#1A241E] dark:text-[#F5F1E8] sm:text-3xl">
              8 Public Pages &amp; Section Copy
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#56635B] dark:text-[#98A69D]">
              Select any page below to edit its sections with strict character
              limits and foreground photo framing. Background design textures stay
              protected automatically.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-[#146736]/15 bg-[#F6F9F7] px-4 py-2.5 text-xs font-semibold text-[#146736] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#2EB04B]">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Fixed-Length Responsive Guard Active
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-[#C2242B]/25 bg-[#C2242B]/5 p-5 text-sm text-[#C2242B] dark:text-[#F26B71]">
          {error}
        </div>
      ) : null}

      {/* 8 Page Cards Grid */}
      {loading ? (
        <AdminCardsGridSkeleton count={8} columns={4} variant="page" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pages.map((page) => {
            const Icon = PAGE_ICON_MAP[page.slug] ?? FileText;
            const href = buildAdminHref(`/content/${page.slug}`, isSubdomain);

            return (
              <Link
                key={page.slug}
                href={href}
                className={cn(
                  'group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[#146736]/12 bg-white/85 p-5 shadow-xs transition-all duration-300',
                  'hover:-translate-y-0.5 hover:border-[#146736]/35 hover:shadow-[0_18px_36px_-18px_rgba(20,103,54,0.35)]',
                  'dark:border-white/10 dark:bg-[#0E1713]/85 dark:hover:border-[#2EB04B]/40'
                )}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#146736]/12 to-[#146736]/5 text-[#146736] ring-1 ring-[#146736]/15 transition-transform duration-300 group-hover:scale-105 dark:from-[#2EB04B]/20 dark:to-[#2EB04B]/5 dark:text-[#2EB04B] dark:ring-[#2EB04B]/25">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-black/10 bg-[#F7F6F1] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#46534B] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#B9C5BD]">
                      {page.route}
                    </span>
                  </div>

                  <h2 className="mt-4 font-serif text-lg font-bold text-[#1A241E] transition-colors group-hover:text-[#146736] dark:text-[#F5F1E8] dark:group-hover:text-[#2EB04B]">
                    {page.title}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5D6B62] dark:text-[#96A49B]">
                    {page.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-black/5 pt-3.5 dark:border-white/10">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#5D6B62] dark:text-[#96A49B]">
                    <span>
                      {page.section_count}{' '}
                      {page.section_count === 1 ? 'Section' : 'Sections'}
                      {page.editable_image_count > 0
                        ? ` · ${page.editable_image_count} ${
                            page.editable_image_count === 1 ? 'Photo' : 'Photos'
                          }`
                        : ''}
                    </span>
                    <span>{formatUpdated(page.updated_at)}</span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#146736] dark:text-[#2EB04B]">
                    <span>Edit Sections</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
