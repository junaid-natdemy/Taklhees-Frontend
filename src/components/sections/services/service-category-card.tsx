'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  Car,
  FileHeart,
  FolderOpen,
  Globe,
  GraduationCap,
  HeartPulse,
  Home,
  IdCard,
  Landmark,
  Layers,
  Megaphone,
  Percent,
  Receipt,
  Scale,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import type { ServiceCategoryItem } from '@/lib/api/services';
import { cn } from '@/lib/utils';

const ICON_REGISTRY: Record<
  string,
  React.ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>
> = {
  'building-2': Building2,
  landmark: Landmark,
  'id-card': IdCard,
  'briefcase-business': BriefcaseBusiness,
  briefcase: Briefcase,
  percent: Percent,
  'graduation-cap': GraduationCap,
  scale: Scale,
  'file-heart': FileHeart,
  car: Car,
  'shield-check': ShieldCheck,
  receipt: Receipt,
  'heart-pulse': HeartPulse,
  home: Home,
  stethoscope: Stethoscope,
  globe: Globe,
  megaphone: Megaphone,
};

interface ServiceCategoryCardProps {
  category: ServiceCategoryItem;
  index: number;
}

export function ServiceCategoryCard({
  category,
  index,
}: ServiceCategoryCardProps) {
  const headerGradientId = React.useId();
  const goldStrokeGradientId = React.useId();

  const CategoryIcon = ICON_REGISTRY[category.icon_name] ?? Building2;
  const formattedNumber = String(category.sequence_number).padStart(2, '0');
  const count = category.published_services_count;
  const countText =
    count > 0
      ? `${count} ${count === 1 ? 'Service' : 'Services'}`
      : 'Directory Active';
  const tabLabel = category.short_tab_label || `Category ${formattedNumber}`;

  const isWarmGoldShift = index % 4 === 1 || index % 4 === 3;

  return (
    <div className="category-folder-card group relative h-full">
      <Link
        href={`/ae/services/${category.slug}`}
        aria-label={`${formattedNumber} ${category.name} — ${countText}. Explore services`}
        className={cn(
          'relative flex h-full flex-col rounded-[24px] text-left',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]',
          'dark:focus-visible:ring-[#2EB04B] dark:focus-visible:ring-offset-[#080909]'
        )}
      >
        {/* ---------------------------------------------------------------- */}
        {/* Protruding Translucent Forest-Emerald Folder Tab (Top-Left Only) */}
        {/* ---------------------------------------------------------------- */}
        <div className="relative z-20 flex items-end self-start max-w-[88%]">
          <div className="relative inline-flex h-[34px] max-w-full items-center gap-1.5 pl-3.5 pr-11 text-white">
            <svg
              aria-hidden="true"
              viewBox="0 0 280 35"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full md:drop-shadow-[0_6px_14px_rgba(12,62,33,0.16)]"
            >
              <defs>
                <linearGradient id={headerGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#16743E" stopOpacity="0.90" />
                  <stop offset="56%" stopColor="#115B30" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#09381C" stopOpacity="0.72" />
                </linearGradient>
                <linearGradient id={goldStrokeGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
                  <stop
                    offset="58%"
                    stopColor={isWarmGoldShift ? 'rgba(222,188,112,0.88)' : 'rgba(201,164,92,0.78)'}
                  />
                  <stop offset="100%" stopColor="rgba(201,164,92,0.22)" />
                </linearGradient>
              </defs>
              {/* Protruding sculpted curved folder tab */}
              <path
                d="M0 15 C0 6.7 6.7 0 15 0 H208 C231 0 247 35 280 35 H0 Z"
                fill={`url(#${headerGradientId})`}
              />
              {/* Inner upper liquid sheen inside green folder tab */}
              <path
                d="M1 15 C1 7.3 7.3 1 15 1 H206 C225 1 239 14 252 19 L1 19 Z"
                fill="rgba(255,255,255,0.09)"
              />
              {/* Fine champagne-gold curve edge highlight */}
              <path
                d="M0.75 15 C0.75 7.2 7.2 0.75 15 0.75 H208 C230.5 0.75 246.5 34.25 279 34.25"
                fill="none"
                stroke={`url(#${goldStrokeGradientId})`}
                strokeWidth="1.15"
              />
            </svg>

            <FolderOpen
              aria-hidden="true"
              className="relative z-10 h-3.5 w-3.5 shrink-0 text-[#EDD089] drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]"
            />
            <span className="relative z-10 text-[11px] font-bold tracking-[0.05em] text-[#F5DC9B]">
              {formattedNumber}
            </span>
            <span
              aria-hidden="true"
              className="relative z-10 h-3 w-px bg-white/25"
            />
            <span className="relative z-10 truncate text-[11.5px] font-semibold tracking-tight text-white/95 drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)]">
              {tabLabel}
            </span>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Translucent Liquid-Glass Body (Starts Flush Below Tab Overhang)  */}
        {/* ---------------------------------------------------------------- */}
        <div className="category-liquid-glass relative -mt-px flex flex-1 flex-col justify-between overflow-hidden rounded-b-[24px] rounded-tr-[22px] p-5">
          {/* Top Water-Glass Meniscus Hairline & Upper Specular Reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20 bg-gradient-to-b from-white/50 via-white/15 to-transparent dark:from-white/10 dark:via-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/95 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100 dark:via-white/35"
          />

          {/* Subtle Hover Specular Caustic Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 z-10 h-36 w-36 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(circle, rgba(201,164,92,0.22) 0%, rgba(20,103,54,0.10) 45%, transparent 72%)',
            }}
          />

          <div className="relative z-20">
            <div className="flex items-start gap-3.5">
              {/* Liquid-Glass Icon Container */}
              <div
                className={cn(
                  'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-105',
                  'border border-white/80 bg-gradient-to-br from-white/75 via-[#EFF8F2]/60 to-[#D7ECE0]/50 text-[#146736] md:backdrop-blur-sm',
                  'shadow-[0_6px_14px_rgba(20,103,54,0.08),inset_0_1px_0_rgba(255,255,255,0.95)]',
                  'group-hover:border-[#C9A45C]/50 group-hover:shadow-[0_8px_18px_rgba(20,103,54,0.14)]',
                  'dark:border-white/15 dark:from-[#183827]/75 dark:via-[#112A1C]/65 dark:to-[#0C1D13]/70 dark:text-[#34C759]',
                  'dark:shadow-[0_8px_16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)]',
                  'dark:group-hover:border-[#2EB04B]/45'
                )}
              >
                <CategoryIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-[15.5px] font-bold leading-[1.34] tracking-[-0.01em] text-[#17211B] transition-colors duration-200 group-hover:text-[#146736] dark:text-[#F4F1EA] dark:group-hover:text-[#6EE7A8]">
                  {category.name}
                </h3>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 text-[12.5px] leading-[1.58] text-[#45534B] dark:text-[#AEC0B5]">
              {category.description}
            </p>
          </div>

          {/* Fine Metallic Champagne-Emerald Separator + Bottom Action Bar */}
          <div className="relative z-20 mt-5">
            <div
              aria-hidden="true"
              className="mb-3.5 h-px w-full bg-gradient-to-r from-[#C9A45C]/40 via-[#146736]/20 to-transparent dark:from-[#C9A45C]/35 dark:via-[#2EB04B]/20"
            />
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2E3E35] dark:text-[#C4D1C9]">
                <Layers
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#146736] dark:text-[#2EB04B]"
                />
                <span>{countText}</span>
              </span>

              <span className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-[#146736] dark:text-[#7CE8AF]">
                <span className="tracking-tight opacity-90 transition-opacity duration-200 group-hover:opacity-100">
                  Explore Services
                </span>
                <span
                  className={cn(
                    'inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition-all duration-300',
                    'bg-gradient-to-br from-[#197C42] to-[#0E4F29]',
                    'border border-white/25 shadow-[0_6px_14px_rgba(20,103,54,0.28),inset_0_1px_0_rgba(255,255,255,0.4)]',
                    'group-hover:from-[#156E3A] group-hover:to-[#0A3E1F] group-hover:shadow-[0_8px_18px_rgba(20,103,54,0.40),0_0_0_2px_rgba(201,164,92,0.25)]',
                    'dark:from-[#1F9550] dark:to-[#136235] dark:group-hover:from-[#26AD5F] dark:group-hover:to-[#177842]'
                  )}
                >
                  <ArrowRight
                    aria-hidden="true"
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
