import type { Metadata } from 'next';
import { ServiceCategoriesDirectory } from '@/components/sections/services/service-categories-directory';
import { ServicesHero } from '@/components/sections/services/services-hero';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getPublicPageContent } from '@/lib/api/pages';
import { getPublicServiceCategories } from '@/lib/api/services';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata, combineCmsHeadline } from '@/lib/seo/cms-seo';
import { buildServicesJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

function deriveServicesSeo(hero: ReturnType<typeof Object> | undefined) {
  const section = hero as Parameters<typeof cmsText>[0];
  const heading = combineCmsHeadline(
    cmsText(section, 'title', 'Explore Our'),
    cmsText(section, 'highlighted_word', 'Services')
  );
  const seoTitle =
    heading.toLowerCase() === 'explore our services'
      ? 'Corporate Services, Licensing & PRO Solutions in UAE'
      : `${heading} — Corporate & PRO Services in UAE`;
  const seoDescription = cmsText(
    section,
    'subtitle',
    'A comprehensive range of business, licensing and government services to help you establish, operate and grow in the UAE.'
  );
  return { seoTitle, seoDescription };
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublicPageContent('services');
  const { seoTitle, seoDescription } = deriveServicesSeo(cms?.sections?.hero);

  return buildCmsMetadata({
    route: '/ae/services',
    title: seoTitle,
    description: seoDescription,
    image: '/images/services/services-hero-skyline-light.webp',
    imageAlt: 'Dubai architectural skyline for Takhlees Business UAE Corporate Services',
    keywords: [
      'Corporate Services UAE',
      'Business Setup Abu Dhabi',
      'Mainland LLC & Free Zone Formation UAE',
      'Tajer Abu Dhabi License',
      'MOHRE Tasheel Tawjeeh Tadbeer Center',
      'UAE Golden Visa Abu Dhabi',
      'Emirates ID Typing Center UAE',
      'DOH DHA MOHAP Medical Licensing UAE',
      'UAE 9% Corporate Tax & VAT Filing',
      'MOFA Attestation & MOJ Legal Translation Abu Dhabi',
      'ADJD Civil Marriage & Wills UAE',
      'ICV & ISO Certification UAE',
      'ADEK ADFSA Civil Defense TDRA Approvals',
      'Tawtheeq TAQA Daman ILOE Services Abu Dhabi',
      'Digital Marketing & Local SEO Agency Abu Dhabi',
      'Takhlees Transactions and Typing SPC LLC',
    ],
  });
}

export default async function ServicesPage() {
  const [cms, { categories, unavailable }] = await Promise.all([
    getPublicPageContent('services'),
    getPublicServiceCategories(),
  ]);
  const hero = cms?.sections?.hero;
  const categoriesHeader = cms?.sections?.categories_header;
  const { seoTitle, seoDescription } = deriveServicesSeo(hero);

  return (
    <>
      <JsonLdScript
        data={buildServicesJsonLd({ cms, seoTitle, seoDescription })}
      />
      <ServicesHero cmsSection={hero} />
      <ServiceCategoriesDirectory
        categories={categories}
        unavailable={unavailable}
        cmsSection={categoriesHeader}
      />
    </>
  );
}
