import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  BranchDetailHero,
  BranchInfoServicesSection,
} from '@/components/sections/branches';
import {
  BRANCHES,
  getBranchBySlug,
  getBranchHeroDescription,
} from '@/features/branches/branches-data';

export const revalidate = 3600;

interface BranchDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BRANCHES.map((branch) => ({ slug: branch.slug }));
}

export async function generateMetadata({
  params,
}: BranchDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const branch = getBranchBySlug(slug);

  if (!branch) {
    return {
      title: 'Branch Not Found | Takhlees Business UAE',
    };
  }

  return {
    title: `${branch.name} Branch | Takhlees Business UAE`,
    description: getBranchHeroDescription(branch),
    alternates: {
      canonical: `https://takhleesbusiness.com/ae/branches/${branch.slug}`,
    },
  };
}

export default async function BranchDetailPage({
  params,
}: BranchDetailPageProps) {
  const { slug } = await params;
  const branch = getBranchBySlug(slug);

  if (!branch) {
    notFound();
  }

  return (
    <>
      <BranchDetailHero branch={branch} />
      <BranchInfoServicesSection branch={branch} />
    </>
  );
}
