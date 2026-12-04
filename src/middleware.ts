import { NextResponse, type NextRequest } from 'next/server';
import {
  DJANGO_ACCESS_COOKIE,
  DJANGO_REFRESH_COOKIE,
  fetchDjangoAdminSession,
  isAdminHost,
} from '@/lib/auth/admin-api';

const PUBLIC_PROD_HOSTS = new Set([
  'takhleesbusiness.com',
  'www.takhleesbusiness.com',
]);

function withAdminHeaders(
  response: NextResponse,
  setCookies: string[] = []
): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  for (const cookie of setCookies) {
    response.headers.append('Set-Cookie', cookie);
  }
  return response;
}

function buildForwardedRequestHeaders(
  request: NextRequest,
  setCookies: string[]
): Headers | undefined {
  if (setCookies.length === 0) return undefined;

  const cookieMap = new Map<string, string>();
  for (const cookie of request.cookies.getAll()) {
    cookieMap.set(cookie.name, cookie.value);
  }
  for (const header of setCookies) {
    const firstPair = header.split(';')[0]?.trim();
    if (!firstPair) continue;
    const eqIndex = firstPair.indexOf('=');
    if (eqIndex <= 0) continue;
    const name = firstPair.slice(0, eqIndex).trim();
    const value = firstPair.slice(eqIndex + 1).trim();
    if (value) {
      cookieMap.set(name, value);
    } else {
      cookieMap.delete(name);
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(
    'cookie',
    Array.from(cookieMap.entries())
      .map(([name, value]) => `${name}=${value}`)
      .join('; ')
  );
  return requestHeaders;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hostHeader =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const hostname = hostHeader?.split(':')[0]?.trim().toLowerCase() ?? '';
  const onAdminHost = isAdminHost(hostHeader);
  const isDirectAdminPath =
    pathname === '/admin' || pathname.startsWith('/admin/');

  if (!onAdminHost && !isDirectAdminPath) {
    return NextResponse.next();
  }

  if (!onAdminHost && PUBLIC_PROD_HOSTS.has(hostname)) {
    const notFoundUrl = request.nextUrl.clone();
    notFoundUrl.pathname = '/not-found';
    return NextResponse.rewrite(notFoundUrl);
  }

  // Only hit Django /api/v1/accounts/me when an auth cookie is present
  const hasAuthCookie =
    request.cookies.has(DJANGO_ACCESS_COOKIE) ||
    request.cookies.has(DJANGO_REFRESH_COOKIE);

  const { user, setCookieHeaders } = hasAuthCookie
    ? await fetchDjangoAdminSession(request.headers.get('cookie'))
    : { user: null, setCookieHeaders: [] };

  const forwardedHeaders = buildForwardedRequestHeaders(request, setCookieHeaders);

  if (onAdminHost) {
    if (isDirectAdminPath) {
      const stripped = pathname.slice('/admin'.length) || '/';
      const cleanUrl = request.nextUrl.clone();
      cleanUrl.pathname = stripped;
      return withAdminHeaders(NextResponse.redirect(cleanUrl), setCookieHeaders);
    }

    if (pathname === '/login') {
      if (user) {
        const homeUrl = request.nextUrl.clone();
        homeUrl.pathname = '/';
        return withAdminHeaders(NextResponse.redirect(homeUrl), setCookieHeaders);
      }
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = '/admin/login';
      return withAdminHeaders(
        NextResponse.rewrite(
          rewriteUrl,
          forwardedHeaders ? { request: { headers: forwardedHeaders } } : undefined
        ),
        setCookieHeaders
      );
    }

    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = '/login';
      return withAdminHeaders(NextResponse.redirect(loginUrl));
    }

    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = pathname === '/' ? '/admin' : `/admin${pathname}`;
    return withAdminHeaders(
      NextResponse.rewrite(
        rewriteUrl,
        forwardedHeaders ? { request: { headers: forwardedHeaders } } : undefined
      ),
      setCookieHeaders
    );
  }

  // Local dev direct /admin* fallback
  if (pathname === '/admin/login') {
    if (user) {
      const adminHomeUrl = request.nextUrl.clone();
      adminHomeUrl.pathname = '/admin';
      return withAdminHeaders(NextResponse.redirect(adminHomeUrl), setCookieHeaders);
    }
    return withAdminHeaders(
      NextResponse.next(
        forwardedHeaders ? { request: { headers: forwardedHeaders } } : undefined
      ),
      setCookieHeaders
    );
  }

  if (!user) {
    const adminLoginUrl = request.nextUrl.clone();
    adminLoginUrl.pathname = '/admin/login';
    return withAdminHeaders(NextResponse.redirect(adminLoginUrl));
  }

  return withAdminHeaders(
    NextResponse.next(
      forwardedHeaders ? { request: { headers: forwardedHeaders } } : undefined
    ),
    setCookieHeaders
  );
}

export const config = {
  matcher: [
    '/((?!api/|_next/|images/|icons/|favicon\\.ico|sw\\.js|robots\\.txt|sitemap\\.xml).*)',
  ],
};
