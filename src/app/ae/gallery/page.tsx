import type { Metadata } from 'next';
import {
  GalleryExhibitionSection,
  GalleryHero,
} from '@/components/sections/gallery';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildGalleryJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

function deriveGallerySeo(cms: Awaited<ReturnType<typeof getPublicPageContent>>) {
  const hero = cms?.sections?.hero;
  const heading = cmsText(hero, 'title', 'The Takhlees Gallery');
  const seoTitle =
    heading.toLowerCase().includes('gallery')
      ? `${heading} | Moments That Shape Our Story`
      : heading;
  const seoDescription = cmsText(
    hero,
    'subtitle',
    'Explore the Takhlees Gallery: scroll through our story and browse our asymmetrical editorial photography exhibition featuring team, programmes, achievements, and client partnerships.'
  );
  return { seoTitle, seoDescription };
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublicPageContent('gallery');
  const { seoTitle, seoDescription } = deriveGallerySeo(cms);

  return buildCmsMetadata({
    route: '/ae/gallery',
    title: seoTitle,
    description: seoDescription,
    keywords: [
      'Takhlees Gallery',
      'Takhlees Business Events UAE',
      'UAE Corporate Community Milestones',
      'Takhlees Team Achievements',
    ],
  });
}

export default async function GalleryPage() {
  const cms = await getPublicPageContent('gallery');
  const { seoTitle, seoDescription } = deriveGallerySeo(cms);

  return (
    <>
      <JsonLdScript data={buildGalleryJsonLd({ seoTitle, seoDescription })} />
      <GalleryHero cmsSection={cms?.sections?.hero} />
      <GalleryExhibitionSection cmsSection={cms?.sections?.exhibition_header} />
    </>
  );
}
