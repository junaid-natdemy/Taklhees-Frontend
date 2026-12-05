import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';
import { PageSectionEditor } from '@/components/admin/content/page-section-editor';
import { buildAdminHref } from '@/config/admin-nav';
import { fetchDjangoAdminSession, isAdminHost } from '@/lib/auth/admin-api';

export const dynamic = 'force-dynamic';

export default async function AdminContentDetailPage({
  params,
}: {
  params: Promise<{ pageSlug: string }>;
}) {
  const { pageSlug } = await params;
  const headerStore = await headers();
  const cookieStore = await cookies();
  const hostHeader =
    headerStore.get('x-forwarded-host') ?? headerStore.get('host');
  const onAdminHost = isAdminHost(hostHeader);

  const cookieHeader =
    headerStore.get('cookie') ??
    cookieStore
      .getAll()
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ');

  const { user } = await fetchDjangoAdminSession(cookieHeader || null);

  if (!user) {
    redirect(buildAdminHref('/login', onAdminHost));
  }

  return (
    <AdminShell user={user} isSubdomain={onAdminHost}>
      <PageSectionEditor pageSlug={pageSlug} isSubdomain={onAdminHost} />
    </AdminShell>
  );
}
