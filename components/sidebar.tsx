'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Camera,
  Trophy,
  BookOpen,
  Ticket,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const navItems = [
  { name: 'Ringkasan', href: '/', icon: LayoutGrid },
  { name: 'Misi & Kamera', href: '/missions', icon: Camera },
  { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  { name: 'Eco Quiz', href: '/quiz', icon: BookOpen },
  { name: 'Tukar Voucher', href: '/vouchers', icon: Ticket },
  { name: 'Profil Saya', href: '/profile', icon: User },
  { name: 'Validasi Admin', href: '/admin', icon: ShieldCheck, isAdmin: true },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const fetchPending = async () => {
      const { count } = await supabase
        .from('mission_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');
      setPendingCount(count || 0);
    };
    if (pathname !== '/login') fetchPending();
  }, [pathname]);

  if (pathname === '/login') return null;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMobileOpen(false);
    router.push('/login');
  };

  return (
    <>
      <header className="lg:hidden sticky top-0 z-40 bg-[#F6F5F0]/95 backdrop-blur-md border-b-2 border-zinc-900 px-4 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#047857] text-white font-black text-sm flex items-center justify-center border border-zinc-900 shadow-[2px_2px_0px_#18181B]">
            JH
          </span>
          <div>
            <span className="font-black text-zinc-900 text-base tracking-tight block leading-none">
              JejakHijau
            </span>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              Campus Edition
            </span>
          </div>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl bg-white border-2 border-zinc-900 text-zinc-900 shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] transition"
          aria-label="Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-zinc-950/40 z-40"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-white border-r-2 border-zinc-900 p-5 flex flex-col justify-between transition-transform duration-300 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between pb-6 mb-6 border-b-2 border-zinc-100">
            <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#047857] text-white font-black text-base flex items-center justify-center border-2 border-zinc-900 shadow-[3px_3px_0px_#18181B]">
                JH
              </div>
              <div>
                <h1 className="font-black text-zinc-900 text-lg tracking-tight leading-none">
                  JejakHijau
                </h1>
                <p className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-widest mt-1">
                  Green Campus Log
                </p>
              </div>
            </Link>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-extrabold tracking-wide transition ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-zinc-900 rounded-xl -z-10"
                    />
                  )}
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.name}
                  </span>

                  {item.isAdmin && pendingCount > 0 ? (
                    <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-amber-400 text-zinc-950 border border-zinc-900">
                      {pendingCount}
                    </span>
                  ) : isActive ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t-2 border-zinc-100 space-y-3">
          <div className="p-3.5 rounded-xl bg-[#F6F5F0] border border-zinc-200">
            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
              Siklus Poin Aktif
            </p>
            <p className="text-xs font-extrabold text-zinc-900 mt-0.5">
              Reset otomatis tiap tgl 1
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-extrabold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition w-full cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Keluar Akun
          </button>
        </div>
      </aside>
    </>
  );
}
