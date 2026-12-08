import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JobRoleDetail } from '@/components/sections/career/job-role-detail';
import { JsonLdScript } from '@/components/seo/json-ld-script';
import { getPublicJobOpeningBySlug } from '@/lib/api/careers';
import { buildCmsMetadata } from '@/lib/seo/cms-seo';
import { buildJobPostingJsonLd } from '@/lib/seo/structured-data';

export const revalidate = 300;

interface CareerRolePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CareerRolePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { job } = await getPublicJobOpeningBySlug(slug);

  if (!job) {
    return buildCmsMetadata({
      route: `/ae/career/${slug}`,
      title: 'Position Not Found — Careers at Takhlees',
      description: 'Explore current career opportunities at Takhlees Business in the UAE.',
    });
  }

  const description =
    job.summary?.trim() ||
    job.description?.trim().slice(0, 155) ||
    `Apply for ${job.title} (${job.location}) at Takhlees Business UAE.`;

  return buildCmsMetadata({
    route: `/ae/career/${job.slug}`,
    title: `${job.title} (${job.location}) — Careers at Takhlees`,
    description,
    image: '/images/career/career-office-skyline.webp',
    imageAlt: `${job.title} at Takhlees Business UAE`,
    keywords: [
      job.title,
      `${job.department} Jobs UAE`,
      `Takhlees Business Careers ${job.location}`,
    ],
  });
}

export default async function CareerRolePage({ params }: CareerRolePageProps) {
  const { slug } = await params;
  const { job } = await getPublicJobOpeningBySlug(slug);

  if (!job) {
    notFound();
  }

  const jsonLd = buildJobPostingJsonLd(job);

  return (
    <>
      {jsonLd ? <JsonLdScript data={jsonLd} /> : null}
      <JobRoleDetail job={job} />
    </>
  );
}
