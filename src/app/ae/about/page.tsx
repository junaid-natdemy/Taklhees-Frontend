import type { Metadata } from 'next';
import {
  AboutHero,
  WhoWeAreSection,
  WhatSetsUsApartSection,
  OurStoryJourney,
  TrustRecognitionSection,
  UaeWithinReachSection,
} from '@/components/sections/about';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getPublicPageContent } from '@/lib/api/pages';
import { getPublicTrustData } from '@/lib/api/trust';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildAboutJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

function deriveAboutSeo(cms: Awaited<ReturnType<typeof getPublicPageContent>>) {
  const hero = cms?.sections?.hero;
  const whoWeAre = cms?.sections?.who_we_are;
  const seoTitle = 'About Us — Takhlees Transactions & PRO Network Since 2010';
  const seoDescription = cmsText(
    hero,
    'subtitle',
    cmsText(
      whoWeAre,
      'body',
      'Established in 2010, Takhlees Transactions and Typing SPC - LLC operates 22 UAE branches across Abu Dhabi, Al Ain, Al Dhafra, and Fujairah with MOHRE Tasheel, Tawjeeh, and corporate PRO excellence.'
    )
  );
  return { seoTitle, seoDescription };
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublicPageContent('about');
  const { seoTitle, seoDescription } = deriveAboutSeo(cms);

  return buildCmsMetadata({
    route: '/ae/about',
    title: seoTitle,
    description: seoDescription,
    image: '/images/about/dubai-arch-golden-hour.webp',
    imageAlt: 'About Takhlees Business — UAE corporate advisory and PRO pioneers',
    keywords: [
      'About Takhlees Business',
      'Takhlees Transactions and Typing SPC LLC',
      'Sadique Manalaya CEO Takhlees',
      'Ramshad Ashraf MD Takhlees',
      'UAE Authorized Tasheel & Tawjeeh Center',
      'Business Setup Abu Dhabi Since 2010',
    ],
  });
}

export default async function AboutPage() {
  const [cms, trustData] = await Promise.all([
    getPublicPageContent('about'),
    getPublicTrustData(),
  ]);
  const { seoTitle, seoDescription } = deriveAboutSeo(cms);

  return (
    <>
      <JsonLdScript
        data={buildAboutJsonLd({ cms, seoTitle, seoDescription })}
      />
      <AboutHero cmsSection={cms?.sections?.hero} />
      <WhoWeAreSection cmsSection={cms?.sections?.who_we_are} />
      <WhatSetsUsApartSection cmsSection={cms?.sections?.what_sets_us_apart} />
      <OurStoryJourney cmsSection={cms?.sections?.our_story} />
      <TrustRecognitionSection
        cmsSection={cms?.sections?.trust_recognition}
        trustData={trustData}
      />
      <UaeWithinReachSection cmsSection={cms?.sections?.uae_within_reach} />
    </>
  );
}
