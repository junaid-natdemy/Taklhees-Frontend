import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import {
  DJANGO_ACCESS_COOKIE,
  DJANGO_REFRESH_COOKIE,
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

  let slug = '';
  try {
    const body = (await request.json()) as { slug?: string };
    slug = typeof body.slug === 'string' ? body.slug : '';
  } catch {
    slug = '';
  }

  revalidateTag('pages-cms');
  revalidateTag('testimonials');
  if (slug && PAGE_ROUTE_MAP[slug]) {
    revalidateTag(`pages-cms-${slug}`);
    revalidatePath(PAGE_ROUTE_MAP[slug]);
  } else {
    Object.values(PAGE_ROUTE_MAP).forEach((route) => revalidatePath(route));
  }

  return NextResponse.json({ revalidated: true });
}
