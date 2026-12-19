import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/sidebar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'JejakHijau — Campus Green Tourism',
  description: 'Aplikasi gamifikasi wisata ramah lingkungan untuk mahasiswa kampus',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${inter.className} bg-slate-50 text-slate-800 min-h-screen flex flex-col lg:flex-row`}>
        <Sidebar />
        <main className="flex-1 w-full p-4 sm:p-6 md:p-8 max-w-6xl mx-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
