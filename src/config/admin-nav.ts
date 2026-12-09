import type { LucideIcon } from 'lucide-react';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  ClipboardCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutGrid,
  Mail,
  MailCheck,
  Newspaper,
  ShieldCheck,
  Users,
} from 'lucide-react';

export interface AdminNavItem {
  id: string;
  label: string;
  /** Path relative to the admin root (e.g. '' for Overview, '/proposals' for Proposals). */
  segment: string;
  icon: LucideIcon;
  badge?: string;
}

export interface AdminNavGroup {
  id: string;
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        segment: '',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 'leads',
    label: 'Leads & Requests',
    items: [
      {
        id: 'proposals',
        label: 'Proposals',
        segment: '/proposals',
        icon: FileText,
      },
      {
        id: 'golden-visa',
        label: 'Golden Visa',
        segment: '/golden-visa',
        icon: ShieldCheck,
      },
      {
        id: 'contact',
        label: 'Contact',
        segment: '/contact',
        icon: Mail,
      },
      {
        id: 'newsletter',
        label: 'Briefing Subscribers',
        segment: '/newsletter',
        icon: MailCheck,
      },
      {
        id: 'career',
        label: 'Career',
        segment: '/career',
        icon: Briefcase,
      },
    ],
  },
  {
    id: 'uae',
    label: 'UAE Operations',
    items: [
      {
        id: 'services',
        label: 'Services',
        segment: '/services',
        icon: BriefcaseBusiness,
      },
      {
        id: 'branches',
        label: 'Branches',
        segment: '/branches',
        icon: Building2,
      },
      {
        id: 'gallery',
        label: 'Gallery',
        segment: '/gallery',
        icon: ImageIcon,
      },
    ],
  },
  {
    id: 'india',
    label: 'India Academy',
    items: [
      {
        id: 'courses',
        label: 'Courses',
        segment: '/courses',
        icon: BookOpen,
      },
      {
        id: 'course-categories',
        label: 'Course Categories',
        segment: '/course-categories',
        icon: FolderKanban,
      },
      {
        id: 'instructors',
        label: 'Instructors',
        segment: '/instructors',
        icon: GraduationCap,
      },
    ],
  },
  {
    id: 'cms',
    label: 'Editorial & CMS',
    items: [
      {
        id: 'hero-showcase',
        label: 'Hero Showcase',
        segment: '/hero-showcase',
        icon: LayoutGrid,
      },
      {
        id: 'blog',
        label: 'Blog',
        segment: '/blog',
        icon: Newspaper,
      },
      {
        id: 'success-stories',
        label: 'Success Stories',
        segment: '/success-stories',
        icon: Award,
      },
      {
        id: 'certificates',
        label: 'Certificates',
        segment: '/certificates',
        icon: BadgeCheck,
      },
      {
        id: 'faqs',
        label: 'FAQs',
        segment: '/faqs',
        icon: HelpCircle,
      },
      {
        id: 'content',
        label: 'Content',
        segment: '/content',
        icon: ClipboardCheck,
      },
    ],
  },
];

/**
 * Builds an environment-safe admin URL:
 * - On `admin.*` subdomain: `/`, `/login`, `/proposals`
 * - On local `localhost:3000` fallback: `/admin`, `/admin/login`, `/admin/proposals`
 */
export function buildAdminHref(segment: string, isSubdomain: boolean): string {
  const normalized = segment.startsWith('/') || segment === '' ? segment : `/${segment}`;
  if (isSubdomain) {
    return normalized === '' ? '/' : normalized;
  }
  return normalized === '' ? '/admin' : `/admin${normalized}`;
}

export function getActiveAdminNavItem(
  pathname: string,
  isSubdomain: boolean
): AdminNavItem {
  const cleanPath =
    !isSubdomain && pathname.startsWith('/admin')
      ? pathname.slice('/admin'.length) || '/'
      : pathname || '/';

  for (const group of ADMIN_NAV_GROUPS) {
    for (const item of group.items) {
      const target = item.segment === '' ? '/' : item.segment;
      if (cleanPath === target) {
        return item;
      }
      if (target !== '/' && cleanPath.startsWith(`${target}/`)) {
        return item;
      }
    }
  }

  return ADMIN_NAV_GROUPS[0].items[0];
}

export { Users as AdminUsersIcon };
