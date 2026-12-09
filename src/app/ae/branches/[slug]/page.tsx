import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  BranchDetailHero,
  BranchInfoServicesSection,
} from '@/components/sections/branches';
import { ContactSection } from '@/components/sections/contact/contact-section';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { MaintenanceView } from '@/components/shared/maintenance-view';
import { siteConfig } from '@/config/site';
import {
  DEFAULT_BRANCH_HERO_IMAGE,
  getBranchHeroDescription,
  getBranchServices,
} from '@/features/branches/branches-data';
import {
  getPublicBranchBySlug,
  getPublicBranches,
} from '@/lib/api/branches';

export const revalidate = 300;

const BASE_URL = 'https://takhleesbusiness.com';

interface BranchDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { branches } = await getPublicBranches();
  return branches.map((branch) => ({ slug: branch.slug }));
}

export async function generateMetadata({
  params,
}: BranchDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { branch, unavailable } = await getPublicBranchBySlug(slug);

  if (unavailable) {
    return {
      title: 'Branch Temporarily Unavailable | Takhlees Business UAE',
      robots: { index: false, follow: false },
    };
  }

  if (!branch) {
    return {
      title: 'Branch Not Found | Takhlees Business UAE',
      robots: { index: false, follow: false },
    };
  }

  const description = getBranchHeroDescription(branch);
  const pageUrl = `${BASE_URL}/ae/branches/${branch.slug}`;
  const ogImage = branch.hero_image_path || branch.image || DEFAULT_BRANCH_HERO_IMAGE;
  const title = `${branch.name} Branch — Business Setup & PRO Services | Takhlees Business UAE`;

  return {
    title: {
      absolute: title,
    },
    description,
    keywords: [
      `Takhlees ${branch.name}`,
      `Takhlees ${branch.name} Branch`,
      `PRO Services ${branch.name}`,
      `Business Setup ${branch.name} UAE`,
      `Document Clearing ${branch.name}`,
      `Typing Center ${branch.name}`,
      'Takhlees Business UAE',
    ],
    alternates: {
      canonical: pageUrl,
      languages: {
        'en-AE': pageUrl,
        'x-default': pageUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: 'Takhlees Business',
      images: [
        {
          url: ogImage,
          width: 1376,
          height: 768,
          alt: `Takhlees ${branch.name} Branch architectural exterior in the UAE`,
        },
      ],
      locale: 'en_AE',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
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
}

export default async function BranchDetailPage({
  params,
}: BranchDetailPageProps) {
  const { slug } = await params;
  const { branch, unavailable } = await getPublicBranchBySlug(slug);

  if (unavailable) {
    return <MaintenanceView />;
  }

  if (!branch) {
    notFound();
  }

  const pageUrl = `${BASE_URL}/ae/branches/${branch.slug}`;
  const description = getBranchHeroDescription(branch);
  const branchImage = branch.hero_image_path || branch.image || DEFAULT_BRANCH_HERO_IMAGE;
  const addressLocality = branch.address || `${branch.name}, ${siteConfig.contacts.ae.location}`;
  const phone = branch.phone || siteConfig.contacts.ae.phone;
  const email = branch.email || siteConfig.contacts.ae.email;
  const services = getBranchServices(branch);

  const branchJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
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
          {
            '@type': 'ListItem',
            position: 3,
            name: `${branch.name} Branch`,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': ['LocalBusiness', 'ProfessionalService'],
        '@id': `${pageUrl}#localbusiness`,
        name: `Takhlees Business — ${branch.name} Branch`,
        description,
        url: pageUrl,
        image: `${BASE_URL}${branchImage}`,
        telephone: phone,
        email,
        parentOrganization: {
          '@id': `${BASE_URL}/#organization`,
        },
        address: {
          '@type': 'PostalAddress',
          streetAddress: addressLocality,
          addressLocality: branch.name,
          addressCountry: 'AE',
        },
        ...(branch.google_maps_url ? { hasMap: branch.google_maps_url } : {}),
        ...(branch.working_hours ? { openingHours: branch.working_hours } : {}),
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `Services at Takhlees ${branch.name} Branch`,
          itemListElement: services.map((service) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: service.title,
              url: `${BASE_URL}${service.href}`,
            },
          })),
        },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${branch.name} Branch | Takhlees Business UAE`,
        description,
        isPartOf: {
          '@id': `${BASE_URL}/#website`,
        },
        about: {
          '@id': `${pageUrl}#localbusiness`,
        },
        breadcrumb: {
          '@id': `${pageUrl}#breadcrumb`,
        },
        inLanguage: 'en-AE',
      },
    ],
  };

  return (
    <>
      <JsonLdScript data={branchJsonLd} />
      <BranchDetailHero branch={branch} />
      <BranchInfoServicesSection branch={branch} />
      <ContactSection branch={branch} />
    </>
  );
}
