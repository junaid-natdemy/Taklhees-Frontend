export const DJANGO_ACCESS_COOKIE = 'takhlees_access_token';
export const DJANGO_REFRESH_COOKIE = 'takhlees_refresh_token';

export interface DjangoAdminUser {
  id: number;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_superuser: boolean;
}

export function getDjangoOrigin(): string {
  return (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(
    /\/+$/,
    ''
  );
}

export function isAdminHost(hostHeader: string | null | undefined): boolean {
  if (!hostHeader) return false;
  const hostname = hostHeader.split(':')[0]?.trim().toLowerCase() ?? '';
  if (!hostname) return false;

  const configuredHost =
    process.env.NEXT_PUBLIC_ADMIN_HOST?.split(':')[0]?.trim().toLowerCase() ?? '';

  return (
    hostname === 'admin.takhleesbusiness.com' ||
    hostname === 'admin.localhost' ||
    (configuredHost.length > 0 && hostname === configuredHost)
  );
}

/**
 * Verifies an active SimpleJWT session directly against Django's /api/v1/accounts/me endpoint.
 * Zero auth secrets or token parsing live in Next.js.
 */
export async function fetchDjangoAdminSession(
  cookieHeader: string | null
): Promise<{
  user: DjangoAdminUser | null;
  setCookieHeaders: string[];
}> {
  if (!cookieHeader) {
    return { user: null, setCookieHeaders: [] };
  }

  const origin = getDjangoOrigin();

  try {
    const meRes = await fetch(`${origin}/api/v1/accounts/me`, {
      method: 'GET',
      headers: {
        Cookie: cookieHeader,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (meRes.ok) {
      const data = (await meRes.json()) as { user?: DjangoAdminUser };
      return { user: data.user ?? null, setCookieHeaders: [] };
    }

    // If access token expired but refresh token cookie exists, rotate via Django
    if (
      (meRes.status === 401 || meRes.status === 403) &&
      cookieHeader.includes(`${DJANGO_REFRESH_COOKIE}=`)
    ) {
      const refreshRes = await fetch(`${origin}/api/v1/accounts/refresh`, {
        method: 'POST',
        headers: {
          Cookie: cookieHeader,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({}),
        cache: 'no-store',
      });

      if (refreshRes.ok) {
        const setCookieHeaders =
          typeof refreshRes.headers.getSetCookie === 'function'
            ? refreshRes.headers.getSetCookie()
            : [];
        const refreshData = (await refreshRes.json()) as { access?: string };
        if (refreshData.access) {
          const retryMe = await fetch(`${origin}/api/v1/accounts/me`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${refreshData.access}`,
              Accept: 'application/json',
            },
            cache: 'no-store',
          });
          if (retryMe.ok) {
            const meData = (await retryMe.json()) as { user?: DjangoAdminUser };
            return { user: meData.user ?? null, setCookieHeaders };
          }
        }
      }
    }
  } catch {
    return { user: null, setCookieHeaders: [] };
  }

  return { user: null, setCookieHeaders: [] };
}
