import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ServiceDetailHero } from '@/components/sections/services/service-detail-hero';
import { ServiceRequirementsProposal } from '@/components/sections/services/service-requirements-proposal';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { MaintenanceView } from '@/components/shared/maintenance-view';
import { getPublicServiceDetail } from '@/lib/api/services';
import { buildCmsMetadata, SITE_URL } from '@/lib/seo/cms-seo';
import { TAKHLEES_AREA_SERVED } from '@/lib/seo/company-profile';
import {
  buildBreadcrumbNode,
  buildOrganizationNode,
  buildWebsiteNode,
} from '@/lib/seo/structured-data';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; serviceSlug: string }>;
}): Promise<Metadata> {
  const { slug, serviceSlug } = await params;
  const { category, service } = await getPublicServiceDetail(slug, serviceSlug);
  if (!category || !service) {
    return {
      title: 'Service Not Found',
      robots: { index: false, follow: false },
    };
  }

  return buildCmsMetadata({
    route: `/ae/services/${category.slug}/${service.slug}`,
    title: `${service.title} — ${category.short_tab_label || category.name} in UAE`,
    description:
      service.summary ||
      `${service.title} services across Abu Dhabi, Al Ain, Al Dhafra, Fujairah, and the UAE by Takhlees Business.`,
    image: '/images/services/services-hero-skyline-light.webp',
    imageAlt: `${service.title} — Takhlees Business UAE`,
    keywords: [
      service.title,
      category.name,
      ...(service.authority ? [service.authority] : []),
      ...service.deliverables.slice(0, 8),
      'Takhlees Business UAE',
    ].filter(Boolean),
  });
}

export default async function ServiceItemDetailPage({
  params,
}: {
  params: Promise<{ slug: string; serviceSlug: string }>;
}) {
  const { slug, serviceSlug } = await params;
  const { category, service, unavailable } = await getPublicServiceDetail(
    slug,
    serviceSlug
  );

  if (unavailable) {
    return <MaintenanceView />;
  }
  if (!category || !service) {
    notFound();
  }

  const pagePath = `/ae/services/${category.slug}/${service.slug}`;
  const categoryPath = `/ae/services/${category.slug}`;

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Services', path: '/ae/services' },
          { name: category.short_tab_label || category.name, path: categoryPath },
          { name: service.title, path: pagePath },
        ],
        pagePath
      ),
      {
        '@type': 'Service',
        '@id': `${SITE_URL}${pagePath}#service`,
        name: service.title,
        serviceType: category.name,
        url: `${SITE_URL}${pagePath}`,
        description: service.summary,
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: TAKHLEES_AREA_SERVED,
        ...(service.authority ? { category: service.authority } : {}),
        ...(service.deliverables.length > 0
          ? {
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: `${service.title} Scope`,
                itemListElement: service.deliverables.map((item) => ({
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: item,
                  },
                })),
              },
            }
          : {}),
      },
    ],
  };

  return (
    <>
      <JsonLdScript data={serviceJsonLd} />

      {/* Section 01 — Service Hero & Overview */}
      <ServiceDetailHero category={category} service={service} />

      {/* Section 02 — Requirements & Documents + Request a Proposal */}
      <ServiceRequirementsProposal category={category} service={service} />
    </>
  );
}
