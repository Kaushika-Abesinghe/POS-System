import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { PosProvider } from '@/lib/PosContext';
import { ToastContainer } from '@/components/ToastContainer';
import { PrintHost } from '@/components/PrintHost';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LuxeMart POS — Modern Supermarket Point of Sale',
  description:
    'Offline-first, luxury modern Next.js Supermarket POS system with RBAC, split payments, 80mm thermal receipts, analytics, and audit trails.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <PosProvider>
          {children}
          <ToastContainer />
          <PrintHost />
        </PosProvider>
      </body>
    </html>
  );
}
