import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';

export const dynamic = 'force-dynamic';

export default async function CareerPage() {
  const cms = await getPublicPageContent('career');
  const hero = cms?.sections?.hero;

  return (
    <div className="container mx-auto px-4 py-16 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-4 text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-[#00843D] dark:text-[#2EB04B]">
          {cmsText(hero, 'eyebrow', 'Join Us')}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white">
          {cmsText(hero, 'title', 'Career Opportunities')}
        </h1>
        <p className="text-neutral-600 dark:text-neutral-300">
          {cmsText(
            hero,
            'subtitle',
            "Grow your career with the UAE's premier business clearance and corporate advisory team."
          )}
        </p>
      </div>
    </div>
  );
}
