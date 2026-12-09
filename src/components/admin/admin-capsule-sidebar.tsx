'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen, ShieldCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  ADMIN_NAV_GROUPS,
  buildAdminHref,
  getActiveAdminNavItem,
  type AdminNavItem,
} from '@/config/admin-nav';
import { cn } from '@/lib/utils';

interface AdminCapsuleSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isSubdomain: boolean;
}

const EASE_SMOOTH = 'duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0';
const LIVE_ADMIN_MODULES = new Set([
  'dashboard',
  'proposals',
  'contact',
  'newsletter',
  'branches',
  'success-stories',
  'certificates',
  'faqs',
  'content',
  'career',
  'services',
  'gallery',
  'hero-showcase',
  'blog',
]);

export function AdminCapsuleSidebar({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  isSubdomain,
}: AdminCapsuleSidebarProps) {
  const pathname = usePathname() || '/';
  const activeItem = getActiveAdminNavItem(pathname, isSubdomain);

  React.useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const handleNavAction = (item: AdminNavItem) => {
    onCloseMobile();
    if (!LIVE_ADMIN_MODULES.has(item.id)) {
      toast.info(`${item.label} workspace opens in the next phase.`, {
        description:
          'Authentication, subdomain routing, and the luxury capsule shell are active.',
      });
    }
  };

  const renderNavItem = (item: AdminNavItem, compact: boolean) => {
    const Icon = item.icon;
    const isActive = activeItem.id === item.id;
    const isLiveModule = LIVE_ADMIN_MODULES.has(item.id);

    // Anchor left icon at exact x = 20px inside 56px rail so collapse/expand never shifts icons horizontally
    const pillClasses = cn(
      'group/nav relative flex h-8 w-full items-center overflow-hidden rounded-xl px-[10px] text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#146736] dark:focus-visible:ring-[#2EB04B]',
      EASE_SMOOTH,
      isActive
        ? 'bg-gradient-to-r from-[#146736] via-[#17783F] to-[#1D8C4A] text-white shadow-[0_8px_20px_-6px_rgba(20,103,54,0.58),inset_0_1px_1px_rgba(255,255,255,0.35)] dark:from-[#20B765] dark:to-[#13743D] dark:shadow-[0_8px_22px_-6px_rgba(32,183,101,0.48)]'
        : 'text-[#3F4D44] hover:bg-white/75 hover:text-[#146736] hover:shadow-xs dark:text-[#B3C0B7] dark:hover:bg-white/[0.08] dark:hover:text-[#F5F1E8]'
    );

    const content = (
      <>
        <Icon
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-200',
            isActive
              ? 'text-white'
              : 'text-[#5A685F] group-hover/nav:scale-105 group-hover/nav:text-[#146736] dark:text-[#8E9B92] dark:group-hover/nav:text-[#E5C158]'
          )}
        />
        <span
          className={cn(
            'overflow-hidden whitespace-nowrap text-[12.5px] font-medium tracking-[0.015em] transition-[max-width,opacity,margin] motion-reduce:transition-none',
            EASE_SMOOTH,
            compact
              ? 'ml-0 max-w-0 opacity-0'
              : 'ml-2.5 max-w-[165px] opacity-100'
          )}
        >
          {item.label}
        </span>
      </>
    );

    if (isLiveModule) {
      return (
        <Link
          key={item.id}
          href={buildAdminHref(item.segment, isSubdomain)}
          onClick={() => handleNavAction(item)}
          title={compact ? item.label : undefined}
          aria-label={item.label}
          aria-current={isActive ? 'page' : undefined}
          className={pillClasses}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavAction(item)}
        title={compact ? item.label : undefined}
        aria-label={item.label}
        className={pillClasses}
      >
        {content}
      </button>
    );
  };

  const renderSidebarContent = (compact: boolean, mobile: boolean) => {
    const connected = compact && !mobile;

    return (
      <div
        className={cn(
          'flex h-full flex-col transition-all',
          EASE_SMOOTH,
          connected
            ? 'bg-transparent'
            : mobile
              ? 'overflow-hidden rounded-[24px] border border-[#C9A45C]/35 bg-[#FAF8F3]/[0.97] shadow-[0_24px_60px_-20px_rgba(20,103,54,0.3)] backdrop-blur-md dark:border-[#C9A45C]/25 dark:bg-[#08140F]/[0.97] dark:shadow-[0_28px_70px_-18px_rgba(0,0,0,0.9)]'
              : 'admin-glass-surface overflow-hidden rounded-[24px] border border-[#C9A45C]/35 shadow-[0_20px_50px_-22px_rgba(20,103,54,0.22),inset_0_1px_1px_rgba(255,255,255,0.85)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]'
        )}
      >
        {/* Top Brand Header: fixed 56px height so items never jump vertically */}
        <div
          className={cn(
            'flex h-[56px] shrink-0 items-center justify-between transition-[padding,border-radius,border-color]',
            EASE_SMOOTH,
            connected
              ? 'admin-glass-surface rounded-tl-[24px] border-l border-t border-[#C9A45C]/35 pl-[14px] pr-0 dark:border-[#C9A45C]/25'
              : 'border-b border-[#C9A45C]/20 pl-[14px] pr-3 dark:border-white/[0.08]'
          )}
        >
          <Link
            href={buildAdminHref('', isSubdomain)}
            onClick={onCloseMobile}
            className="flex min-w-0 items-center focus-visible:outline-none"
            aria-label="Takhlees Admin Dashboard"
          >
            <Image
              src="/icons/takhlees-emblem.png"
              alt="Takhlees Emblem"
              width={26}
              height={26}
              className="h-[26px] w-[26px] shrink-0 object-contain"
              priority
            />

            <div
              className={cn(
                'overflow-hidden whitespace-nowrap leading-tight transition-[max-width,opacity,margin] motion-reduce:transition-none',
                EASE_SMOOTH,
                compact
                  ? 'ml-0 max-w-0 opacity-0'
                  : 'ml-2.5 max-w-[140px] opacity-100'
              )}
            >
              <span className="block font-serif text-[17px] font-semibold tracking-[0.04em] text-[#141A15] dark:text-[#F5F1E8]">
                Takhlees
              </span>
              <span className="mt-0.5 block text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#9E782B] dark:text-[#E5C158]">
                Executive Admin
              </span>
            </div>
          </Link>

          {mobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation drawer"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C9A45C]/30 bg-white/80 text-[#171B18] transition-colors hover:bg-[#146736] hover:text-white dark:border-white/10 dark:bg-white/[0.06] dark:text-[#F4F1EA]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded={!compact}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              tabIndex={compact ? -1 : 0}
              data-testid={compact ? undefined : 'sidebar-collapse-toggle'}
              className={cn(
                'flex h-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C9A45C]/30 bg-white/75 text-[#2E3A32] shadow-xs transition-all hover:border-[#146736]/45 hover:bg-[#146736] hover:text-white dark:border-[#C9A45C]/25 dark:bg-white/[0.06] dark:text-[#D5DFD8] dark:hover:border-[#E5C158]/50 dark:hover:bg-[#20B765] dark:hover:text-[#050B08]',
                EASE_SMOOTH,
                compact
                  ? 'pointer-events-none w-0 scale-75 border-transparent opacity-0'
                  : 'w-8 scale-100 opacity-100'
              )}
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Lower Navigation + Footer Body */}
        <div
          className={cn(
            'relative flex min-h-0 flex-1 flex-col transition-[border-radius,box-shadow]',
            EASE_SMOOTH,
            connected &&
              'admin-glass-surface rounded-b-[24px] border-b border-l border-[#C9A45C]/35 shadow-[0_20px_50px_-24px_rgba(20,103,54,0.2)] dark:border-[#C9A45C]/25 dark:shadow-[0_24px_60px_-22px_rgba(0,0,0,0.85)]'
          )}
        >
          {/* Concave Curved Corner Bridge (smoothly fades with desktop collapse state) */}
          {!mobile && (
            <>
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute -top-px left-full z-20 hidden h-[23px] w-[22px] origin-top-left transition-[opacity,transform] lg:block',
                  EASE_SMOOTH,
                  connected ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                )}
              >
                <div
                  className="admin-glass-surface h-[23px] w-[22px]"
                  style={{
                    clipPath:
                      "path('M 0 0 L 22 0 L 22 1 A 22 22 0 0 0 0 23 Z')",
                  }}
                />
                <svg
                  width="22"
                  height="23"
                  viewBox="0 0 22 23"
                  fill="none"
                  className="absolute inset-0 overflow-visible"
                >
                  <path
                    d="M 22 0.5 A 22.5 22.5 0 0 0 -0.5 23"
                    className="stroke-[#C9A45C]/35 dark:stroke-[#C9A45C]/25"
                    strokeWidth="1"
                  />
                </svg>
              </div>
              <div
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute bottom-[24px] right-0 top-[22px] hidden w-px bg-[#C9A45C]/35 transition-opacity lg:block dark:bg-[#C9A45C]/25',
                  EASE_SMOOTH,
                  connected ? 'opacity-100' : 'opacity-0'
                )}
              />
            </>
          )}

          {/* Expand Button Row: smoothly slides open/closed via max-height & opacity */}
          {!mobile && (
            <div
              className={cn(
                'flex flex-col items-center overflow-hidden transition-[max-height,opacity,padding] motion-reduce:transition-none',
                EASE_SMOOTH,
                connected
                  ? 'max-h-[54px] pb-1 pt-2 opacity-100'
                  : 'pointer-events-none max-h-0 py-0 opacity-0'
              )}
            >
              <div
                aria-hidden="true"
                className="mb-2 h-px w-7 bg-[#C9A45C]/25 dark:bg-white/10"
              />
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-expanded={false}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                tabIndex={connected ? 0 : -1}
                data-testid={connected ? 'sidebar-collapse-toggle' : undefined}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A45C]/30 bg-white/75 text-[#2E3A32] shadow-xs transition-all duration-200 hover:border-[#146736]/45 hover:bg-[#146736] hover:text-white dark:border-[#C9A45C]/25 dark:bg-white/[0.06] dark:text-[#D5DFD8] dark:hover:border-[#E5C158]/50 dark:hover:bg-[#20B765] dark:hover:text-[#050B08]"
              >
                <PanelLeftOpen className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Scrollable Grouped Navigation (scrollbar visually hidden across all browsers) */}
          <nav
            aria-label="Admin sections"
            className="flex-1 space-y-2 overflow-y-auto overflow-x-hidden px-[9px] py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {ADMIN_NAV_GROUPS.map((group, groupIndex) => (
              <div key={group.id} className="space-y-0.5">
                {groupIndex > 0 && (
                  <div
                    aria-hidden="true"
                    className={cn(
                      'mx-auto overflow-hidden bg-gradient-to-r from-transparent via-[#C9A45C]/35 to-transparent transition-[height,opacity,margin] dark:via-white/15',
                      EASE_SMOOTH,
                      compact ? 'my-1 h-px w-7 opacity-100' : 'my-0 h-0 w-7 opacity-0'
                    )}
                  />
                )}
                <p
                  className={cn(
                    'overflow-hidden whitespace-nowrap px-2.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#7D6C4A] transition-[max-height,opacity,padding] dark:text-[#988964]',
                    EASE_SMOOTH,
                    compact ? 'max-h-0 py-0 opacity-0' : 'max-h-4 pb-0.5 opacity-100'
                  )}
                >
                  {group.label}
                </p>

                <div className="space-y-0.5">
                  {group.items.map((item) => renderNavItem(item, compact))}
                </div>
              </div>
            ))}
          </nav>

          {/* Bottom Glass Status Crest */}
          <div className="shrink-0 border-t border-[#C9A45C]/20 p-2 dark:border-white/[0.08]">
            <div
              title={compact ? 'Django SimpleJWT Session Active' : undefined}
              className={cn(
                'flex h-8 items-center overflow-hidden rounded-xl border border-[#C9A45C]/25 bg-white/65 px-[9px] transition-all dark:border-white/[0.08] dark:bg-white/[0.04]',
                EASE_SMOOTH
              )}
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#146736] dark:text-[#2EB04B]" />
              <div
                className={cn(
                  'overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin]',
                  EASE_SMOOTH,
                  compact
                    ? 'ml-0 max-w-0 opacity-0'
                    : 'ml-2 max-w-[165px] opacity-100'
                )}
              >
                <p className="truncate font-serif text-[11.5px] font-semibold leading-tight text-[#171B18] dark:text-[#F4F1EA]">
                  Django JWT Secured
                </p>
                <p className="truncate text-[9px] tracking-wide text-[#66736A] dark:text-[#8E9B92]">
                  HttpOnly Session Active
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Floating / Connected Capsule Sidebar (56px rail == 56px navbar height) */}
      <aside
        data-testid="admin-capsule-sidebar"
        data-collapsed={isCollapsed ? 'true' : 'false'}
        className={cn(
          'sticky top-0 z-30 hidden h-screen shrink-0 py-3 pl-3 pr-0 transition-[width] will-change-[width] motion-reduce:transition-none lg:block',
          EASE_SMOOTH,
          isCollapsed ? 'w-[68px]' : 'w-[244px]'
        )}
      >
        {renderSidebarContent(isCollapsed, false)}
      </aside>

      {/* Mobile Slide-Out Capsule Drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden',
          isMobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
        aria-hidden={!isMobileOpen}
      >
        <div
          onClick={onCloseMobile}
          className={cn(
            'absolute inset-0 bg-[#050B08]/60 transition-opacity duration-300',
            isMobileOpen ? 'opacity-100' : 'opacity-0'
          )}
        />

        <aside
          data-testid="admin-mobile-sidebar"
          className={cn(
            'relative h-full w-[264px] max-w-[85vw] p-3 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {renderSidebarContent(false, true)}
        </aside>
      </div>
    </>
  );
}
