import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import {
  DJANGO_ACCESS_COOKIE,
  DJANGO_REFRESH_COOKIE,
  fetchDjangoAdminSession,
} from '@/lib/auth/admin-api';

const PAGE_ROUTE_MAP: Record<string, string> = {
  home: '/ae',
  about: '/ae/about',
  services: '/ae/services',
  branches: '/ae/branches',
  gallery: '/ae/gallery',
  career: '/ae/career',
  blog: '/ae/blog',
  contact: '/ae/contact',
};

export async function POST(request: NextRequest) {
  const hasSessionCookie =
    request.cookies.has(DJANGO_ACCESS_COOKIE) ||
    request.cookies.has(DJANGO_REFRESH_COOKIE);

  if (!hasSessionCookie) {
    return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 });
  }

  const { user } = await fetchDjangoAdminSession(request.headers.get('cookie'));
  if (!user || !user.is_staff) {
    return NextResponse.json({ detail: 'Unauthorized' }, { status: 401 });
  }

  let slug = '';
  try {
    const body = (await request.json()) as { slug?: unknown };
    slug =
      typeof body.slug === 'string' && body.slug.length <= 40 ? body.slug : '';
  } catch {
    slug = '';
  }

  revalidateTag('pages-cms');
  revalidateTag('testimonials');
  revalidateTag('services');
  revalidateTag('careers');
  if (slug && Object.prototype.hasOwnProperty.call(PAGE_ROUTE_MAP, slug)) {
    revalidateTag(`pages-cms-${slug}`);
    revalidatePath(PAGE_ROUTE_MAP[slug]);
  } else {
    Object.values(PAGE_ROUTE_MAP).forEach((route) => revalidatePath(route));
  }
  revalidatePath('/ae/services/[slug]', 'page');
  revalidatePath('/ae/services/[slug]/[serviceSlug]', 'page');
  revalidatePath('/ae/career/[slug]', 'page');
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ revalidated: true });
}
