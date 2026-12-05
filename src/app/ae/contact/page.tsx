import type { Metadata } from 'next';
import { ContactHero } from '@/components/sections/contact/contact-hero';
import { ContactSection } from '@/components/sections/contact/contact-section';
import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with Takhlees Business for UAE business setup, corporate PRO services, document clearance, and visa assistance.',
};

export default async function ContactPage() {
  const cms = await getPublicPageContent('contact');

  return (
    <>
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
