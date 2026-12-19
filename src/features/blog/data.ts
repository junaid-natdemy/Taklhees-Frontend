import { isDemoMode } from '@/lib/demo/config';
import { DEMO_BLOG_ARTICLES } from '@/lib/demo/content-demo';
import type { BlogArticle, PaginatedBlogResult } from './types';

export const JOURNAL_PAGE_SIZE = 3;
export const LANDING_JOURNAL_LIMIT = 9;

export function paginateBlogArticles(
  articles: readonly BlogArticle[],
  page: number,
  pageSize: number = JOURNAL_PAGE_SIZE
): PaginatedBlogResult {
  const totalItems = articles.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.max(1, Math.min(totalPages, page));
  const start = (currentPage - 1) * pageSize;
  const items = articles.slice(start, start + pageSize);

  return {
    items,
    featured: items[0] ?? null,
    supporting: items.slice(1),
    currentPage,
    totalPages,
    totalItems,
    hasPrevious: currentPage > 1,
    hasNext: currentPage < totalPages,
  };
}

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(
    /\/+$/,
    ''
  );

async function fetchBlogList(
  includeUnlisted: boolean,
  homeOnly: boolean = false
): Promise<BlogArticle[]> {
  if (isDemoMode()) {
    return homeOnly
      ? DEMO_BLOG_ARTICLES.filter((a) => a.isFeatured !== false)
      : DEMO_BLOG_ARTICLES;
  }
  const params = new URLSearchParams();
  if (includeUnlisted) params.set('include_unlisted', '1');
  if (homeOnly) params.set('home', '1');
  const qs = params.toString() ? `?${params.toString()}` : '';
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/blog/articles/${qs}`, {
      next: { tags: ['blog'], revalidate: 300 },
    });
    if (!res.ok) {
      return [];
    }
    const response = (await res.json()) as
      | { results?: BlogArticle[] }
      | BlogArticle[];

    if (Array.isArray(response)) {
      return response;
    }
    if (Array.isArray(response.results)) {
      return response.results;
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Fetches published UAE corporate journal articles visible on /ae/blog UI
 * with Next.js tag-based ISR caching (`tags: ['blog']`).
 */
export async function getBlogArticles(): Promise<BlogArticle[]> {
  return fetchBlogList(false);
}

/**
 * Fetches all published articles including SEO-only (unlisted) articles
 * for sitemap.xml generation and direct static route params.
 */
export async function getAllSitemapBlogArticles(): Promise<BlogArticle[]> {
  return fetchBlogList(true);
}

/**
 * Returns the curated latest articles for the landing-page journal showcase
 * (capped at 6 latest articles so pagination stays concise and fast).
 */
export async function getLandingBlogArticles(
  limit: number = LANDING_JOURNAL_LIMIT
): Promise<BlogArticle[]> {
  const articles = await fetchBlogList(false, true);
  return articles.slice(0, Math.max(0, limit));
}

export async function getBlogArticleBySlug(
  slug: string
): Promise<BlogArticle | null> {
  if (isDemoMode()) {
    return DEMO_BLOG_ARTICLES.find((a) => a.slug === slug) ?? null;
  }
  try {
    const res = await fetch(
      `${getDjangoOrigin()}/api/v1/blog/articles/${encodeURIComponent(slug)}/`,
      {
        next: { tags: ['blog', `blog-${slug}`], revalidate: 300 },
      }
    );
    if (!res.ok) return null;
    return (await res.json()) as BlogArticle;
  } catch {
    return null;
  }
}
