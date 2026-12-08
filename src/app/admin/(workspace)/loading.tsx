import { AdminRowsSkeleton } from '@/components/admin/ui/admin-skeletons';

export default function AdminWorkspaceSectionLoading() {
  return (
    <div className="mx-auto max-w-6xl">
      <AdminRowsSkeleton count={5} />
    </div>
  );
}
