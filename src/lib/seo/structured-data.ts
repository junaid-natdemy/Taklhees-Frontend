import type { FaqItem } from '@/components/sections/faq/faq-data';
import type { BlogArticle } from '@/features/blog/types';
import type { PublicPagePayload } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import {
  TAKHLEES_AREA_SERVED,
  TAKHLEES_COMPANY,
  TAKHLEES_SERVICE_CATALOG,
} from './company-profile';
import { SITE_URL, combineCmsHeadline } from './cms-seo';

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbNode(
  items: BreadcrumbItem[],
  pagePath: string
) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${SITE_URL}${pagePath}#breadcrumb`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildOrganizationNode(opts?: {
  email?: string;
  telephone?: string;
  streetAddress?: string;
  description?: string;
}) {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: TAKHLEES_COMPANY.brandName,
    legalName: TAKHLEES_COMPANY.legalName,
    foundingDate: TAKHLEES_COMPANY.foundingYear,
    url: `${SITE_URL}/ae`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/icons/takhlees-emblem.png`,
    },
    email: opts?.email || TAKHLEES_COMPANY.hq.email,
    telephone: opts?.telephone || TAKHLEES_COMPANY.hq.phone,
    description: opts?.description || TAKHLEES_COMPANY.summary,
    numberOfEmployees: {
      '@type': 'QuantitativeValue',
      minValue: 100,
    },
    employee: TAKHLEES_COMPANY.leadership.map((leader) => ({
      '@type': 'Person',
      name: leader.name,
      jobTitle: leader.role,
    })),
    areaServed: TAKHLEES_AREA_SERVED,
    address: {
      '@type': 'PostalAddress',
      streetAddress: opts?.streetAddress || TAKHLEES_COMPANY.hq.streetAddress,
      addressLocality: TAKHLEES_COMPANY.hq.city,
      addressCountry: TAKHLEES_COMPANY.hq.countryCode,
    },
  };
}

export function buildWebsiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: TAKHLEES_COMPANY.brandName,
    url: `${SITE_URL}/ae`,
    publisher: {
      '@id': `${SITE_URL}/#organization`,
    },
    inLanguage: 'en-AE',
  };
}

function buildOfferCatalogItems(limit?: number) {
  const source =
    typeof limit === 'number'
      ? TAKHLEES_SERVICE_CATALOG.slice(0, limit)
      : TAKHLEES_SERVICE_CATALOG;
  return source.map((pillar) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: pillar.name,
      description: pillar.description,
      ...(pillar.authority ? { category: pillar.authority } : {}),
    },
  }));
}

export function buildHomeJsonLd({
  cms,
  seoTitle,
  seoDescription,
  faqItems,
}: {
  cms: PublicPagePayload | null;
  seoTitle: string;
  seoDescription: string;
  faqItems: readonly FaqItem[];
}) {
  const contact = cms?.sections?.contact;
  const addressLine1 = cmsText(
    contact,
    'address_line_1',
    TAKHLEES_COMPANY.hq.streetAddress
  );
  const email = cmsText(contact, 'email', TAKHLEES_COMPANY.hq.email);
  const phone = cmsText(contact, 'phone', TAKHLEES_COMPANY.hq.phone);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode({ email, telephone: phone, streetAddress: addressLine1 }),
      {
        '@type': ['LocalBusiness', 'ProfessionalService'],
        '@id': `${SITE_URL}/ae#localbusiness`,
        name: TAKHLEES_COMPANY.brandName,
        alternateName: TAKHLEES_COMPANY.legalName,
        foundingDate: TAKHLEES_COMPANY.foundingYear,
        parentOrganization: {
          '@id': `${SITE_URL}/#organization`,
        },
        description: seoDescription,
        url: `${SITE_URL}/ae`,
        image: `${SITE_URL}/images/takhlees-hero-visual-dark.png`,
        email,
        telephone: phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: addressLine1,
          addressLocality: TAKHLEES_COMPANY.hq.city,
          addressCountry: TAKHLEES_COMPANY.hq.countryCode,
        },
        areaServed: TAKHLEES_AREA_SERVED,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'UAE Corporate, MOHRE Tasheel/Tawjeeh, Visa & Legal Documentation Services',
          itemListElement: buildOfferCatalogItems(),
        },
      },
      buildWebsiteNode(),
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/ae#webpage`,
        url: `${SITE_URL}/ae`,
        name: seoTitle,
        description: seoDescription,
        isPartOf: {
          '@id': `${SITE_URL}/#website`,
        },
        about: {
          '@id': `${SITE_URL}/ae#localbusiness`,
        },
        inLanguage: 'en-AE',
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/ae#faq`,
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
}

