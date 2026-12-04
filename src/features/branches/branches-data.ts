import type { LandPalette } from '@/components/ui/polaroid-line-carousel';

export type BranchServiceIconKey = 'building' | 'file-text' | 'layers' | 'landmark';

export interface BranchFrameSetting {
  position: string;
  scale?: number;
}

export interface BranchImageFraming {
  hero?: BranchFrameSetting;
  info?: BranchFrameSetting;
  card?: BranchFrameSetting;
}

export interface BranchServiceItem {
  id: string;
  title: string;
  href: string;
  icon: BranchServiceIconKey;
}

export interface BranchItem {
  id: number | string;
  sequence_number: number;
  slug: string;
  name: string;
  location_label: string;
  href?: string;
  image?: string;
  hero_image_path?: string;
  hero_image_position?: string;
  image_framing?: BranchImageFraming;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  working_hours?: string;
  google_maps_url?: string;
  services?: readonly BranchServiceItem[];
  is_featured: boolean;
}

export interface FeaturedBranchItem {
  id: string;
  slug: string;
  name: string;
  location_label: string;
  image: string;
  mapUrl: string;
  href: string;
  palette: LandPalette;
  seed: number;
  alt: string;
}

export const DEFAULT_BRANCH_SERVICES: readonly BranchServiceItem[] = [
  {
    id: 'business-setup',
    title: 'Business Setup',
    href: '/ae/services#business-setup',
    icon: 'building',
  },
  {
    id: 'pro-services',
    title: 'PRO Services',
    href: '/ae/services#pro-services',
    icon: 'file-text',
  },
  {
    id: 'document-clearing',
    title: 'Document Clearing',
    href: '/ae/services#visas',
    icon: 'layers',
  },
  {
    id: 'government-transactions',
    title: 'Government Transactions',
    href: '/ae/services#certifications',
    icon: 'landmark',
  },
];

export const DEFAULT_BRANCH_HERO_IMAGE =
  '/images/branches/branch-detail-sample.webp';
export const DEFAULT_BRANCH_HERO_POSITION = '64% 55%';

export function formatBranchSequence(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function getBranchHeroDescription(branch: BranchItem): string {
  if (branch.description) return branch.description;
  return `Visit Takhlees ${branch.name} Branch for business setup, corporate PRO services, and government document clearing in the UAE.`;
}

export function getBranchHref(branch: Pick<BranchItem, 'slug' | 'href'>): string {
  return branch.href || `/ae/branches/${branch.slug}`;
}

export function getBranchServices(branch: BranchItem): readonly BranchServiceItem[] {
  return branch.services?.length ? branch.services : DEFAULT_BRANCH_SERVICES;
}
