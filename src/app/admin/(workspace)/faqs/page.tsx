import type { Metadata } from 'next';
import { FaqsManager } from '@/components/admin/faqs/faqs-manager';

export const metadata: Metadata = {
  title: 'FAQs | Takhlees Admin',
};

export default function AdminFaqsPage() {
  return <FaqsManager />;
}