export function buildAboutJsonLd({
  cms,
  seoTitle,
  seoDescription,
}: {
  cms: PublicPagePayload | null;
  seoTitle: string;
  seoDescription: string;
}) {
  const whoWeAre = cms?.sections?.who_we_are;
  const orgDescription = cmsText(whoWeAre, 'body', seoDescription);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode({ description: orgDescription }),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'About Us', path: '/ae/about' },
        ],
        '/ae/about'
      ),
      {
        '@type': 'AboutPage',
        '@id': `${SITE_URL}/ae/about#webpage`,
        url: `${SITE_URL}/ae/about`,
        name: seoTitle,
        description: seoDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        breadcrumb: { '@id': `${SITE_URL}/ae/about#breadcrumb` },
        inLanguage: 'en-AE',
      },
    ],
  };
}

export function buildServicesJsonLd({
  cms,
  seoTitle,
  seoDescription,
}: {
  cms: PublicPagePayload | null;
  seoTitle: string;
  seoDescription: string;
}) {
  const hero = cms?.sections?.hero;
  const heading = combineCmsHeadline(
    cmsText(hero, 'title', 'Explore Our'),
    cmsText(hero, 'highlighted_word', 'Services')
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Services', path: '/ae/services' },
        ],
        '/ae/services'
      ),
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/ae/services#webpage`,
        url: `${SITE_URL}/ae/services`,
        name: seoTitle,
        headline: heading,
        description: seoDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/ae/services#service` },
        breadcrumb: { '@id': `${SITE_URL}/ae/services#breadcrumb` },
        inLanguage: 'en-AE',
      },
      {
        '@type': 'Service',
        '@id': `${SITE_URL}/ae/services#service`,
        serviceType:
          'UAE Business Setup, Corporate PRO, MOHRE Tasheel/Tawjeeh/Tadbeer, Golden Visa, Taxation & Sectoral Government Approvals',
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: TAKHLEES_AREA_SERVED,
        description: seoDescription,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: '16 Complete Takhlees Service Verticals',
          itemListElement: buildOfferCatalogItems(),
        },
      },
    ],
  };
}

export function buildGalleryJsonLd({
  seoTitle,
  seoDescription,
}: {
  seoTitle: string;
  seoDescription: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Gallery', path: '/ae/gallery' },
        ],
        '/ae/gallery'
      ),
      {
        '@type': ['CollectionPage', 'ImageGallery'],
        '@id': `${SITE_URL}/ae/gallery#webpage`,
        url: `${SITE_URL}/ae/gallery`,
        name: seoTitle,
        description: seoDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        breadcrumb: { '@id': `${SITE_URL}/ae/gallery#breadcrumb` },
        inLanguage: 'en-AE',
      },
    ],
  };
}

export function buildCareerJsonLd({
  seoTitle,
  seoDescription,
}: {
  seoTitle: string;
  seoDescription: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Career', path: '/ae/career' },
        ],
        '/ae/career'
      ),
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/ae/career#webpage`,
        url: `${SITE_URL}/ae/career`,
        name: seoTitle,
        description: seoDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
        breadcrumb: { '@id': `${SITE_URL}/ae/career#breadcrumb` },
        inLanguage: 'en-AE',
      },
    ],
  };
}

export function buildBlogIndexJsonLd({
  articles,
  seoTitle,
  seoDescription,
}: {
  articles: BlogArticle[];
  seoTitle: string;
  seoDescription: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Blog', path: '/ae/blog' },
        ],
        '/ae/blog'
      ),
      {
        '@type': 'Blog',
        '@id': `${SITE_URL}/ae/blog#webpage`,
        url: `${SITE_URL}/ae/blog`,
        name: seoTitle,
        description: seoDescription,
        publisher: { '@id': `${SITE_URL}/#organization` },
        breadcrumb: { '@id': `${SITE_URL}/ae/blog#breadcrumb` },
        inLanguage: 'en-AE',
        blogPost: articles.map((article) => ({
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publishedAt,
          url: `${SITE_URL}/ae/blog/${article.slug}`,
          image: article.image.startsWith('http')
            ? article.image
            : `${SITE_URL}${article.image}`,
        })),
      },
    ],
  };
}

