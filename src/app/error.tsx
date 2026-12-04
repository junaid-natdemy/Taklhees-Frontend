'use client';

import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { MaintenanceView } from '@/components/shared/maintenance-view';

export default function GlobalRouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header country="ae" />
      <main className="flex-1">
        <MaintenanceView onRetry={reset} />
      </main>
      <Footer country="ae" />
    </div>
  );
}
