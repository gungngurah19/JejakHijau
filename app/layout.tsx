import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/sidebar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'JejakHijau — Small Actions, Big Impact',
  description: 'Aplikasi gamifikasi wisata ramah lingkungan',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${inter.className} bg-slate-50 text-slate-800 flex`}>
        <Sidebar />
        <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto">{children}</main>
      </body>
    </html>
  );
}
