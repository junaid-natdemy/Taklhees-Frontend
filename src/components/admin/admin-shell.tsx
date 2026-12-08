'use client';

import * as React from 'react';
import { AdminCapsuleNavbar } from '@/components/admin/admin-capsule-navbar';
import { AdminCapsuleSidebar } from '@/components/admin/admin-capsule-sidebar';
import { PageTransition } from '@/components/ui/page-transition';
import type { DjangoAdminUser } from '@/lib/auth/admin-api';
import { cn } from '@/lib/utils';

const SIDEBAR_STORAGE_KEY = 'takhlees_admin_sidebar_collapsed';

interface AdminSessionContextValue {
  user: DjangoAdminUser;
  isSubdomain: boolean;
}

const AdminSessionContext = React.createContext<AdminSessionContextValue | null>(
  null
);

export function useAdminSession(): AdminSessionContextValue {
  const ctx = React.useContext(AdminSessionContext);
  if (!ctx) {
    throw new Error('useAdminSession must be used inside AdminShell');
  }
  return ctx;
}

export function useOptionalAdminSession(): AdminSessionContextValue | null {
  return React.useContext(AdminSessionContext);
}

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

  const sessionValue = React.useMemo(
    () => ({ user, isSubdomain }),
    [user, isSubdomain]
  );

  return (
    <AdminSessionContext.Provider value={sessionValue}>
      <div className="relative flex h-screen w-full overflow-hidden bg-[#F6F3EB] text-[#171B18] dark:bg-[#050B08] dark:text-[#F4F1EA]">
      {/* Ambient architectural lighting canvas (zero-blur radial gradients for 60fps on low-end GPUs) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -left-24 -top-24 h-[520px] w-[520px] rounded-full dark:hidden"
          style={{
            background:
              'radial-gradient(circle, rgba(20,103,54,0.12) 0%, rgba(20,103,54,0) 70%)',
          }}
        />
        <div
          className="absolute left-[42%] top-[12%] h-[420px] w-[420px] rounded-full dark:hidden"
          style={{
            background:
              'radial-gradient(circle, rgba(201,164,92,0.13) 0%, rgba(201,164,92,0) 70%)',
          }}
        />
        <div
          className="absolute -bottom-28 right-[-60px] h-[500px] w-[500px] rounded-full dark:hidden"
          style={{
            background:
              'radial-gradient(circle, rgba(20,103,54,0.1) 0%, rgba(20,103,54,0) 70%)',
          }}
        />
        <div
          className="absolute -left-24 -top-24 hidden h-[520px] w-[520px] rounded-full dark:block"
          style={{
            background:
              'radial-gradient(circle, rgba(32,183,101,0.14) 0%, rgba(32,183,101,0) 70%)',
          }}
        />
        <div
          className="absolute left-[42%] top-[12%] hidden h-[420px] w-[420px] rounded-full dark:block"
          style={{
            background:
              'radial-gradient(circle, rgba(229,193,88,0.08) 0%, rgba(229,193,88,0) 70%)',
          }}
        />
        <div
          className="absolute -bottom-28 right-[-60px] hidden h-[500px] w-[500px] rounded-full dark:block"
          style={{
            background:
              'radial-gradient(circle, rgba(11,107,69,0.18) 0%, rgba(11,107,69,0) 70%)',
          }}
        />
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
          <PageTransition variant="admin">{children}</PageTransition>
        </main>
      </div>
    </div>
    </AdminSessionContext.Provider>
  );
}
