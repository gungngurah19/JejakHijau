'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Leaf, Brain, Gift, User, ShieldCheck, LogOut } from 'lucide-react';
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

  // Sembunyikan sidebar saat berada di halaman login
  if (pathname === '/login') return null;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <aside className="w-64 bg-white border-r border-emerald-100 min-h-screen p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-8 px-2">
          <span className="text-2xl">🌱</span>
          <div>
            <h1 className="font-bold text-emerald-800 text-lg leading-tight">JejakHijau</h1>
            <p className="text-[10px] tracking-wider text-emerald-600 font-semibold">SMALL ACTIONS, BIG IMPACT</p>
          </div>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition w-full"
      >
        <LogOut className="w-4 h-4" />
        Keluar Akun
      </button>
    </aside>
  );
}
