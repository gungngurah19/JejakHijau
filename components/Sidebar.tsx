'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  Camera,
  MapPin,
  Trophy,
  BookOpen,
  Ticket,
  User,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Sprout,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

const baseNavItems = [
  { name: 'Ringkasan', href: '/', icon: LayoutGrid },
  { name: 'Jelajah Kampus', href: '/explore', icon: MapPin },
  { name: 'Misi & Kamera', href: '/missions', icon: Camera },
  { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  { name: 'Eco Quiz', href: '/quiz', icon: BookOpen },
  { name: 'Tukar Voucher', href: '/vouchers', icon: Ticket },
  { name: 'Profil & Riwayat', href: '/profile', icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [leafPulse, setLeafPulse] = useState(0);

  useEffect(() => {
    const checkRoleAndPending = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: prof } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      const adminStatus = prof?.role === 'admin';
      setIsAdmin(adminStatus);

      if (adminStatus) {
        const { count } = await supabase
          .from('mission_submissions')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'pending');
        setPendingCount(count || 0);
      }
    };

    if (pathname !== '/login') checkRoleAndPending();
  }, [pathname]);

  if (pathname === '/login') return null;

  const navItems = isAdmin
    ? [...baseNavItems, { name: 'Validasi Admin', href: '/admin', icon: ShieldCheck, isAdmin: true }]
    : baseNavItems;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMobileOpen(false);
    router.push('/login');
  };

  return (
    <>
      {/* Top Bar Mobile & Tablet */}
      <header className="lg:hidden sticky top-0 z-40 bg-[#F7F5EE]/90 backdrop-blur-lg border-b border-[#DCE4DC] px-4 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#0D6E4F] to-[#084C36] text-white flex items-center justify-center shadow-sm">
            <Sprout className="w-4 h-4 text-[#A7F3D0]" />
          </span>
          <div>
            <span className="font-extrabold text-[#0D241C] text-base tracking-tight block leading-none">
              JejakHijau
            </span>
            <span className="text-[10px] font-semibold text-[#0D6E4F] tracking-wider uppercase">
              Politeknik Negeri Bali
            </span>
          </div>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2.5 rounded-2xl bg-white border border-[#DCE4DC] text-[#0D241C] shadow-xs hover:bg-[#E6F4EE] transition"
          aria-label="Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-[#0D241C]/30 backdrop-blur-xs z-40"
        />
      )}

      {/* Sidebar Botanical Card */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-white/95 backdrop-blur-xl border-r border-[#DCE4DC] p-5 flex flex-col justify-between transition-transform duration-300 ease-out shadow-[8px_0_30px_rgba(13,36,28,0.03)] ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between pb-5 mb-5 border-b border-[#EFECE4]">
            <div className="flex items-center gap-3">
              <motion.button
                type="button"
                onClick={() => setLeafPulse((p) => p + 1)}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.9 }}
                animate={{ rotate: leafPulse % 2 === 0 ? [0, -6, 6, 0] : [0, 8, -8, 0] }}
                transition={{ duration: 0.45 }}
                title="Klik logo tunas"
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0D6E4F] to-[#07422F] text-white flex items-center justify-center shadow-md shadow-[#0D6E4F]/20 cursor-pointer"
              >
                <Sprout className="w-5 h-5 text-[#A7F3D0]" />
              </motion.button>
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <h1 className="font-extrabold text-[#0D241C] text-lg tracking-tight leading-none">
                  JejakHijau
                </h1>
                <p className="text-[10px] font-bold text-[#0D6E4F] uppercase tracking-widest mt-1">
                  PNB Green Campus
                </p>
              </Link>
            </div>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-xl text-[#0D241C]/60 hover:text-[#0D241C]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item: any) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold tracking-wide transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'text-[#0D241C]/70 hover:text-[#0D241C] hover:bg-[#F7F5EE]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] rounded-2xl shadow-sm shadow-[#0D6E4F]/20 -z-10"
                    />
                  )}
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#A7F3D0]' : 'text-[#0D6E4F]/80'}`} />
                    {item.name}
                  </span>

                  {item.isAdmin && pendingCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-[#EFECE4] space-y-2.5">
          <div className="p-3.5 rounded-2xl bg-[#F7F5EE] border border-[#E4E0D5]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D6E4F]">
              Peran Aktif
            </p>
            <p className="text-xs font-extrabold text-[#0D241C] mt-0.5">
              {isAdmin ? 'Administrator PNB' : 'Mahasiswa Explorer'}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-rose-700 bg-rose-50/80 hover:bg-rose-100 border border-rose-200/80 transition w-full cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Keluar Akun
          </button>
        </div>
      </aside>
    </>
  );
}
