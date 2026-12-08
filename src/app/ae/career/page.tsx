import type { Metadata } from 'next';
import { CareerHero } from '@/components/sections/career/career-hero';
import { CareerOpportunities } from '@/components/sections/career/career-opportunities';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getPublicJobOpenings } from '@/lib/api/careers';
import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildCareerJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

function deriveCareerSeo(cms: Awaited<ReturnType<typeof getPublicPageContent>>) {
  const hero = cms?.sections?.hero;
  const title = cmsText(hero, 'title', 'Build Your Career with Takhlees');
  const seoDescription = cmsText(
    hero,
    'subtitle',
    'Be part of a trusted UAE business consultancy that helps people and businesses succeed. Work with a passionate team, grow your skills, and create real impact.'
  );
  return { seoTitle: title, seoDescription };
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublicPageContent('career');
  const { seoTitle, seoDescription } = deriveCareerSeo(cms);

  return buildCmsMetadata({
    route: '/ae/career',
    title: seoTitle,
    description: seoDescription,
    image: '/images/career/career-office-skyline.webp',
    imageAlt: 'Modern Dubai corporate boardroom at Takhlees Business UAE',
    keywords: [
      'Careers at Takhlees Business',
      'PRO Executive Jobs UAE',
      'Typing Center Jobs Abu Dhabi',
      'UAE Corporate Services Careers',
    ],
  });
}

interface CareerPageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function CareerPage({ searchParams }: CareerPageProps) {
  const sp = await searchParams;
  const parsedPage = Number.parseInt(sp?.page ?? '1', 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [cms, jobsResponse] = await Promise.all([
    getPublicPageContent('career'),
    getPublicJobOpenings({
      ordering: '-published_at,-id',
      page: currentPage,
      page_size: 4,
    }),
  ]);
  const hero = cms?.sections?.hero;
  const opportunities = cms?.sections?.opportunities;
  const { seoTitle, seoDescription } = deriveCareerSeo(cms);

  return (
    <>
      <JsonLdScript data={buildCareerJsonLd({ seoTitle, seoDescription })} />

      {/* Section 01 — Career Hero */}
      <CareerHero cmsSection={hero} />

      {/* Section 02 — Current Career Opportunities */}
      <CareerOpportunities
        initialData={jobsResponse.data}
        initialPage={currentPage}
        cmsSection={opportunities}
      />
    </>
  );
}
