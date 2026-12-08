import type { Metadata } from 'next';
import { ContactHero } from '@/components/sections/contact/contact-hero';
import { ContactSection } from '@/components/sections/contact/contact-section';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildContactJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

function deriveContactSeo(cms: Awaited<ReturnType<typeof getPublicPageContent>>) {
  const hero = cms?.sections?.hero;
  const details = cms?.sections?.contact_details;
  const seoTitle = 'Contact Us — UAE Business Setup & PRO Advisory';
  const seoDescription = cmsText(
    hero,
    'subtitle',
    cmsText(
      details,
      'subtitle',
      'Get in touch with Takhlees Business for UAE business setup, corporate PRO services, document clearance, and visa assistance.'
    )
  );
  return { seoTitle, seoDescription };
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublicPageContent('contact');
  const { seoTitle, seoDescription } = deriveContactSeo(cms);

  return buildCmsMetadata({
    route: '/ae/contact',
    title: seoTitle,
    description: seoDescription,
    image: '/images/contact/uae-architectural-gateway.webp',
    imageAlt: 'Contact Takhlees Business UAE corporate consultants',
    keywords: [
      'Contact Takhlees Business',
      'Takhlees Business Consultancy Office M03 Abu Dhabi',
      'UAE Business Setup Consultation +971 56 909 0021',
      'PRO Services Abu Dhabi Contact',
      'Al Ain Al Dhafra Fujairah Typing Center Contact',
    ],
  });
}

export default async function ContactPage() {
  const cms = await getPublicPageContent('contact');
  const { seoTitle, seoDescription } = deriveContactSeo(cms);

  return (
    <>
      <JsonLdScript
        data={buildContactJsonLd({ cms, seoTitle, seoDescription })}
      />
      <ContactHero cmsSection={cms?.sections?.hero} />
      <ContactSection
        eyebrowLabel={cmsText(
          cms?.sections?.contact_details,
          'eyebrow',
          '02 / ENQUIRE'
        )}
        cmsSection={cms?.sections?.contact_details}
      />
    </>
  );
}
