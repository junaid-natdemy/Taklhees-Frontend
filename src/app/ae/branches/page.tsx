import type { Metadata } from 'next';
import {
  BranchDirectorySection,
  BranchHero,
  FeaturedBranchExperience,
} from '@/components/sections/branches';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { MaintenanceView } from '@/components/shared/maintenance-view';
import {
  getPublicBranches,
  toFeaturedBranchItems,
} from '@/lib/api/branches';
import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';

export const revalidate = 300;

const BASE_URL = 'https://takhleesbusiness.com';

interface BranchesPageProps {
  searchParams: Promise<{ page?: string }>;
}

function parsePositivePage(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? '1', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export async function generateMetadata({
  searchParams,
}: BranchesPageProps): Promise<Metadata> {
  const [{ branches }, cms, resolvedSearch] = await Promise.all([
    getPublicBranches(),
    getPublicPageContent('branches'),
    searchParams,
  ]);
  const hero = cms?.sections?.hero;
  const branchCount = branches.length || 22;
  const currentPage = parsePositivePage(resolvedSearch?.page);
  const route =
    currentPage > 1 ? `/ae/branches?page=${currentPage}` : '/ae/branches';
  const title =
    currentPage > 1
      ? `Takhlees Typing Center Branches (Page ${currentPage}) | ${branchCount} Abu Dhabi & UAE Locations`
      : `Takhlees Typing Center Branches | ${branchCount} Abu Dhabi, Al Ain & UAE Centers`;
  const description = cmsText(
    hero,
    'subtitle',
    `Locate your nearest Takhlees Business branch across ${branchCount} UAE locations including Abu Dhabi (Khalidiya, Al Zahiyah, Al Wahdah, Madinat Zayed, Khaleefa St, ADNEC, MBZ 12, Shabiya), Al Ain, Asharij, Al Dhafra Mall, Bada Zayed, Al Sila, and Fujairah.`
  );

  return buildCmsMetadata({
    route,
    title,
    description,
    noTemplate: true,
    image: '/images/branches/branch-hero-desktop.webp',
    imageAlt: 'Takhlees Business UAE architectural branch pavilion and network',
    keywords: [
      'Takhlees Typing Center Abu Dhabi',
      'Typing Center Near Me',
      'Typing Center Near Al Wahda Mall',
      'Best Typing Center in Abu Dhabi',
      'Takhlees Branches UAE',
      'Typing Center Khalidiya Abu Dhabi',
      'Typing Center Al Zahiyah TCA',
      'Takhlees Al Wahdah Mall',
      'Takhlees Madinat Zayed & Al Dhafra Mall',
      'Takhlees MBZ 12 & Shabiya',
      'Takhlees Al Ain & Asharij',
      'Takhlees Fujairah',
      'Tasheel & Tawjeeh Near Me',
    ],
  });
}

export default async function BranchesPage({
  searchParams,
}: BranchesPageProps) {
  const [{ branches, unavailable }, cms, resolvedSearch] = await Promise.all([
    getPublicBranches(),
    getPublicPageContent('branches'),
    searchParams,
  ]);

  if (unavailable) {
    return <MaintenanceView />;
  }

  const initialPageIndex = Math.max(
    0,
    parsePositivePage(resolvedSearch?.page) - 1
  );
  const featuredBranches = toFeaturedBranchItems(branches);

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
          `Complete directory of ${branches.length} Takhlees Business branches across the UAE offering business setup, PRO services, and government document clearing.`,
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
        numberOfItems: branches.length,
        itemListElement: branches.map((branch, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `Takhlees ${branch.name} Branch`,
          url: `${BASE_URL}${(`/ae/branches/${branch.slug}`)}`,
        })),
      },
    ],
  };

  return (
    <>
      <JsonLdScript data={branchesJsonLd} />
      <BranchHero cmsSection={cms?.sections?.hero} />
      <FeaturedBranchExperience
        featuredBranches={featuredBranches}
        cmsSection={cms?.sections?.featured_experience}
      />
      <BranchDirectorySection
        branches={branches}
        initialPageIndex={initialPageIndex}
        cmsSection={cms?.sections?.directory_header}
      />
    </>
  );
}
