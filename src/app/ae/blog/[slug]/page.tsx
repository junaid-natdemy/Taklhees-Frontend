import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAllSitemapBlogArticles,
  getBlogArticleBySlug,
} from '@/features/blog/data';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildBlogArticleJsonLd } from '@/lib/seo/structured-data';
import {
  extractArticleHeadings,
  getNormalizedArticleBlocks,
} from '@/features/blog/content-parser';
import { ArticleAuthorAndShare } from '@/components/sections/blog/detail/article-author-share';
import { ArticleBodyWithToc } from '@/components/sections/blog/detail/article-body-with-toc';
import { ArticleConclusion } from '@/components/sections/blog/detail/article-conclusion';
import { ArticleConsultationCTA } from '@/components/sections/blog/detail/article-consultation-cta';
import { ArticleContentRenderer } from '@/components/sections/blog/detail/article-content-renderer';
import { ArticleEditorialHero } from '@/components/sections/blog/detail/article-editorial-hero';
import { ArticleExecutiveOverview } from '@/components/sections/blog/detail/article-executive-overview';
import { ArticleTableOfContents } from '@/components/sections/blog/detail/article-table-of-contents';

export async function generateStaticParams() {
  const articles = await getAllSitemapBlogArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getBlogArticleBySlug(slug);
  if (!article) {
    return {
      title: 'Article Not Found | Takhlees Journal',
      robots: { index: false, follow: false },
    };
  }

  return buildCmsMetadata({
    route: `/ae/blog/${article.slug}`,
    title: `${article.title} | Takhlees Journal`,
    description: article.excerpt,
    image: article.image,
    imageAlt: article.imageAlt,
    ogType: 'article',
    noTemplate: true,
    keywords: [article.category, article.title, 'Takhlees Business UAE'],
  });
}

export default async function BlogArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getBlogArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const tocItems = extractArticleHeadings(article);
  const blocks = getNormalizedArticleBlocks(article);
  const hasToc = tocItems.length > 0;

  return (
    <>
      <JsonLdScript data={buildBlogArticleJsonLd(article)} />
      <article className="relative bg-[#F7F5F0] transition-colors duration-300 [contain:layout_style] dark:bg-[#080909]">
      <ArticleEditorialHero article={article} />

      {/* Atmospheric Editorial Canvas (Ambient Emerald & Champagne Glows + Subtle Margin Curves) */}
      <div className="relative overflow-x-clip pb-10 sm:pb-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
        >
          <div className="absolute -top-24 -left-36 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(20,103,54,0.065)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(0,168,90,0.09)_0%,transparent_70%)]" />
          <div className="absolute top-[36%] -right-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle_at_center,rgba(201,164,92,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(229,193,88,0.06)_0%,transparent_70%)]" />
          <div className="absolute bottom-10 left-[12%] h-[460px] w-[680px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(20,103,54,0.05)_0%,rgba(201,164,92,0.05)_48%,transparent_75%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(0,168,90,0.07)_0%,transparent_72%)]" />

          <svg
            viewBox="0 0 1440 1200"
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 h-full w-full opacity-40 dark:opacity-25"
          >
            <defs>
              <linearGradient id="article-canvas-arc" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#146736" stopOpacity="0.14" />
                <stop offset="50%" stopColor="#C9A45C" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.06" />
              </linearGradient>
            </defs>
            <path
              d="M -80 180 C 120 340, 80 620, -60 880"
              stroke="url(#article-canvas-arc)"
              strokeWidth="1.2"
            />
            <path
              d="M 1500 220 C 1320 420, 1360 760, 1520 1040"
              stroke="url(#article-canvas-arc)"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <div className="relative z-10">
          {/* Section 02 & 03: Centered 1040px Closed -> Left 840px + Sticky 260px Right TOC When Opened */}
          <ArticleBodyWithToc tocItems={tocItems}>
            <ArticleExecutiveOverview article={article} />

            {/* Mobile & Tablet Collapsible TOC (follows overview) */}
            {hasToc && (
              <div className="mt-8 lg:hidden">
                <ArticleTableOfContents items={tocItems} variant="mobile" />
              </div>
            )}

            {/* Section 03: Dynamic Main Article Content */}
            {blocks.length > 0 && (
              <div
                id="article-section-03"
                className="mt-10 border-t border-[#C9A45C]/30 pt-8 dark:border-[#C9A45C]/20"
              >
                <ArticleContentRenderer blocks={blocks} />
              </div>
            )}
          </ArticleBodyWithToc>

          {/* Section 04: Conclusion, Consultation CTA & Author/Sharing */}
          <div
            id="article-section-04"
            className="mx-auto mt-8 w-full max-w-[1220px] space-y-5 px-5 sm:space-y-6 sm:px-6 lg:px-8"
          >
            <ArticleConclusion article={article} />
            <ArticleConsultationCTA />
            <ArticleAuthorAndShare article={article} />
          </div>
        </div>
      </div>

      {/* Takhlees Logo-Theme Bottom Wave Transition into Footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 -mb-[2px] w-full overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          fill="none"
          className="block h-[28px] w-full sm:h-[36px]"
        >
          <defs>
            <linearGradient id="article-footer-wave-back" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#146736" stopOpacity="0.18" />
              <stop offset="50%" stopColor="#C5A36A" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#C2242B" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="article-footer-wave-front" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#052B23" />
              <stop offset="46%" stopColor="#073D30" />
              <stop offset="78%" stopColor="#146736" />
              <stop offset="100%" stopColor="#8A1A20" />
            </linearGradient>
            <linearGradient id="article-footer-wave-rim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2EB04B" stopOpacity="0.5" />
              <stop offset="44%" stopColor="#F5DDA0" stopOpacity="0.9" />
              <stop offset="76%" stopColor="#E5C158" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#E0313A" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          <path
            d="M0 16 C 320 2, 700 32, 1100 10 C 1280 2, 1380 12, 1440 18 L 1440 48 L 0 48 Z"
            fill="url(#article-footer-wave-back)"
          />
          <path
            d="M0 24 C 360 10, 740 36, 1140 18 C 1300 10, 1390 20, 1440 26 L 1440 48 L 0 48 Z"
            fill="url(#article-footer-wave-front)"
          />
          <path
            d="M0 24 C 360 10, 740 36, 1140 18 C 1300 10, 1390 20, 1440 26"
            stroke="url(#article-footer-wave-rim)"
            strokeWidth="1.4"
          />
        </svg>
      </div>
    </article>
    </>
  );
}
