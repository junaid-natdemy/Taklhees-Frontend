import type { Metadata } from 'next';
import { getBlogArticles } from '@/features/blog/data';
import { BlogPageClient } from '@/components/sections/blog/blog-page-client';

export const metadata: Metadata = {
  title: 'UAE Business & Visa Blog | Takhlees Journal',
  description:
    'Expert articles, regulation updates, ADMCC CCTV permits, DOH licensing, and UAE business setup compliance guides from Takhlees Business.',
};

export default async function BlogPage() {
  const articles = await getBlogArticles();

  return <BlogPageClient articles={articles} />;
}
