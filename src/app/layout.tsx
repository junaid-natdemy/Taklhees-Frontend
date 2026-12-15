import type { Metadata } from 'next';
import { Manrope, Plus_Jakarta_Sans } from 'next/font/google';
import { GoogleAnalytics } from '@/components/analytics/google-analytics';
import { Providers } from '@/providers';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const manropeDisplay = Manrope({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Takhlees Business — Premier UAE Services & Career Academy',
    template: '%s | Takhlees Business',
  },
  description:
    'Official website for Takhlees Business: UAE PRO services, business formation, and Takhlees Career Academy training programs.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  icons: {
    icon: '/favicon.ico',
    shortcut: '/icons/takhlees-emblem.png',
    apple: '/icons/takhlees-emblem.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${manropeDisplay.variable}`}
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.splashSeen='1';}}catch(e){}`,
          }}
        />
        <Providers>{children}</Providers>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
