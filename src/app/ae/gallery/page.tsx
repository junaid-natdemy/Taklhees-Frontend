import type { Metadata } from 'next';
import {
  GalleryExhibitionSection,
  GalleryHero,
} from '@/components/sections/gallery';
import { getPublicPageContent } from '@/lib/api/pages';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'The Takhlees Gallery | Moments That Shape Our Story',
  description:
    'Explore the Takhlees Gallery: scroll through our story and browse our asymmetrical editorial photography exhibition featuring team, programmes, achievements, and client partnerships.',
  alternates: {
    canonical: 'https://takhleesbusiness.com/ae/gallery',
  },
};

export default async function GalleryPage() {
  const cms = await getPublicPageContent('gallery');

  return (
    <>
      <GalleryHero cmsSection={cms?.sections?.hero} />
      <GalleryExhibitionSection cmsSection={cms?.sections?.exhibition_header} />
    </>
  );
}
