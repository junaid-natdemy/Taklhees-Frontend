import type { Metadata } from 'next';
import { AdminLoginForm } from '@/components/admin/admin-login-form';

export const metadata: Metadata = {
  title: 'Admin Sign In',
  description: 'Secure administrator login for Takhlees Business.',
};

export default function AdminLoginPage() {
  return <AdminLoginForm />;
}
