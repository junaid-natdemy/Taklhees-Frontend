import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Admin Portal | Takhlees Business',
    template: '%s | Takhlees Admin',
  },
  description: 'Takhlees Business Administration Workspace',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-[#F7F5F0] text-[#171B18] transition-colors duration-300 dark:bg-[#080909] dark:text-[#F4F1EA]">
      {children}
    </div>
  );
}
