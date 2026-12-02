export type GalleryCategoryId =
  | 'all'
  | 'team'
  | 'events'
  | 'achievements'
  | 'clients';

export interface GalleryPhotoItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  category: Exclude<GalleryCategoryId, 'all'>;
  objectPosition?: string;
}

export interface GalleryCategoryMeta {
  id: GalleryCategoryId;
  title: string;
  description: string;
}

export interface GalleryPaginationResult {
  pageItems: readonly GalleryPhotoItem[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  startIndex: number;
  endIndex: number;
}

export const GALLERY_PAGE_SIZE = 10;

export const GALLERY_CATEGORIES: readonly GalleryCategoryMeta[] = [
  {
    id: 'all',
    title: 'All Moments',
    description:
      'A curated collection of key moments, events and milestones from Takhlees.',
  },
  {
    id: 'team',
    title: 'Our Team',
    description:
      'Leadership portraits, advisory specialists and team collaboration across the UAE.',
  },
  {
    id: 'events',
    title: 'Programmes & Events',
    description:
      'Academy training sessions, certification workshops and corporate briefings.',
  },
  {
    id: 'achievements',
    title: 'Achievements',
    description:
      'UAE branch expansion, architectural service centers and corporate milestones.',
  },
  {
    id: 'clients',
    title: 'Happy Clients',
    description:
      'Executive consultations, documentation signings and valued enterprise partnerships.',
  },
] as const;

/**
 * Genuine Takhlees Business photographs sourced exclusively from verified
 * project assets in public/images/, without duplicates or invented metadata.
 */
export const TAKHLEES_GALLERY_ITEMS: readonly GalleryPhotoItem[] = [
  {
    id: 'gallery-uae-consultation',
    src: '/images/consultation/uae-consultation.webp',
    alt: 'Takhlees corporate advisors consulting with business founders in the Abu Dhabi office',
    title: 'Executive Client Consultation',
    category: 'clients',
    objectPosition: '50% 35%',
  },
  {
    id: 'gallery-milestone-2015',
    src: '/images/about/journey-2015-growth.webp',
    alt: 'Takhlees Business leadership and corporate team milestone across the UAE',
    title: 'UAE Expansion & Team Growth',
    category: 'achievements',
    objectPosition: '50% 40%',
  },
  {
    id: 'gallery-al-ain-branch',
    src: '/images/branches/featured-al-ain.webp',
    alt: 'Takhlees Al Ain Branch architectural pavilion and client reception interior',
    title: 'Al Ain Service Center',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-academy-training',
    src: '/images/classroom-training.webp',
    alt: 'Takhlees Career Academy classroom training and UAE PRO certification workshop',
    title: 'Career Academy & Training',
    category: 'events',
    objectPosition: '50% 35%',
  },
  {
    id: 'gallery-partner-briefing',
    src: '/images/driftwall/meeting-partners.webp',
    alt: 'Government relations and corporate partner briefing session at Takhlees',
    title: 'Government & Partner Briefing',
    category: 'clients',
    objectPosition: '50% 40%',
  },
  {
    id: 'gallery-mbz-branch',
    src: '/images/branches/featured-mbz-12.webp',
    alt: 'Takhlees MBZ 12 Abu Dhabi corporate typing and PRO center exterior',
    title: 'MBZ 12 Abu Dhabi Center',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-milestone-2020',
    src: '/images/about/journey-2020-reach.webp',
    alt: 'Corporate conference and enterprise documentation showcase in the UAE',
    title: 'Corporate Milestones Across Emirates',
    category: 'events',
    objectPosition: '50% 45%',
  },
  {
    id: 'gallery-leadership-ramshad',
    src: '/images/leadership/ramshad-ashraf.webp',
    alt: 'Ramshad Ashraf, Takhlees Business leadership portrait',
    title: 'Leadership Portrait — Ramshad Ashraf',
    category: 'team',
    objectPosition: '50% 18%',
  },
  {
    id: 'gallery-al-zahiyah-branch',
    src: '/images/branches/featured-al-zahiyah.webp',
    alt: 'Takhlees Al Zahiyah executive branch lounge and documentation desk',
    title: 'Al Zahiyah Executive Center',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-leadership-sadique',
    src: '/images/leadership/sadique-manalaya.webp',
    alt: 'Sadique Manalaya, Takhlees Business executive leadership portrait',
    title: 'Leadership Portrait — Sadique Manalaya',
    category: 'team',
    objectPosition: '50% 18%',
  },
  {
    id: 'gallery-khalidiya-branch',
    src: '/images/branches/featured-khalidiya.webp',
    alt: 'Takhlees Khalidiya Abu Dhabi branch reception and client service hall',
    title: 'Khalidiya Branch Center',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-madina-zayed-branch',
    src: '/images/branches/featured-madina-zayed.webp',
    alt: 'Takhlees Madina Zayed service center facade and entrance',
    title: 'Madina Zayed Center',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-team-consultation',
    src: '/images/driftwall/team-consultation.webp',
    alt: 'Takhlees advisory team collaborating during a client case review',
    title: 'Advisory Team Collaboration',
    category: 'team',
    objectPosition: '50% 35%',
  },
  {
    id: 'gallery-business-handshake',
    src: '/images/driftwall/business-handshake.webp',
    alt: 'Corporate client partnership handshake at Takhlees Business',
    title: 'Client Partnership & Trust',
    category: 'clients',
    objectPosition: '50% 35%',
  },
  {
    id: 'gallery-document-signing',
    src: '/images/driftwall/document-signing.webp',
    alt: 'Corporate licensing and attestation document signing session',
    title: 'Corporate Documentation Signing',
    category: 'clients',
    objectPosition: '50% 45%',
  },
  {
    id: 'gallery-pro-service',
    src: '/images/services/pro-service.webp',
    alt: 'Government PRO and corporate document processing service session',
    title: 'PRO & Government Desk',
    category: 'events',
    objectPosition: '50% 40%',
  },
  {
    id: 'gallery-journey-2010',
    src: '/images/about/journey-2010-beginning.webp',
    alt: 'Early foundation milestone of Takhlees Business in Abu Dhabi',
    title: 'Early UAE Foundation',
    category: 'achievements',
    objectPosition: '50% 45%',
  },
  {
    id: 'gallery-journey-today',
    src: '/images/about/journey-today-partner.webp',
    alt: 'Takhlees Business enterprise client consultation in modern UAE office',
    title: 'Enterprise Advisory Partner',
    category: 'clients',
    objectPosition: '50% 35%',
  },
  {
    id: 'gallery-corporate-towers',
    src: '/images/driftwall/corporate-towers.webp',
    alt: 'UAE commercial towers serving Takhlees corporate clients',
    title: 'UAE Commercial Skyline',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-staff-impact',
    src: '/images/impact/staff.webp',
    alt: 'Takhlees Business service specialists and operational team',
    title: 'Takhlees Service Specialists',
    category: 'team',
    objectPosition: '50% 30%',
  },
  {
    id: 'gallery-impact-branches',
    src: '/images/impact/branches.webp',
    alt: 'Takhlees UAE branch network service counter and client reception',
    title: 'UAE Branch Network',
    category: 'achievements',
    objectPosition: '50% 45%',
  },
  {
    id: 'gallery-impact-collaborations',
    src: '/images/impact/collaborations.webp',
    alt: 'Corporate and institutional collaboration across the Emirates',
    title: 'Institutional Collaborations',
    category: 'events',
    objectPosition: '50% 40%',
  },
  {
    id: 'gallery-impact-customers',
    src: '/images/impact/customers.webp',
    alt: 'Takhlees Business client advisory desk serving corporate founders',
    title: 'Dedicated Client Support',
    category: 'clients',
    objectPosition: '50% 35%',
  },
  {
    id: 'gallery-impact-visas',
    src: '/images/impact/visas.webp',
    alt: 'UAE visa processing and corporate immigration documentation desk',
    title: 'Visa & Immigration Desk',
    category: 'events',
    objectPosition: '50% 45%',
  },
  {
    id: 'gallery-service-doh',
    src: '/images/services/doh-licensing.webp',
    alt: 'Healthcare licensing and regulatory compliance consultation in Abu Dhabi',
    title: 'Regulatory Licensing Support',
    category: 'events',
    objectPosition: '50% 40%',
  },
  {
    id: 'gallery-service-family-visa',
    src: '/images/services/family-visa.webp',
    alt: 'Family residency and UAE documentation assistance at Takhlees',
    title: 'Residency & Family Services',
    category: 'clients',
    objectPosition: '50% 35%',
  },
  {
    id: 'gallery-service-vat',
    src: '/images/services/vat-filing.webp',
    alt: 'Corporate tax and VAT compliance advisory session in the UAE',
    title: 'Corporate Tax Advisory',
    category: 'clients',
    objectPosition: '50% 40%',
  },
  {
    id: 'gallery-skyline-sunset',
    src: '/images/driftwall/skyline-sunset.webp',
    alt: 'Golden-hour UAE business district skyline view',
    title: 'Emirates Business Horizon',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-highway-night',
    src: '/images/driftwall/dubai-highway-night.webp',
    alt: 'Illuminated UAE commercial corridor at night',
    title: 'UAE Commercial Corridor',
    category: 'achievements',
    objectPosition: '50% 50%',
  },
  {
    id: 'gallery-construction-crane',
    src: '/images/driftwall/construction-crane.webp',
    alt: 'UAE infrastructure and enterprise development skyline',
    title: 'Emirates Growth & Development',
    category: 'achievements',
    objectPosition: '50% 45%',
  },
] as const;

export const TAKHLEES_GALLERY_HERO_ITEMS = TAKHLEES_GALLERY_ITEMS;

export function getGalleryCategoryMeta(
  category: GalleryCategoryId
): GalleryCategoryMeta {
  return (
    GALLERY_CATEGORIES.find((item) => item.id === category) ??
    GALLERY_CATEGORIES[0]
  );
}

export function getPhotosByCategory(
  category: GalleryCategoryId
): readonly GalleryPhotoItem[] {
  if (category === 'all') {
    return TAKHLEES_GALLERY_ITEMS;
  }
  return TAKHLEES_GALLERY_ITEMS.filter((item) => item.category === category);
}

/**
 * Paginates photographs into pages of 15 items without loading
 * the entire collection into the DOM simultaneously.
 */
export function paginateGallery(
  photos: readonly GalleryPhotoItem[],
  page: number,
  pageSize = GALLERY_PAGE_SIZE
): GalleryPaginationResult {
  const totalItems = photos.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.max(1, Math.min(totalPages, page));
  const start = (currentPage - 1) * pageSize;
  const pageItems = photos.slice(start, start + pageSize);

  return {
    pageItems,
    totalItems,
    totalPages,
    currentPage,
    startIndex: totalItems === 0 ? 0 : start + 1,
    endIndex: start + pageItems.length,
  };
}
