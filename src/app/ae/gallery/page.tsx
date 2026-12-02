import type { Metadata } from 'next';
import {
  GalleryExhibitionSection,
  GalleryHero,
} from '@/components/sections/gallery';

export const metadata: Metadata = {
  title: 'The Takhlees Gallery | Moments That Shape Our Story',
  description:
    'Explore the Takhlees Gallery: scroll through our story and browse our asymmetrical editorial photography exhibition featuring team, programmes, achievements, and client partnerships.',
  alternates: {
    canonical: 'https://takhleesbusiness.com/ae/gallery',
  },
};

export default function GalleryPage() {
  return (
    <>
      <GalleryHero />
      <GalleryExhibitionSection />
    </>
  );
}
