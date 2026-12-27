import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
});

//

export const metadata: Metadata = {
  title: 'JejakHijau — Green Campus & Eco-Tourism Log',
  description: 'Platform aksi hijau kampus, validasi misi berbasis kamera, dan leaderboard bulanan mahasiswa.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body
        className={`${jakarta.className} bg-[#F6F5F0] text-zinc-900 min-h-screen flex flex-col lg:flex-row antialiased`}
      >
        <Sidebar />
        <main className="flex-1 w-full p-4 sm:p-6 md:p-9 max-w-6xl mx-auto">
          {children}
        </main>
      </body>
    </html>
  );
}
