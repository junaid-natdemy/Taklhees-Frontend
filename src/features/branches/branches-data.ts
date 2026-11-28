export type BranchServiceIconKey = 'building' | 'file-text' | 'layers' | 'landmark';

export interface BranchServiceItem {
  id: string;
  title: string;
  href: string;
  icon: BranchServiceIconKey;
}

export interface BranchItem {
  id: string;
  sequenceNumber: number;
  slug: string;
  name: string;
  locationLabel: string;
  href: string;
  image?: string;
  heroImage?: string;
  heroImagePosition?: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  workingHours?: string;
  googleMapsUrl?: string;
  services?: readonly BranchServiceItem[];
  isFeatured: boolean;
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

const mapsSearchUrl = (branchName: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `Takhlees ${branchName} UAE`
  )}`;

/**
 * Single Canonical Source of Truth for all 17 verified Takhlees branches.
 * Preserves the exact verified branch list and original ordering (1–17).
 * Unverified street addresses, emirate assignments, hours, and phone/email
 * fields are intentionally omitted rather than invented.
 */
export const BRANCHES: readonly BranchItem[] = [
  {
    id: 'mbz-12',
    sequenceNumber: 1,
    slug: 'mbz-12',
    name: 'MBZ 12',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/mbz-12',
    image: '/images/branches/featured-mbz-12.webp',
    googleMapsUrl: mapsSearchUrl('MBZ 12'),
    isFeatured: true,
  },
  {
    id: 'madina-zayed',
    sequenceNumber: 2,
    slug: 'madina-zayed',
    name: 'Madina Zayed',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/madina-zayed',
    image: '/images/branches/featured-madina-zayed.webp',
    googleMapsUrl: mapsSearchUrl('Madina Zayed'),
    isFeatured: true,
  },
  {
    id: 'al-ain',
    sequenceNumber: 3,
    slug: 'al-ain',
    name: 'Al Ain',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/al-ain',
    image: '/images/branches/featured-al-ain.webp',
    googleMapsUrl: mapsSearchUrl('Al Ain'),
    isFeatured: true,
  },
  {
    id: 'mussafah',
    sequenceNumber: 4,
    slug: 'mussafah',
    name: 'Mussafah',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/mussafah',
    googleMapsUrl: mapsSearchUrl('Mussafah'),
    isFeatured: false,
  },
  {
    id: 'al-shahama',
    sequenceNumber: 5,
    slug: 'al-shahama',
    name: 'Al Shahama',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/al-shahama',
    googleMapsUrl: mapsSearchUrl('Al Shahama'),
    isFeatured: false,
  },
  {
    id: 'al-sila',
    sequenceNumber: 6,
    slug: 'al-sila',
    name: 'Al Sila',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/al-sila',
    googleMapsUrl: mapsSearchUrl('Al Sila'),
    isFeatured: false,
  },
  {
    id: 'bada-zayed',
    sequenceNumber: 7,
    slug: 'bada-zayed',
    name: 'Bada Zayed',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/bada-zayed',
    googleMapsUrl: mapsSearchUrl('Bada Zayed'),
    isFeatured: false,
  },
  {
    id: 'al-falah',
    sequenceNumber: 8,
    slug: 'al-falah',
    name: 'Al Falah',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/al-falah',
    googleMapsUrl: mapsSearchUrl('Al Falah'),
    isFeatured: false,
  },
  {
    id: 'baniyas',
    sequenceNumber: 9,
    slug: 'baniyas',
    name: 'Baniyas',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/baniyas',
    googleMapsUrl: mapsSearchUrl('Baniyas'),
    isFeatured: false,
  },
  {
    id: 'khalis',
    sequenceNumber: 10,
    slug: 'khalis',
    name: 'Khalis',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/khalis',
    googleMapsUrl: mapsSearchUrl('Khalis'),
    isFeatured: false,
  },
  {
    id: 'shabiya',
    sequenceNumber: 11,
    slug: 'shabiya',
    name: 'Shabiya',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/shabiya',
    googleMapsUrl: mapsSearchUrl('Shabiya'),
    isFeatured: false,
  },
  {
    id: 'y-tower',
    sequenceNumber: 12,
    slug: 'y-tower',
    name: 'Y Tower',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/y-tower',
    googleMapsUrl: mapsSearchUrl('Y Tower'),
    isFeatured: false,
  },
  {
    id: 'al-meeda',
    sequenceNumber: 13,
    slug: 'al-meeda',
    name: 'Al Meeda',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/al-meeda',
    googleMapsUrl: mapsSearchUrl('Al Meeda'),
    isFeatured: false,
  },
  {
    id: 'al-wahdah',
    sequenceNumber: 14,
    slug: 'al-wahdah',
    name: 'Al Wahdah',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/al-wahdah',
    googleMapsUrl: mapsSearchUrl('Al Wahdah'),
    isFeatured: false,
  },
  {
    id: 'zayani',
    sequenceNumber: 15,
    slug: 'zayani',
    name: 'Zayani',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/zayani',
    googleMapsUrl: mapsSearchUrl('Zayani'),
    isFeatured: false,
  },
  {
    id: 'al-zahiyah',
    sequenceNumber: 16,
    slug: 'al-zahiyah',
    name: 'Al Zahiyah',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/al-zahiyah',
    image: '/images/branches/featured-al-zahiyah.webp',
    googleMapsUrl: mapsSearchUrl('Al Zahiyah'),
    isFeatured: true,
  },
  {
    id: 'khalidiya',
    sequenceNumber: 17,
    slug: 'khalidiya',
    name: 'Khalidiya',
    locationLabel: 'Takhlees Branch',
    href: '/ae/branches/khalidiya',
    image: '/images/branches/featured-khalidiya.webp',
    googleMapsUrl: mapsSearchUrl('Khalidiya'),
    isFeatured: true,
  },
] as const;

export function formatBranchSequence(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function getBranchBySlug(slug: string): BranchItem | undefined {
  return BRANCHES.find((branch) => branch.slug === slug);
}

export function getBranchHeroDescription(branch: BranchItem): string {
  if (branch.description) return branch.description;
  return `Visit Takhlees ${branch.name} Branch for business setup, corporate PRO services, and government document clearing in the UAE.`;
}

export function getBranchServices(branch: BranchItem): readonly BranchServiceItem[] {
  return branch.services?.length ? branch.services : DEFAULT_BRANCH_SERVICES;
}
