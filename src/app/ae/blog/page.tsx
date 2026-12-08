import type { Metadata } from 'next';
import { getBlogArticles } from '@/features/blog/data';
import { BlogPageClient } from '@/components/sections/blog/blog-page-client';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getPublicPageContent } from '@/lib/api/pages';
import { cmsText } from '@/lib/cms/section-helpers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildBlogIndexJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

function deriveBlogSeo(cms: Awaited<ReturnType<typeof getPublicPageContent>>) {
  const hero = cms?.sections?.hero;
  const seoTitle = 'UAE Business Setup, PRO & Visa Journal';
  const seoDescription = cmsText(
    hero,
    'subtitle',
    'Expert articles, regulation updates, ADMCC CCTV permits, DOH licensing, and UAE business setup compliance guides from Takhlees Business.'
  );
  return { seoTitle, seoDescription };
}

interface BlogPageProps {
  searchParams: Promise<{ page?: string }>;
}

function parsePositivePage(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? '1', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export async function generateMetadata({
  searchParams,
}: BlogPageProps): Promise<Metadata> {
  const [cms, resolvedSearch] = await Promise.all([
    getPublicPageContent('blog'),
    searchParams,
  ]);
  const { seoTitle, seoDescription } = deriveBlogSeo(cms);
  const currentPage = parsePositivePage(resolvedSearch?.page);

  return buildCmsMetadata({
    route: currentPage > 1 ? `/ae/blog?page=${currentPage}` : '/ae/blog',
    title: currentPage > 1 ? `${seoTitle} (Page ${currentPage})` : seoTitle,
    description: seoDescription,
    keywords: [
      'UAE Business Setup Blog',
      'ADMCC CCTV Permit Guide',
      'DOH Healthcare Licensing Abu Dhabi',
      'UAE Trade Licence Renewal Guide',
      'Takhlees Journal',
    ],
  });
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const [articles, cms, resolvedSearch] = await Promise.all([
    getBlogArticles(),
    getPublicPageContent('blog'),
    searchParams,
  ]);
  const { seoTitle, seoDescription } = deriveBlogSeo(cms);
  const initialPage = parsePositivePage(resolvedSearch?.page);

  return (
    <>
      <JsonLdScript
        data={buildBlogIndexJsonLd({ articles, seoTitle, seoDescription })}
      />
      <BlogPageClient
        articles={articles}
        initialPage={initialPage}
        heroSection={cms?.sections?.hero}
        featuredSection={cms?.sections?.featured_insights}
        archiveSection={cms?.sections?.journal_archive}
      />
    </>
  );
}
