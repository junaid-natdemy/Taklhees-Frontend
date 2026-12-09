import type { MetadataRoute } from 'next';
import { getAllSitemapBlogArticles } from '@/features/blog/data';
import { getPublicBranches } from '@/lib/api/branches';
import { getPublicJobOpenings } from '@/lib/api/careers';
import { getPublicPageContent } from '@/lib/api/pages';
import {
  getPublicServiceCategories,
  getPublicServiceCategory,
} from '@/lib/api/services';

const BASE_URL = 'https://takhleesbusiness.com';

const CMS_STATIC_PAGES: Array<{
  slug: string;
  route: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}> = [
  { slug: 'home', route: '/ae', changeFrequency: 'weekly', priority: 1.0 },
  { slug: 'services', route: '/ae/services', changeFrequency: 'weekly', priority: 0.9 },
  { slug: 'branches', route: '/ae/branches', changeFrequency: 'weekly', priority: 0.9 },
  { slug: 'about', route: '/ae/about', changeFrequency: 'monthly', priority: 0.85 },
  { slug: 'blog', route: '/ae/blog', changeFrequency: 'weekly', priority: 0.85 },
  { slug: 'contact', route: '/ae/contact', changeFrequency: 'monthly', priority: 0.8 },
  { slug: 'career', route: '/ae/career', changeFrequency: 'monthly', priority: 0.7 },
  { slug: 'gallery', route: '/ae/gallery', changeFrequency: 'monthly', priority: 0.65 },
];

function parseDateOrNow(iso: string | null | undefined, fallback: Date): Date {
  if (!iso) return fallback;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [articles, { branches }, { categories }, jobsRes, cmsPages] = await Promise.all([
    getAllSitemapBlogArticles(),
    getPublicBranches(),
    getPublicServiceCategories(),
    getPublicJobOpenings({ page_size: 50 }),
    Promise.all(CMS_STATIC_PAGES.map((item) => getPublicPageContent(item.slug))),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    ...CMS_STATIC_PAGES.map((entry, idx) => ({
      url: `${BASE_URL}${entry.route}`,
      lastModified: parseDateOrNow(cmsPages[idx]?.updated_at, now),
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })),
    {
      url: `${BASE_URL}/in`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];

  const categoryDetails = await Promise.all(
    categories.map((cat) => getPublicServiceCategory(cat.slug))
  );

  const serviceCategoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${BASE_URL}/ae/services/${cat.slug}`,
    lastModified: parseDateOrNow(cat.updated_at, now),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const serviceItemRoutes: MetadataRoute.Sitemap = categoryDetails.flatMap(
    ({ category }) =>
      category
        ? category.services.map((service) => ({
            url: `${BASE_URL}/ae/services/${category.slug}/${service.slug}`,
            lastModified: parseDateOrNow(service.updated_at, now),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
          }))
        : []
  );

  const branchRoutes: MetadataRoute.Sitemap = branches.map((branch) => ({
    url: `${BASE_URL}/ae/branches/${branch.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: branch.is_featured ? 0.85 : 0.78,
  }));

  const blogRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${BASE_URL}/ae/blog/${article.slug}`,
    lastModified: new Date(article.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.72,
  }));

  const careerJobRoutes: MetadataRoute.Sitemap = jobsRes.data.results.map(
    (job) => ({
      url: `${BASE_URL}/ae/career/${job.slug}`,
      lastModified: parseDateOrNow(job.published_at, now),
      changeFrequency: 'weekly',
      priority: job.is_featured ? 0.78 : 0.72,
    })
  );

  return [
    ...staticRoutes,
    ...serviceCategoryRoutes,
    ...serviceItemRoutes,
    ...branchRoutes,
    ...blogRoutes,
    ...careerJobRoutes,
  ];
}
