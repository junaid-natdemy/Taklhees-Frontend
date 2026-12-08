import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import {
  DJANGO_ACCESS_COOKIE,
  DJANGO_REFRESH_COOKIE,
  fetchDjangoAdminSession,
} from '@/lib/auth/admin-api';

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

  revalidateTag('services');
  revalidatePath('/ae/services');
  revalidatePath('/ae/services/[slug]', 'page');
  revalidatePath('/ae/services/[slug]/[serviceSlug]', 'page');
  revalidatePath('/sitemap.xml');

  return NextResponse.json({ revalidated: true });
}
