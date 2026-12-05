import type { Metadata } from 'next';
import {
  AboutHero,
  WhoWeAreSection,
  WhatSetsUsApartSection,
  OurStoryJourney,
  TrustRecognitionSection,
  UaeWithinReachSection,
} from '@/components/sections/about';

import { getPublicPageContent } from '@/lib/api/pages';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us | Takhlees Business UAE',
  description:
    'Empowering businesses and investors with comprehensive setup, PRO and documentation support across the UAE since 2010.',
  alternates: {
    canonical: 'https://takhleesbusiness.com/ae/about',
  },
};

export default async function AboutPage() {
  const cms = await getPublicPageContent('about');

  return (
    <>
      <AboutHero cmsSection={cms?.sections?.hero} />
      <WhoWeAreSection cmsSection={cms?.sections?.who_we_are} />
      <WhatSetsUsApartSection cmsSection={cms?.sections?.what_sets_us_apart} />
      <OurStoryJourney cmsSection={cms?.sections?.our_story} />
      <TrustRecognitionSection cmsSection={cms?.sections?.trust_recognition} />
      <UaeWithinReachSection cmsSection={cms?.sections?.uae_within_reach} />
    </>
  );
}
