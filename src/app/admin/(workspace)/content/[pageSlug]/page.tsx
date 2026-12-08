import { PageSectionEditor } from '@/components/admin/content/page-section-editor';

export default async function AdminContentDetailPage({
  params,
}: {
  params: Promise<{ pageSlug: string }>;
}) {
  const { pageSlug } = await params;
  return <PageSectionEditor pageSlug={pageSlug} />;
}
