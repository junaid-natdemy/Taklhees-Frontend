import type { Metadata } from 'next';
import { getBlogArticles } from '@/features/blog/data';
import { BlogPageClient } from '@/components/sections/blog/blog-page-client';
import { getPublicPageContent } from '@/lib/api/pages';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'UAE Business & Visa Blog | Takhlees Journal',
  description:
    'Expert articles, regulation updates, ADMCC CCTV permits, DOH licensing, and UAE business setup compliance guides from Takhlees Business.',
};

export default async function BlogPage() {
  const [articles, cms] = await Promise.all([
    getBlogArticles(),
    getPublicPageContent('blog'),
  ]);

  return (
    <BlogPageClient
      articles={articles}
      heroSection={cms?.sections?.hero}
      featuredSection={cms?.sections?.featured_insights}
      archiveSection={cms?.sections?.journal_archive}
    />
  );
}
