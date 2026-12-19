import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  type FaqCategoryId,
} from '@/components/sections/faq/faq-data';
import type { BlogArticle } from '@/features/blog/types';
import {
  ALL_GALLERY_CATEGORY,
  type GalleryCategoryMeta,
  type GalleryPhotoItem,
} from '@/features/gallery/data';
import type { FaqIconKey, PublicFaqResponse } from '@/lib/api/faqs';
import type { PublicDriftWallItem } from '@/lib/api/pages';
import type { PublicTrustResponse } from '@/lib/api/trust';
import type { PublicTestimonial } from '@/types/testimonial.types';

export const DEMO_DRIFTWALL_CARDS: PublicDriftWallItem[] = [
  {
    id: 1,
    column_index: 1,
    sequence_number: 1,
    image: '/images/driftwall/corporate-towers.webp',
    title: 'Mainland & Free Zone Setup',
    category: 'Business Setup',
    tone: 'emerald',
    href: '/ae/services/business-setup/company-formation-uae',
    featured: true,
  },
  {
    id: 2,
    column_index: 1,
    sequence_number: 2,
    image: '/images/driftwall/document-signing.webp',
    title: 'Corporate PRO & TAMM',
    category: 'PRO Services',
    tone: 'gold',
    href: '/ae/services/business-setup/corporate-pro-government-relations',
  },
  {
    id: 3,
    column_index: 1,
    sequence_number: 3,
    image: '/images/driftwall/construction-crane.webp',
    title: 'Trade Licence Renewal',
    category: 'Licensing',
    tone: 'crimson',
    href: '/ae/services/business-setup',
  },
  {
    id: 4,
    column_index: 2,
    sequence_number: 1,
    image: '/images/driftwall/meeting-partners.webp',
    title: '10-Year UAE Golden Visa',
    category: 'Residency',
    tone: 'gold',
    href: '/ae/services/visa-immigration/uae-golden-visa',
    featured: true,
  },
  {
    id: 5,
    column_index: 2,
    sequence_number: 2,
    image: '/images/driftwall/team-consultation.webp',
    title: 'DOH / DHA Medical Licensing',
    category: 'Healthcare',
    tone: 'emerald',
    href: '/ae/services/professional-healthcare-licensing/healthcare-professional-licensing',
  },
  {
    id: 6,
    column_index: 2,
    sequence_number: 3,
    image: '/images/driftwall/business-handshake.webp',
    title: 'Family & Dependent Visas',
    category: 'Immigration',
    tone: 'crimson',
    href: '/ae/services/visa-immigration/family-residence-visa',
  },
  {
    id: 7,
    column_index: 3,
    sequence_number: 1,
    image: '/images/driftwall/skyline-sunset.webp',
    title: 'Corporate Tax & VAT Filing',
    category: 'Tax & FTA',
    tone: 'emerald',
    href: '/ae/services/tax-accounting/corporate-tax-services',
    featured: true,
  },
  {
    id: 8,
    column_index: 3,
    sequence_number: 2,
    image: '/images/driftwall/dubai-highway-night.webp',
    title: 'Tasheel & Tawjeeh Center',
    category: 'MOHRE',
    tone: 'gold',
    href: '/ae/services/labour-tasheel/authorized-tawjeeh-services',
  },
  {
    id: 9,
    column_index: 3,
    sequence_number: 3,
    image: '/images/driftwall/classroom-training.webp',
    title: 'MOFA Attestation & Equivalency',
    category: 'Attestation',
    tone: 'crimson',
    href: '/ae/services/education-attestation/equivalency-verification-services',
  },
];

