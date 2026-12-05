import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  const cms = await getPublicPageContent('services');
  const hero = cms?.sections?.hero;

  return (
    <div className="container mx-auto px-4 py-16 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-4 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-[#00843D] dark:text-[#2EB04B]">
          {cmsText(hero, 'eyebrow', 'Our Services')}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white">
          {cmsText(hero, 'title', 'Corporate Services & Certifications')}
        </h1>
        <p className="text-neutral-600 dark:text-neutral-300">
          {cmsText(
            hero,
            'subtitle',
            'ICV Certification, ISO Certification, Trade Mark Registration, and complete UAE government clearing.'
          )}
        </p>
      </div>
    </div>
  );
}
