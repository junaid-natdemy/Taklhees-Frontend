import type { Metadata } from 'next';
import { UAEHero } from '@/components/sections/uae-hero';
import { ImpactSection } from '@/components/sections/impact/impact-section';
import { EditorialShowcaseSection } from '@/components/sections/editorial-showcase/editorial-showcase-section';
import { ServicesSection } from '@/components/sections/services/services-section';
import { HowItWorksSection } from '@/components/sections/how-it-works/how-it-works-section';
import { ConsultationPartnersSection } from '@/components/sections/consultation/consultation-partners-section';
import { TestimonialsSection } from '@/components/sections/testimonials/testimonials-section';
import { LeadershipInsightsSection } from '@/components/sections/leadership/leadership-insights-section';
import { BlogShowcaseSection } from '@/components/sections/blog/blog-showcase-section';
import { FaqSection } from '@/components/sections/faq/faq-section';
import { FAQ_ITEMS, type FaqItem } from '@/components/sections/faq/faq-data';
import { ContactSection } from '@/components/sections/contact/contact-section';
import { BusinessBriefingSection } from '@/components/sections/newsletter/business-briefing-section';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getLandingBlogArticles } from '@/features/blog/data';
import { getPublicFaqsData } from '@/lib/api/faqs';
import {
  getPublicDriftWallCards,
  getPublicPageContent,
} from '@/lib/api/pages';
import { getPublicFeaturedServices } from '@/lib/api/services';
import { getPublicTestimonials } from '@/lib/api/testimonials';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildHomeJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

function deriveHomeSeo(cms: Awaited<ReturnType<typeof getPublicPageContent>>) {
  const hero = cms?.sections?.hero;
  const headline = cmsText(hero, 'headline', 'Your Trusted Business Partner in UAE.');
  const subtitle = cmsText(
    hero,
    'subtitle',
    'Simplify UAE business setup, PRO services, trade licence renewal, family visas, DOH licensing, and VAT filing in Abu Dhabi & Dubai with Takhlees Business.'
  );
  const seoTitle =
    headline.toLowerCase().includes('your trusted business partner')
      ? 'Takhlees Business | Typing Center Abu Dhabi, PRO Services & Business Setup UAE'
      : headline.replace(/\.+$/, '');
  return { seoTitle, seoDescription: subtitle };
}

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getPublicPageContent('home');
  const { seoTitle, seoDescription } = deriveHomeSeo(cms);

  return {
    ...buildCmsMetadata({
      route: '/ae',
      title: seoTitle,
      description: seoDescription,
      noTemplate: true,
      keywords: [
        'Takhlees Typing Center',
        'Typing Center Abu Dhabi',
        'Best Typing Center in Abu Dhabi',
        'Typing Center Near Me',
        'Business Setup in UAE',
        'PRO Services Abu Dhabi',
        'Takhlees Transactions and Typing',
        'Authorized Tasheel & Tawjeeh Center Abu Dhabi',
        'Amer Center & Visa Typing UAE',
        'UAE Golden Visa Services',
        'DOH Licensing & Engineering License Abu Dhabi',
        'ADMCC CCTV Permit Abu Dhabi',
        'ILOE Fine Removal & VAT UAE',
      ],
    }),
    alternates: {
      canonical: 'https://takhleesbusiness.com/ae',
      languages: {
        'en-AE': 'https://takhleesbusiness.com/ae',
        'en-IN': 'https://takhleesbusiness.com/in',
        'x-default': 'https://takhleesbusiness.com/ae',
      },
    },
  };
}

export default async function UAEPage() {
  const [
    articles,
    cms,
    testimonialsResult,
    driftWallItems,
    featuredServices,
    publicFaqs,
  ] = await Promise.all([
    getLandingBlogArticles(),
    getPublicPageContent('home'),
    getPublicTestimonials('UAE'),
    getPublicDriftWallCards(),
    getPublicFeaturedServices(),
    getPublicFaqsData(),
  ]);
  const { seoTitle, seoDescription } = deriveHomeSeo(cms);
  const seoFaqItems: readonly FaqItem[] =
    publicFaqs && publicFaqs.items.length > 0
      ? publicFaqs.items.map((item) => ({
          id: item.id,
          category: item.category as FaqItem['category'],
          question: item.question,
          answer: item.answer,
        }))
      : FAQ_ITEMS;

  return (
    <>
      <JsonLdScript
        data={buildHomeJsonLd({
          cms,
          seoTitle: `${seoTitle} | Takhlees Business`,
          seoDescription,
          faqItems: seoFaqItems,
        })}
      />
      <UAEHero
        cmsSection={cms?.sections?.hero}
        driftWallItems={driftWallItems}
      />
      <ImpactSection cmsSection={cms?.sections?.impact} />
      <EditorialShowcaseSection cmsSection={cms?.sections?.editorial_showcase} />
      <ServicesSection
        cmsSection={cms?.sections?.services_header}
        featuredServices={featuredServices}
      />
      <HowItWorksSection cmsSection={cms?.sections?.how_it_works} />
      <ConsultationPartnersSection cmsSection={cms?.sections?.consultation_partners} />
      <TestimonialsSection
        cmsSection={cms?.sections?.testimonials_header}
        testimonials={testimonialsResult.testimonials}
        unavailable={testimonialsResult.unavailable}
      />
      <LeadershipInsightsSection cmsSection={cms?.sections?.leadership_insights} />
      <BlogShowcaseSection articles={articles} cmsSection={cms?.sections?.blog_header} />
      <FaqSection cmsSection={cms?.sections?.faq} faqData={publicFaqs} />
      <ContactSection cmsSection={cms?.sections?.contact} />
      <BusinessBriefingSection cmsSection={cms?.sections?.business_briefing} />
    </>
  );
}