export const DEMO_TESTIMONIALS: PublicTestimonial[] = [
  {
    id: 1,
    name: 'Tariq Al Mansoori',
    role: 'Managing Director · Al Noor Contracting LLC',
    quote:
      'Takhlees handled our entire Abu Dhabi Mainland company formation, Tawtheeq, and first 12 staff visas without a single rejected application.',
    rating: 5,
    icon: 'building',
    avatar: '/images/testimonials/avatar-1.webp',
    initials: 'TM',
    country: 'UAE',
    column: 1,
    display_order: 1,
  },
  {
    id: 2,
    name: 'Dr. Fathima Rahman',
    role: 'Specialist Physician · Abu Dhabi',
    quote:
      'From DataFlow verification to DOH licensing and my 10-year Golden Visa, their Khalidiya team kept every step transparent and stress-free.',
    rating: 5,
    icon: 'award',
    avatar: '/images/testimonials/avatar-2.webp',
    initials: 'FR',
    country: 'UAE',
    column: 2,
    display_order: 1,
  },
  {
    id: 3,
    name: 'Rakesh Menon',
    role: 'Operations Head · Gulf Horizon Logistics',
    quote:
      'Having one PRO partner across Khalidiya, MBZ, and Al Ain saves our HR department hours every week on Tasheel and Daman renewals.',
    rating: 5,
    icon: 'users',
    avatar: '/images/testimonials/avatar-3.webp',
    initials: 'RM',
    country: 'UAE',
    column: 3,
    display_order: 1,
  },
  {
    id: 4,
    name: 'Sarah Al Hashimi',
    role: 'Founder · Atelier Digital Studio',
    quote:
      'Clear pricing, zero hidden typing fees, and fast Corporate Tax registration. They genuinely understand UAE regulatory timelines.',
    rating: 5,
    icon: 'briefcase',
    avatar: '/images/testimonials/avatar-4.webp',
    initials: 'SH',
    country: 'UAE',
    column: 1,
    display_order: 2,
  },
  {
    id: 5,
    name: 'Mohammed Irfan',
    role: 'Senior Engineer · Mussafah',
    quote:
      'Sponsored my parents and family residency smoothly through their MBZ 12 branch. Every attestation was checked before submission.',
    rating: 5,
    icon: 'shield',
    avatar: '/images/testimonials/avatar-5.webp',
    initials: 'MI',
    country: 'UAE',
    column: 2,
    display_order: 2,
  },
  {
    id: 6,
    name: 'Nadia Khoury',
    role: 'HR Manager · Emirates Care Clinics',
    quote:
      'Our go-to partner for nurse & doctor DOH licensing, Emirates ID typing, and monthly labour contract updates.',
    rating: 5,
    icon: 'file-check',
    avatar: '/images/testimonials/avatar-2.webp',
    initials: 'NK',
    country: 'UAE',
    column: 3,
    display_order: 2,
  },
];

const FAQ_ICON_MAP: Record<FaqCategoryId, FaqIconKey> = {
  general: 'general',
  'company-setup': 'company-setup',
  'pro-services': 'pro-services',
  visas: 'visas',
  documentation: 'documentation',
};

export function getDemoFaqsData(): PublicFaqResponse {
  return {
    categories: FAQ_CATEGORIES.map((cat, idx) => ({
      id: cat.id,
      db_id: idx + 1,
      label: cat.label,
      icon_key: FAQ_ICON_MAP[cat.id] ?? 'general',
      display_order: idx + 1,
    })),
    items: FAQ_ITEMS.map((item, idx) => ({
      id: item.id,
      category: item.category,
      question: item.question,
      answer: item.answer,
      display_order: idx + 1,
    })),
  };
}

export const DEMO_GALLERY_CATEGORIES: GalleryCategoryMeta[] = [
  ALL_GALLERY_CATEGORY,
  {
    id: 'branches',
    title: 'UAE Branches',
    description: 'Our architectural service hubs across Abu Dhabi, Al Ain, and the UAE.',
  },
  {
    id: 'corporate',
    title: 'Corporate Advisory',
    description: 'Executive consultations, partner briefings, and PRO operations.',
  },
  {
    id: 'milestones',
    title: 'Milestones',
    description: 'Over a decade of growth, community trust, and government excellence.',
  },
];