export function buildBlogArticleJsonLd(article: BlogArticle) {
  const articleUrl = `${SITE_URL}/ae/blog/${article.slug}`;
  const imageUrl = article.image.startsWith('http')
    ? article.image
    : `${SITE_URL}${article.image}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Blog', path: '/ae/blog' },
          { name: article.title, path: `/ae/blog/${article.slug}` },
        ],
        `/ae/blog/${article.slug}`
      ),
      {
        '@type': 'Article',
        '@id': `${articleUrl}#article`,
        headline: article.title,
        description: article.excerpt,
        image: imageUrl,
        datePublished: article.publishedAt,
        author: {
          '@type': 'Organization',
          name: `${TAKHLEES_COMPANY.brandName} Editorial Desk`,
          url: `${SITE_URL}/ae`,
        },
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        inLanguage: 'en-AE',
      },
    ],
  };
}

export function buildContactJsonLd({
  cms,
  seoTitle,
  seoDescription,
}: {
  cms: PublicPagePayload | null;
  seoTitle: string;
  seoDescription: string;
}) {
  const details = cms?.sections?.contact_details;
  const email = cmsText(details, 'email', TAKHLEES_COMPANY.hq.email);
  const telephone = cmsText(details, 'phone', TAKHLEES_COMPANY.hq.phone);
  const streetAddress = cmsText(
    details,
    'address_line_1',
    TAKHLEES_COMPANY.hq.streetAddress
  );

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode({ email, telephone, streetAddress }),
      buildWebsiteNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Contact Us', path: '/ae/contact' },
        ],
        '/ae/contact'
      ),
      {
        '@type': 'ContactPage',
        '@id': `${SITE_URL}/ae/contact#webpage`,
        url: `${SITE_URL}/ae/contact`,
        name: seoTitle,
        description: seoDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${SITE_URL}/#organization` },
        breadcrumb: { '@id': `${SITE_URL}/ae/contact#breadcrumb` },
        inLanguage: 'en-AE',
      },
    ],
  };
}

export function buildIndiaAcademyJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildBreadcrumbNode(
        [
          { name: 'UAE Portal', path: '/ae' },
          { name: 'India Career Academy', path: '/in' },
        ],
        '/in'
      ),
      {
        '@type': 'EducationalOrganization',
        '@id': `${SITE_URL}/in#academy`,
        name: TAKHLEES_COMPANY.academyName,
        parentOrganization: { '@id': `${SITE_URL}/#organization` },
        url: `${SITE_URL}/in`,
        telephone: TAKHLEES_COMPANY.india.phone,
        email: TAKHLEES_COMPANY.india.email,
        description:
          'Specialized UAE business setup, corporate PRO, MOHRE Tasheel/Tawjeeh, and corporate typing career training academy in Kerala, India.',
        address: {
          '@type': 'PostalAddress',
          addressRegion: 'Kerala',
          addressCountry: 'IN',
        },
        areaServed: [
          { '@type': 'State', name: 'Kerala' },
          { '@type': 'Country', name: 'India' },
          { '@type': 'Country', name: 'United Arab Emirates' },
        ],
      },
    ],
  };
}

export function buildJobPostingJsonLd(job: {
  title: string;
  slug: string;
  summary: string;
  description: string;
  department: string;
  location: string;
  employment_type: string;
  published_at: string;
}) {
  const description = (job.description || job.summary || '').trim();
  if (!job.title || !description || !job.published_at) {
    return null;
  }

  const employmentTypeMap: Record<string, string> = {
    'full-time': 'FULL_TIME',
    'part-time': 'PART_TIME',
    contract: 'CONTRACTOR',
    internship: 'INTERN',
    remote: 'FULL_TIME',
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      buildBreadcrumbNode(
        [
          { name: 'Home', path: '/ae' },
          { name: 'Career', path: '/ae/career' },
          { name: job.title, path: `/ae/career/${job.slug}` },
        ],
        `/ae/career/${job.slug}`
      ),
      {
        '@type': 'JobPosting',
        title: job.title,
        description,
        datePosted: job.published_at,
        employmentType:
          employmentTypeMap[job.employment_type] || 'FULL_TIME',
        hiringOrganization: {
          '@type': 'Organization',
          name: TAKHLEES_COMPANY.legalName,
          sameAs: SITE_URL,
          logo: `${SITE_URL}/icons/takhlees-emblem.png`,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: job.location,
            addressCountry: 'AE',
          },
        },
        url: `${SITE_URL}/ae/career/${job.slug}`,
      },
    ],
  };
}
