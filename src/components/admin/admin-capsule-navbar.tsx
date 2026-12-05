'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Loader2,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import {
  buildAdminHref,
  getActiveAdminNavItem,
} from '@/config/admin-nav';
import { useAuth } from '@/hooks/useAuth';
import type { DjangoAdminUser } from '@/lib/auth/admin-api';
import { cn } from '@/lib/utils';

interface AdminCapsuleNavbarProps {
  user: DjangoAdminUser;
  isSubdomain: boolean;
  isCollapsed: boolean;
  onOpenMobile: () => void;
}

export function AdminCapsuleNavbar({
  user,
  isSubdomain,
  isCollapsed,
  onOpenMobile,
}: AdminCapsuleNavbarProps) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const { logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const activeItem = getActiveAdminNavItem(pathname, isSubdomain);
  const userInitial = (user.first_name || user.email || 'A')
    .charAt(0)
    .toUpperCase();
  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(' ').trim() ||
    'Takhlees Administrator';

  React.useEffect(() => {
    if (!isProfileOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isProfileOpen]);

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    try {
      await logout.mutateAsync();
      toast.success('Signed out securely.');
    } catch {
      toast.error('Session cleared locally.');
    } finally {
      setIsProfileOpen(false);
      router.replace(buildAdminHref('/login', isSubdomain));
      router.refresh();
    }
  };

  return (
    <header
      className={cn(
        'relative z-30 shrink-0 px-3 pt-3 pb-2 transition-[padding] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0',
        isCollapsed ? 'lg:pl-0 lg:pr-4' : 'lg:pl-3.5 lg:pr-4'
      )}
    >
      <div
        data-testid="admin-capsule-navbar"
        className={cn(
          'admin-glass-surface relative flex h-[56px] items-center justify-between gap-3 border border-[#C9A45C]/35 px-3 shadow-[0_14px_38px_-18px_rgba(20,103,54,0.22),inset_0_1px_1px_rgba(255,255,255,0.85)] transition-[border-radius,border-color] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 sm:px-4 dark:border-[#C9A45C]/25 dark:shadow-[0_18px_42px_-16px_rgba(0,0,0,0.8)]',
          isCollapsed
            ? 'rounded-full lg:rounded-l-none lg:rounded-r-full lg:border-l-0'
            : 'rounded-full'
        )}
      >
        {/* Left: Mobile Drawer Button (mobile only) + Luxury Editorial Section Title */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            data-testid="mobile-sidebar-toggle"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/30 bg-white/75 text-[#171B18] shadow-xs transition-all duration-200 hover:border-[#146736]/40 hover:bg-[#146736] hover:text-white lg:hidden dark:border-[#C9A45C]/25 dark:bg-white/[0.06] dark:text-[#F4F1EA] dark:hover:bg-[#20B765] dark:hover:text-[#050B08]"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div
            className={cn(
              'flex min-w-0 items-center gap-2.5',
              isCollapsed ? 'lg:pl-1.5' : 'pl-1'
            )}
          >
            <h1 className="truncate font-serif text-[19px] font-semibold tracking-[-0.015em] text-[#141A15] sm:text-[21px] dark:text-[#F5F1E8]">
              {activeItem.label}
            </h1>
            <span className="hidden items-center gap-1.5 rounded-full border border-[#C9A45C]/35 bg-[#146736]/[0.07] px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#146736] sm:inline-flex dark:border-[#C9A45C]/30 dark:bg-[#20B765]/12 dark:text-[#D9B873]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#146736] dark:bg-[#E5C158]" />
              Executive Suite
            </span>
          </div>
        </div>

        {/* Right: Clean Website Liquid ThemeToggle (zero outer border) + Profile Dropdown */}
        <div className="flex shrink-0 items-center gap-3">
          <div data-testid="admin-theme-toggle" className="flex items-center">
            <ThemeToggle />
          </div>

          {/* Profile Icon & Glassy Luxury Dropdown */}
          <div ref={dropdownRef} className="relative flex items-center">
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              aria-expanded={isProfileOpen}
              aria-haspopup="menu"
              aria-label="Open admin profile menu"
              data-testid="admin-profile-button"
              className={cn(
                'group flex items-center gap-1.5 rounded-full border border-[#C9A45C]/35 bg-white/80 p-0.5 pr-2 shadow-xs transition-all duration-200 hover:border-[#146736]/45 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:border-[#C9A45C]/30 dark:bg-[#0D1E15]/85 dark:hover:border-[#E5C158]/50 dark:hover:bg-[#11271C] dark:focus-visible:ring-[#2EB04B]',
                isProfileOpen &&
                  'border-[#146736]/55 bg-white ring-2 ring-[#146736]/20 dark:border-[#E5C158]/55 dark:bg-[#11271C] dark:ring-[#C9A45C]/20'
              )}
            >
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#146736] via-[#0E562C] to-[#083B1E] text-white shadow-inner">
                {userInitial ? (
                  <span className="font-serif text-[12px] font-semibold">
                    {userInitial}
                  </span>
                ) : (
                  <User className="h-3.5 w-3.5" />
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-[1.5px] border-white bg-[#2EB04B] dark:border-[#0B1D15]"
                />
              </span>

              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 text-[#4E5B52] transition-transform duration-200 dark:text-[#C8D3CB]',
                  isProfileOpen && 'rotate-180'
                )}
              />
            </button>

            {/* Luxury Frosted Glass Profile Dropdown (strictly positioned out-of-flow) */}
            {isProfileOpen && (
              <div
                role="menu"
                aria-label="Administrator account menu"
                data-testid="admin-profile-dropdown"
                style={{ position: 'absolute' }}
                className="right-0 top-[calc(100%+12px)] z-50 w-[280px] origin-top-right animate-in fade-in-0 zoom-in-95 duration-200"
              >
                <div className="rounded-[22px] border border-[#C9A45C]/40 bg-[#FCFBF8]/[0.96] p-4 shadow-[0_26px_65px_-16px_rgba(6,38,22,0.36)] backdrop-blur-2xl dark:border-[#C9A45C]/30 dark:bg-[#091811]/[0.96] dark:shadow-[0_32px_75px_-16px_rgba(0,0,0,0.88)]">
                  {/* Header Identity Row */}
                  <div className="flex items-center gap-3 pb-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#C9A45C]/35 bg-gradient-to-br from-[#146736] to-[#094222] font-serif text-base font-semibold text-white shadow-sm">
                      {userInitial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-[15px] font-semibold text-[#151B16] dark:text-[#F5F1E8]">
                        {displayName}
                      </p>
                      <span className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-[#146736]/20 bg-[#146736]/[0.09] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#146736] dark:border-[#2EB04B]/30 dark:bg-[#20B765]/15 dark:text-[#6EE7A8]">
                        <ShieldCheck className="h-2.5 w-2.5" />
                        {user.is_superuser ? 'Superuser' : 'Admin Staff'}
                      </span>
                    </div>
                  </div>

                  {/* Current Email Frosted Chip */}
                  <div className="rounded-2xl border border-[#C9A45C]/25 bg-[#F6F3EB]/85 px-3 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.04]">
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.18em] text-[#7A877E] dark:text-[#8E9B92]">
                      Signed In Email
                    </span>
                    <div className="mt-1 flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#146736] dark:text-[#C9A45C]" />
                      <span className="truncate text-[12px] font-medium text-[#171B18] dark:text-[#F4F1EA]">
                        {user.email}
                      </span>
                    </div>
                  </div>

                  <div
                    aria-hidden="true"
                    className="my-3 h-px w-full bg-gradient-to-r from-transparent via-[#C9A45C]/35 to-transparent dark:via-white/12"
                  />

                  {/* Logout Action */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={isLoggingOut}
                    data-testid="admin-signout-button"
                    className="flex w-full items-center justify-between rounded-full border border-[#C2242B]/25 bg-[#C2242B]/[0.07] px-4 py-2 text-[12px] font-semibold text-[#A31C1B] transition-all duration-200 hover:border-[#C2242B] hover:bg-[#C2242B] hover:text-white disabled:opacity-60 dark:border-[#E4002B]/30 dark:bg-[#A31C1B]/20 dark:text-[#FF9AA2] dark:hover:bg-[#C2242B] dark:hover:text-white"
                  >
                    <span className="flex items-center gap-2">
                      {isLoggingOut ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <LogOut className="h-3.5 w-3.5" />
                      )}
                      <span>{isLoggingOut ? 'Signing Out...' : 'Log Out'}</span>
                    </span>
                    <span className="text-[9.5px] uppercase tracking-[0.15em] opacity-75">
                      JWT
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
