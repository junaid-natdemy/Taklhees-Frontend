import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CategoryDetailHero } from '@/components/sections/services/category-detail-hero';
import { CategoryServicesDirectory } from '@/components/sections/services/category-services-directory';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { MaintenanceView } from '@/components/shared/maintenance-view';
import { getPublicServiceCategory } from '@/lib/api/services';
import { buildCmsMetadata, SITE_URL } from '@/lib/seo/cms-seo';
import { TAKHLEES_AREA_SERVED } from '@/lib/seo/company-profile';
import {
  buildBreadcrumbNode,
  buildOrganizationNode,
  buildWebsiteNode,
} from '@/lib/seo/structured-data';

export const revalidate = 300;

function parsePositivePage(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? '1', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const { category } = await getPublicServiceCategory(slug);
  if (!category) {
    return {
      title: 'Service Category Not Found',
      robots: { index: false, follow: false },
    };
  }

  const currentPage = parsePositivePage(resolvedSearch?.page);
  const serviceKeywords = category.services
    .slice(0, 8)
    .flatMap((s) => [s.title, ...(s.authority ? [s.authority] : [])]);

  return buildCmsMetadata({
    route:
      currentPage > 1
        ? `/ae/services/${category.slug}?page=${currentPage}`
        : `/ae/services/${category.slug}`,
    title:
      currentPage > 1
        ? `${category.name} in UAE (Page ${currentPage})`
        : `${category.name} in UAE`,
    description:
      category.description ||
      `Explore ${category.name} provided across Abu Dhabi, Al Ain, Al Dhafra, Fujairah, and the UAE by Takhlees Business.`,
    image: '/images/services/services-hero-skyline-light.webp',
    imageAlt: `${category.name} — Takhlees Business UAE`,
    keywords: [
      category.name,
      category.short_tab_label,
      'Takhlees Business UAE',
      'Abu Dhabi PRO & Typing Services',
      ...serviceKeywords,
    ].filter(Boolean),
  });
}

export default async function ServiceCategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const { category, unavailable } = await getPublicServiceCategory(slug);

  if (unavailable) {
    return <MaintenanceView />;
  }
  if (!category) {
    notFound();
  }

  const initialPage = parsePositivePage(resolvedSearch?.page);
  const pagePath = `/ae/services/${category.slug}`;

  const categoryJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Services', path: '/ae/services' },
          { name: category.name, path: pagePath },
        ],
        pagePath
      ),
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}${pagePath}#webpage`,
        url: `${SITE_URL}${pagePath}`,
        name: `${category.name} | Takhlees Business`,
        description: category.description,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        breadcrumb: { '@id': `${SITE_URL}${pagePath}#breadcrumb` },
        inLanguage: 'en-AE',
      },
      {
        '@type': 'Service',
        '@id': `${SITE_URL}${pagePath}#service`,
        name: category.name,
        serviceType: category.name,
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: TAKHLEES_AREA_SERVED,
        description: category.description,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: category.name,
          itemListElement: category.services.map((item) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: item.title,
              url: `${SITE_URL}${pagePath}/${item.slug}`,
              description: item.summary,
              ...(item.authority ? { category: item.authority } : {}),
            },
          })),
        },
      },
    ],
  };

  return (
    <>
      <JsonLdScript data={categoryJsonLd} />
      <CategoryDetailHero category={category} />
      <CategoryServicesDirectory
        category={category}
        initialPage={initialPage}
      />
    </>
  );
}
