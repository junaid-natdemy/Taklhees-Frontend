import type { Metadata } from 'next';
import {
  BranchDirectorySection,
  BranchHero,
  FeaturedBranchExperience,
} from '@/components/sections/branches';
import { BRANCHES } from '@/features/branches/branches-data';

export const revalidate = 3600;

const BASE_URL = 'https://takhleesbusiness.com';

export const metadata: Metadata = {
  title: {
    absolute: 'UAE Branches | 17 Corporate & PRO Service Centers | Takhlees Business',
  },
  description:
    'Locate your nearest Takhlees Business branch across the UAE including Abu Dhabi, Al Ain, MBZ 12, Mussafah, Madina Zayed, Khalidiya, and Al Zahiyah for business setup and corporate PRO services.',
  keywords: [
    'Takhlees Branches UAE',
    'Takhlees Abu Dhabi Branches',
    'PRO Services MBZ 12 Abu Dhabi',
    'Takhlees Al Ain Branch',
    'Takhlees Madina Zayed',
    'Takhlees Mussafah Branch',
    'Takhlees Khalidiya',
    'Government Document Clearing Centers UAE',
    'Typing Center Near Me UAE',
  ],
  alternates: {
    canonical: `${BASE_URL}/ae/branches`,
    languages: {
      'en-AE': `${BASE_URL}/ae/branches`,
      'x-default': `${BASE_URL}/ae/branches`,
    },
  },
  openGraph: {
    title: 'UAE Branches | 17 Corporate & PRO Service Centers | Takhlees Business',
    description:
      'Explore all 17 Takhlees Business locations across the United Arab Emirates for trade licence setup, visa processing, attestation, and corporate PRO support.',
    url: `${BASE_URL}/ae/branches`,
    siteName: 'Takhlees Business',
    images: [
      {
        url: '/images/branches/branch-hero-desktop.webp',
        width: 1376,
        height: 768,
        alt: 'Takhlees Business UAE architectural branch pavilion and network',
      },
    ],
    locale: 'en_AE',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'UAE Branches | Takhlees Business Service Network',
    description:
      'Explore all 17 Takhlees Business locations across the UAE for corporate PRO services, visas, and business setup.',
    images: ['/images/branches/branch-hero-desktop.webp'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const branchesJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      '@id': `${BASE_URL}/ae/branches#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'UAE',
          item: `${BASE_URL}/ae`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Branches',
          item: `${BASE_URL}/ae/branches`,
        },
      ],
    },
    {
      '@type': 'CollectionPage',
      '@id': `${BASE_URL}/ae/branches#webpage`,
      url: `${BASE_URL}/ae/branches`,
      name: 'UAE Branches | Takhlees Business',
      description:
        'Complete directory of 17 Takhlees Business branches across the UAE offering business setup, PRO services, and government document clearing.',
      isPartOf: {
        '@id': `${BASE_URL}/#website`,
      },
      about: {
        '@id': `${BASE_URL}/#organization`,
      },
      inLanguage: 'en-AE',
      mainEntity: {
        '@id': `${BASE_URL}/ae/branches#itemlist`,
      },
    },
    {
      '@type': 'ItemList',
      '@id': `${BASE_URL}/ae/branches#itemlist`,
      name: 'Takhlees Business UAE Branch Locations',
      numberOfItems: BRANCHES.length,
      itemListElement: BRANCHES.map((branch, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `Takhlees ${branch.name} Branch`,
        url: `${BASE_URL}${branch.href}`,
      })),
    },
  ],
};

export default function BranchesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(branchesJsonLd) }}
      />
      <BranchHero />
      <FeaturedBranchExperience />
      <BranchDirectorySection />
    </>
  );
}