export const DEMO_GALLERY_ITEMS: GalleryPhotoItem[] = [
  {
    id: 'gal-1',
    src: '/images/consultation/uae-consultation.webp',
    alt: 'Executive business setup consultation in Abu Dhabi',
    title: 'Executive Corporate Consultation',
    category: 'corporate',
    isFeatured: true,
  },
  {
    id: 'gal-2',
    src: '/images/branches/featured-khalidiya.webp',
    alt: 'Takhlees Khalidiya service center Abu Dhabi',
    title: 'Khalidiya Flagship Center',
    category: 'branches',
    isFeatured: true,
  },
  {
    id: 'gal-3',
    src: '/images/branches/featured-al-ain.webp',
    alt: 'Takhlees Al Ain regional branch',
    title: 'Al Ain Regional Hub',
    category: 'branches',
    isFeatured: true,
  },
  {
    id: 'gal-4',
    src: '/images/about/journey-2015-growth.webp',
    alt: 'Takhlees expansion milestone across Abu Dhabi',
    title: 'Multi-Branch Expansion',
    category: 'milestones',
    isFeatured: true,
  },
  {
    id: 'gal-5',
    src: '/images/driftwall/meeting-partners.webp',
    alt: 'Strategic corporate partnership briefing',
    title: 'Enterprise Partner Briefing',
    category: 'corporate',
    isFeatured: true,
  },
  {
    id: 'gal-6',
    src: '/images/branches/featured-mbz-12.webp',
    alt: 'Takhlees MBZ City Sector 12 branch',
    title: 'MBZ City Service Desk',
    category: 'branches',
    isFeatured: true,
  },
  {
    id: 'gal-7',
    src: '/images/about/journey-2020-reach.webp',
    alt: 'UAE-wide government relations reach',
    title: 'Nationwide PRO Network',
    category: 'milestones',
    isFeatured: true,
  },
  {
    id: 'gal-8',
    src: '/images/branches/featured-al-zahiyah.webp',
    alt: 'Takhlees Al Zahiyah Tourist Club Area branch',
    title: 'Al Zahiyah (TCA) Center',
    category: 'branches',
    isFeatured: true,
  },
  {
    id: 'gal-9',
    src: '/images/classroom-training.webp',
    alt: 'Takhlees specialist training workshop',
    title: 'PRO Specialist Training',
    category: 'corporate',
    isFeatured: false,
  },
  {
    id: 'gal-10',
    src: '/images/about/journey-today-partner.webp',
    alt: 'Takhlees leadership and client advisory today',
    title: 'Trusted UAE Partner Today',
    category: 'milestones',
    isFeatured: false,
  },
];

export const DEMO_TRUST_DATA: PublicTrustResponse = {
  show_section: true,
  categories: [
    {
      id: 1,
      slug: 'government-authorizations',
      label: 'Government Authorizations',
      display_order: 1,
      documents: [
        {
          id: 1,
          category: 1,
          category_slug: 'government-authorizations',
          category_label: 'Government Authorizations',
          title: 'Authorized Corporate Typing & PRO Centre',
          badge_label: 'ADDED Licensed',
          issuer: 'Abu Dhabi Department of Economic Development',
          description:
            'Licensed commercial and government transaction typing center authorized across Abu Dhabi Mainland.',
          issue_date: '2014-03-15',
          valid_until: 'Active',
          ref_no: 'CN-1849201',
          image: '/images/partners/tamm.webp',
          display_order: 1,
          is_active: true,
          created_at: '2026-12-01T00:00:00Z',
          updated_at: '2026-12-01T00:00:00Z',
        },
        {
          id: 2,
          category: 1,
          category_slug: 'government-authorizations',
          category_label: 'Government Authorizations',
          title: 'MOHRE Tasheel & Tawjeeh Partner',
          badge_label: 'MOHRE Authorized',
          issuer: 'Ministry of Human Resources & Emiratisation',
          description:
            'Certified service desk for electronic labour contracts, work permits, and workforce compliance.',
          issue_date: '2016-06-01',
          valid_until: 'Active',
          ref_no: 'MOHRE-TH-402',
          image: '/images/partners/tadbeer.webp',
          display_order: 2,
          is_active: true,
          created_at: '2026-12-01T00:00:00Z',
          updated_at: '2026-12-01T00:00:00Z',
        },
      ],
    },
    {
      id: 2,
      slug: 'healthcare-regulatory',
      label: 'Healthcare & Regulatory',
      display_order: 2,
      documents: [
        {
          id: 3,
          category: 2,
          category_slug: 'healthcare-regulatory',
          category_label: 'Healthcare & Regulatory',
          title: 'DOH & Healthcare Credentialing Desk',
          badge_label: 'DOH Support',
          issuer: 'Department of Health Abu Dhabi',
          description:
            'Specialized documentation and DataFlow PSV coordination for UAE medical facilities and practitioners.',
          issue_date: '2019-01-10',
          valid_until: 'Active',
          ref_no: 'DOH-PRO-881',
          image: '/images/partners/haad-abu-dhabi.webp',
          display_order: 1,
          is_active: true,
          created_at: '2026-12-01T00:00:00Z',
          updated_at: '2026-12-01T00:00:00Z',
        },
      ],
    },
  ],
};

