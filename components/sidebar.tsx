'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Leaf, Brain, Gift, User, ShieldCheck, LogOut, Menu, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const menuItems = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Daily Mission', href: '/missions', icon: Leaf },
  { name: 'Green Quiz', href: '/quiz', icon: Brain },
  { name: 'Voucher Rewards', href: '/vouchers', icon: Gift },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Admin Dashboard', href: '/admin', icon: ShieldCheck },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === '/login') return null;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMobileOpen(false);
    router.push('/login');
  };

  return (
    <>
      {/* Top Navbar khusus HP & Tablet (layar < lg) */}
      <header className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🌱</span>
          <span className="font-extrabold text-emerald-800 text-base">JejakHijau</span>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
          aria-label="Buka menu navigasi"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Backdrop gelap saat drawer HP terbuka */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40"
        />
      )}

      {/* Sidebar Desktop (tetap di kiri) & Slide-Over Drawer di HP/Tablet */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-emerald-100 p-5 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-8 px-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌱</span>
              <div>
                <h1 className="font-bold text-emerald-800 text-lg leading-tight">JejakHijau</h1>
                <p className="text-[10px] tracking-wider text-emerald-600 font-semibold">
                  CAMPUS GREEN TOURISM
                </p>
              </div>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition w-full cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Keluar Akun
        </button>
      </aside>
    </>
  );
}
