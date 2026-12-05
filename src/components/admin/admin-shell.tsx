'use client';

import * as React from 'react';
import { AdminCapsuleNavbar } from '@/components/admin/admin-capsule-navbar';
import { AdminCapsuleSidebar } from '@/components/admin/admin-capsule-sidebar';
import type { DjangoAdminUser } from '@/lib/auth/admin-api';
import { cn } from '@/lib/utils';

const SIDEBAR_STORAGE_KEY = 'takhlees_admin_sidebar_collapsed';

interface AdminShellProps {
  user: DjangoAdminUser;
  isSubdomain: boolean;
  children: React.ReactNode;
}

export function AdminShell({
  user,
  isSubdomain,
  children,
}: AdminShellProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === 'true') {
        setIsCollapsed(true);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, []);

  const handleToggleCollapse = React.useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <div className="relative flex h-screen w-full overflow-hidden bg-[#F6F3EB] text-[#171B18] dark:bg-[#050B08] dark:text-[#F4F1EA]">
      {/* Ambient architectural lighting canvas for glass refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#146736]/[0.11] blur-3xl dark:bg-[#20B765]/[0.13]" />
        <div className="absolute left-[42%] top-[12%] h-[360px] w-[360px] rounded-full bg-[#C9A45C]/[0.12] blur-3xl dark:bg-[#E5C158]/[0.07]" />
        <div className="absolute -bottom-28 right-[-60px] h-[440px] w-[440px] rounded-full bg-[#146736]/[0.09] blur-3xl dark:bg-[#0B6B45]/[0.16]" />
      </div>

      {/* Curved Glass Capsule Sidebar (Collapsed = Connected L-Curve; Expanded = Separate Capsules) */}
      <AdminCapsuleSidebar
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        isSubdomain={isSubdomain}
      />

      {/* Right Main Column with Fixed Capsule Navbar + Independently Scrollable Workspace */}
      <div className="relative z-10 flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <AdminCapsuleNavbar
          user={user}
          isSubdomain={isSubdomain}
          isCollapsed={isCollapsed}
          onOpenMobile={() => setIsMobileOpen(true)}
        />

        <main
          className={cn(
            'flex-1 overflow-y-auto px-3 pb-6 pt-3 transition-[padding] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 lg:pb-8 lg:pt-4',
            isCollapsed ? 'lg:pl-5 lg:pr-4' : 'lg:pl-3.5 lg:pr-4'
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
