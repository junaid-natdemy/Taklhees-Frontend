import type { Metadata } from 'next';
import { TrustManager } from '@/components/admin/trust/trust-manager';

export const metadata: Metadata = {
  title: 'Trust & Certificates | Takhlees Admin',
};

export default function AdminCertificatesPage() {
  return <TrustManager />;
}