export const DEMO_BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'blog-1',
    slug: 'uae-trade-licence-2026-abu-dhabi-dubai-guide',
    title: 'UAE Trade Licence 2026: Abu Dhabi & Dubai Setup Guide',
    excerpt:
      'A practical breakdown of Mainland vs. Free Zone licensing, initial approvals, Tawtheeq requirements, and realistic timelines for 2026.',
    content: [
      'Launching a company in the UAE in 2026 is faster than ever when your business activity, jurisdiction, and lease documentation are aligned from day one.',
      'Whether you choose Abu Dhabi DED (ADDED), Dubai DET, or a specialized Free Zone, understanding the sequence of approvals prevents costly delays.',
    ],
    category: 'Business Setup',
    categoryIcon: 'building',
    publishedAt: '2026-12-05',
    formattedDate: 'Dec 5, 2026',
    readingTimeMinutes: 6,
    image: '/images/services/pro-service.webp',
    imageAlt: 'UAE Trade Licence and Corporate Setup Guide',
    isFeatured: true,
    showInListing: true,
    author: {
      name: 'Ramshad Ashraf',
      role: 'Chief Executive Officer',
      bio: 'Leading Takhlees Business corporate advisory and UAE government relations across 17+ branches.',
    },
    overviewHeading: 'Executive Overview',
    introduction: [
      'Launching a company in the UAE in 2026 is faster than ever when your business activity, jurisdiction, and lease documentation are aligned from day one.',
      'Whether you choose Abu Dhabi DED (ADDED), Dubai DET, or a specialized Free Zone, understanding the sequence of approvals prevents costly delays.',
    ],
    quickFacts: [
      { label: 'Typical Timeline', value: '3–7 Working Days' },
      { label: 'Foreign Ownership', value: '100% on Most Activities' },
      { label: 'Key Portals', value: 'TAMM / Invest in Dubai' },
    ],
    keyTakeaway: {
      title: 'Key Takeaway',
      body: 'Always lock your exact commercial activity codes before signing a commercial lease—some activities require external ministry pre-approvals.',
    },
    sections: [
      {
        id: 'mainland-vs-freezone',
        heading: 'Choosing Between Mainland & Free Zone',
        level: 2,
        paragraphs: [
          'Mainland licences allow unrestricted trading across the UAE local market and eligibility for government tenders.',
          'Free Zones suit export-oriented, consulting, and digital businesses seeking streamlined packages without physical retail frontage.',
        ],
      },
      {
        id: 'post-licence-steps',
        heading: 'Essential Post-Licence Registrations',
        level: 2,
        paragraphs: [
          'Once your Trade Licence is issued, immediately activate your Establishment Card, MOHRE labour file, and FTA Corporate Tax registration.',
        ],
      },
    ],
    conclusionHeading: 'Next Steps with Takhlees',
    conclusionContent:
      'Visit any of our 17 UAE branches or book an online consultation for a tailored activity check and cost proposal.',
  },
  {
    id: 'blog-2',
    slug: 'uae-golden-visa-requirements-2026-complete-guide',
    title: 'UAE 10-Year Golden Visa: Eligibility & Documents Checklist',
    excerpt:
      'Everything investors, salaried executives, and medical professionals need to qualify for the 10-year UAE Golden Residency.',
    content: [
      'The UAE Golden Visa offers long-term 10-year renewable residency without requiring a local employer sponsor, plus the ability to sponsor family members of any age.',
    ],
    category: 'Visa & Immigration',
    categoryIcon: 'shield',
    publishedAt: '2026-11-28',
    formattedDate: 'Nov 28, 2026',
    readingTimeMinutes: 5,
    image: '/images/services/family-visa.webp',
    imageAlt: 'UAE 10-Year Golden Visa Guide',
    isFeatured: true,
    showInListing: true,
    author: {
      name: 'Sadique Manalaya',
      role: 'Managing Director',
      bio: 'Specialist in UAE immigration, ICP residency frameworks, and enterprise PRO operations.',
    },
    overviewHeading: 'Executive Overview',
    introduction: [
      'The UAE Golden Visa offers long-term 10-year renewable residency without requiring a local employer sponsor, plus the ability to sponsor family members of any age.',
    ],
    quickFacts: [
      { label: 'Validity', value: '10 Years Renewable' },
      { label: 'Salary Track', value: 'AED 30,000+ Basic / Monthly' },
      { label: 'Property Track', value: 'AED 2M+ Property Value' },
    ],
    keyTakeaway: {
      title: 'Key Takeaway',
      body: 'Ensure your university degree carries MOFAIC attestation and MOE equivalency (where required) before submitting your ICP nomination.',
    },
    sections: [
      {
        id: 'qualifying-categories',
        heading: 'Main Qualifying Pathways',
        level: 2,
        paragraphs: [
          'Applicants typically qualify via real estate investment (AED 2M+), skilled executive employment (AED 30,000+ salary with attested bachelor degree), or specialized medical/engineering talent.',
        ],
      },
    ],
    conclusionHeading: 'Verify Your Eligibility',
    conclusionContent:
      'Our immigration desk reviews your documents before filing so your ICP Golden Visa nomination moves smoothly.',
  },
  {
    id: 'blog-3',
    slug: 'cctv-permit-abu-dhabi-admcc-2026-guide',
    title: 'ADMCC CCTV Permit in Abu Dhabi: Complete 2026 Compliance Guide',
    excerpt:
      'Step-by-step requirements for Abu Dhabi Monitoring and Control Center (ADMCC) security camera approvals during trade licence renewal.',
    content: [
      'Commercial establishments in Abu Dhabi—including clinics, retail stores, warehouses, and offices—require valid ADMCC clearance linked to their trade licence.',
    ],
    category: 'Licensing & Permits',
    categoryIcon: 'file',
    publishedAt: '2026-11-18',
    formattedDate: 'Nov 18, 2026',
    readingTimeMinutes: 4,
    image: '/images/services/doh-licensing.webp',
    imageAlt: 'ADMCC CCTV Permit Abu Dhabi Guide',
    isFeatured: true,
    showInListing: true,
    author: {
      name: 'Takhlees Advisory Desk',
      role: 'Regulatory Compliance Team',
      bio: 'Dedicated Abu Dhabi municipal, ADMCC, and civil defence clearance specialists.',
    },
    overviewHeading: 'Executive Overview',
    introduction: [
      'Commercial establishments in Abu Dhabi—including clinics, retail stores, warehouses, and offices—require valid ADMCC clearance linked to their trade licence.',
    ],
    quickFacts: [
      { label: 'Authority', value: 'ADMCC Abu Dhabi' },
      { label: 'Requirement', value: 'Approved Security Vendor + AMC' },
    ],
    keyTakeaway: {
      title: 'Key Takeaway',
      body: 'Keep your Annual Maintenance Contract (AMC) and inspection certificate active at least 30 days prior to trade licence renewal.',
    },
    sections: [
      {
        id: 'admcc-steps',
        heading: 'How to Secure or Renew ADMCC Clearance',
        level: 2,
        paragraphs: [
          'Engage an ADMCC-certified contractor to install or audit your CCTV system, upload the layout and AMC to the portal, and link the certificate to your ADDED licence.',
        ],
      },
    ],
    conclusionHeading: 'Need Help with Abu Dhabi Permits?',
    conclusionContent:
      'Contact our Khalidiya or MBZ branches for fast coordination on ADMCC, Civil Defence, and municipal approvals.',
  },
  {
    id: 'blog-4',
    slug: 'uae-corporate-tax-vat-deadlines-checklist',
    title: 'UAE Corporate Tax & VAT Filing: 2026 Compliance Checklist',
    excerpt:
      'Avoid FTA administrative penalties by tracking your Corporate Tax registration window and quarterly VAT filing deadlines.',
    content: [
      'Every UAE company must register for Corporate Tax on the Federal Tax Authority (EmaraTax) portal according to its licence issuance month—even if revenue falls below the 9% taxable threshold.',
    ],
    category: 'Tax & Accounting',
    categoryIcon: 'briefcase',
    publishedAt: '2026-11-10',
    formattedDate: 'Nov 10, 2026',
    readingTimeMinutes: 5,
    image: '/images/services/vat-filing.webp',
    imageAlt: 'UAE Corporate Tax and VAT Compliance',
    isFeatured: false,
    showInListing: true,
    author: {
      name: 'Takhlees Tax Advisory',
      role: 'FTA Compliance Specialists',
      bio: 'Assisting UAE SMEs and enterprises with EmaraTax registrations, VAT returns, and penalty waivers.',
    },
    overviewHeading: 'Executive Overview',
    introduction: [
      'Every UAE company must register for Corporate Tax on the Federal Tax Authority (EmaraTax) portal according to its licence issuance month—even if revenue falls below the 9% taxable threshold.',
    ],
    quickFacts: [
      { label: 'Standard Rate', value: '9% above AED 375,000 Profit' },
      { label: 'Portal', value: 'FTA EmaraTax' },
    ],
    keyTakeaway: {
      title: 'Key Takeaway',
      body: 'Late Corporate Tax registration carries a fixed AED 10,000 administrative penalty—register promptly after Trade Licence issuance.',
    },
    sections: [
      {
        id: 'tax-checklist',
        heading: 'Quarterly & Annual Checklist',
        level: 2,
        paragraphs: [
          'Maintain organized sales invoices, expense receipts, and bank statements aligned with your VAT quarters and annual financial year.',
        ],
      },
    ],
    conclusionHeading: 'Book a Tax Compliance Review',
    conclusionContent:
      'Our tax desk handles Corporate Tax TRN registration, VAT filing, and penalty reconsideration requests.',
  },
];
