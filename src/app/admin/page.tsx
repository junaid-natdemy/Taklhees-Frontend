import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  CheckCircle2,
  Compass,
  Layers,
  PanelLeftClose,
  ShieldCheck,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/admin-shell';
import { buildAdminHref } from '@/config/admin-nav';
import { fetchDjangoAdminSession, isAdminHost } from '@/lib/auth/admin-api';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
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
      <section className="mx-auto max-w-6xl space-y-5">
        {/* Welcome & Verified Django Session Glass Capsule */}
        <div className="admin-glass-surface relative overflow-hidden rounded-[26px] border border-[#C9A45C]/35 p-6 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.2)] sm:p-8 dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/35 bg-[#146736]/[0.08] px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#146736] dark:border-[#C9A45C]/30 dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Django SimpleJWT Session Verified
              </div>
              <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[32px] sm:leading-tight dark:text-[#F5F1E8]">
                Welcome back to Takhlees Executive Suite
              </h2>
              <p className="max-w-2xl text-[13.5px] leading-relaxed text-[#4F5D54] dark:text-[#A9B7AE]">
                Authenticated via Django{' '}
                <code className="rounded-lg border border-[#C9A45C]/25 bg-white/75 px-2 py-0.5 text-xs font-medium text-[#146736] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#6EE7A8]">
                  /api/v1/accounts/me
                </code>{' '}
                for{' '}
                <span className="font-semibold text-[#141A15] dark:text-[#F5F1E8]">
                  {user.email}
                </span>
                . Your optical glass capsule shell, sidebar collapse rail, and
                subdomain routing are live and ready for operational modules.
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 rounded-[22px] border border-[#C9A45C]/30 bg-white/65 p-4 shadow-xs backdrop-blur-md sm:min-w-[250px] dark:border-white/[0.08] dark:bg-white/[0.04]">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8E794E] dark:text-[#D4B46A]">
                Active Shell Controls
              </span>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#171B18] dark:text-[#F4F1EA]">
                <PanelLeftClose className="h-4 w-4 text-[#146736] dark:text-[#2EB04B]" />
                <span>Sidebar Collapse / Expand Ready</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs font-medium text-[#171B18] dark:text-[#F4F1EA]">
                <ShieldCheck className="h-4 w-4 text-[#B68D3B] dark:text-[#E5C158]" />
                <span>HttpOnly Cookie Auth Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Phase Roadmap Placeholders */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/30 p-5 shadow-xs dark:border-[#C9A45C]/20">
            <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#146736]/20 bg-[#146736]/10 text-[#146736] dark:border-[#2EB04B]/25 dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
              <Compass className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-[17px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              Overview Shell Live
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
              Optical glass capsules, liquid theme switch, profile popover
              menu, and mobile drawer verified on the shared Next.js + Django
              stack.
            </p>
          </div>

          <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/30 p-5 shadow-xs dark:border-[#C9A45C]/20">
            <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C9A45C]/30 bg-[#C9A45C]/15 text-[#9B7732] dark:border-[#E5C158]/25 dark:text-[#E5C158]">
              <Layers className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-[17px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              Next Phase: Operations &amp; Leads
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
              Proposals, Golden Visa, Contact, Career, Services, Branches, and
              Gallery workspaces will wire directly to Django DRF endpoints.
            </p>
          </div>

          <div className="admin-glass-surface rounded-[24px] border border-[#C9A45C]/30 p-5 shadow-xs dark:border-[#C9A45C]/20">
            <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#C2242B]/20 bg-[#C2242B]/10 text-[#C2242B] dark:border-[#E4002B]/25 dark:bg-[#E4002B]/15 dark:text-[#FF8A94]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-[17px] font-semibold text-[#141A15] dark:text-[#F5F1E8]">
              Next Phase: India Academy &amp; CMS
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#55635A] dark:text-[#98A69C]">
              Courses, Instructors, Blog, Success Stories, and Content editors
              will sit inside these same grouped capsule sections.
            </p>
          </div>
        </div>
      </section>
    </AdminShell>
  );
}
