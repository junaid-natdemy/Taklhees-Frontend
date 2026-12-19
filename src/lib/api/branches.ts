import type { LandPalette } from '@/components/ui/polaroid-line-carousel';
import type {
  BranchItem,
  FeaturedBranchItem,
} from '@/features/branches/branches-data';
import { DEMO_BRANCHES } from '@/lib/demo/branches-demo';
import { isDemoMode } from '@/lib/demo/config';

const PALETTES: readonly LandPalette[] = ['dawn', 'mist', 'dusk', 'alpine'];

const getDjangoOrigin = () =>
  (process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export function toFeaturedBranchItems(
  branches: readonly BranchItem[]
): FeaturedBranchItem[] {
  return branches
    .filter((b) => b.is_featured)
    .map((branch, idx) => ({
      id: branch.slug,
      slug: branch.slug,
      name: branch.name,
      location_label: branch.location_label || 'Takhlees Branch',
      image: branch.image || '/images/branches/featured-mbz-12.webp',
      mapUrl:
        branch.google_maps_url ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Takhlees ${branch.name} UAE`)}`,
      href: `/ae/branches/${branch.slug}`,
      palette: PALETTES[idx % PALETTES.length],
      seed: branch.sequence_number * 13 + 7,
      alt: `Architectural exterior representing Takhlees ${branch.name} branch`,
    }));
}

export async function getPublicBranches(): Promise<{
  branches: BranchItem[];
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    return { branches: DEMO_BRANCHES, unavailable: false };
  }
  try {
    const res = await fetch(`${getDjangoOrigin()}/api/v1/branches/`, {
      next: { tags: ['branches'], revalidate: 3600 },
    });
    if (!res.ok) return { branches: [], unavailable: true };
    const data = (await res.json()) as BranchItem[];
    return Array.isArray(data)
      ? { branches: data, unavailable: false }
      : { branches: [], unavailable: true };
  } catch {
    return { branches: [], unavailable: true };
  }
}

export async function getPublicBranchBySlug(slug: string): Promise<{
  branch: BranchItem | null;
  unavailable: boolean;
}> {
  if (isDemoMode()) {
    const branch = DEMO_BRANCHES.find((b) => b.slug === slug) ?? null;
    return { branch, unavailable: false };
  }
  try {
    const res = await fetch(
      `${getDjangoOrigin()}/api/v1/branches/${encodeURIComponent(slug)}/`,
      { next: { tags: ['branches', `branches-${slug}`], revalidate: 3600 } }
    );
    if (res.status === 404) return { branch: null, unavailable: false };
    if (!res.ok) return { branch: null, unavailable: true };
    return { branch: (await res.json()) as BranchItem, unavailable: false };
  } catch {
    return { branch: null, unavailable: true };
  }
}
