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
  const [leafSpin, setLeafSpin] = useState(false);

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
      <header className="lg:hidden sticky top-0 z-40 bg-[#F6F5F0]/95 backdrop-blur-md border-b-2 border-[#064E3B] px-4 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-[#047857] text-white flex items-center justify-center border-2 border-[#064E3B] shadow-[2px_2px_0px_#064E3B]">
            <Sprout className="w-4 h-4" />
          </span>
          <div>
            <span className="font-black text-[#064E3B] text-base tracking-tight block leading-none">
              JejakHijau
            </span>
            <span className="text-[10px] font-bold text-[#047857] uppercase tracking-widest">
              Green Campus
            </span>
          </div>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl bg-white border-2 border-[#064E3B] text-[#064E3B] shadow-[2px_2px_0px_#064E3B]"
          aria-label="Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-[#064E3B]/40 z-40"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-white border-r-2 border-[#064E3B] p-5 flex flex-col justify-between transition-transform duration-300 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between pb-5 mb-5 border-b-2 border-[#EDE8DF]">
            <div className="flex items-center gap-3">
              <motion.button
                type="button"
                onClick={() => setLeafSpin(!leafSpin)}
                animate={{ rotate: leafSpin ? 360 : 0 }}
                whileTap={{ scale: 0.88 }}
                transition={{ duration: 0.5 }}
                title="Klik ikon tunas"
                className="w-10 h-10 rounded-xl bg-[#047857] text-white flex items-center justify-center border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] cursor-pointer"
              >
                <Sprout className="w-5 h-5" />
              </motion.button>
              <Link href="/" onClick={() => setMobileOpen(false)}>
                <h1 className="font-black text-[#064E3B] text-lg tracking-tight leading-none">
                  JejakHijau
                </h1>
                <p className="text-[10px] font-extrabold text-[#047857] uppercase tracking-widest mt-1">
                  Campus Eco-Log
                </p>
              </Link>
            </div>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-[#064E3B]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item: any) => {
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
                      : 'text-[#064E3B]/75 hover:text-[#064E3B] hover:bg-[#F6F5F0]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-[#064E3B] rounded-xl -z-10"
                    />
                  )}
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#6EE7B7]' : ''}`} />
                    {item.name}
                  </span>

                  {item.isAdmin && pendingCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-[#FEF3C7] text-[#064E3B] border border-[#064E3B]">
                      {pendingCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t-2 border-[#EDE8DF] space-y-3">
          <div className="p-3.5 rounded-xl bg-[#F6F5F0] border-2 border-[#064E3B]">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#047857]">
              Status Akses
            </p>
            <p className="text-xs font-extrabold text-[#064E3B] mt-0.5">
              {isAdmin ? 'Administrator Kampus' : 'Mahasiswa Explorer'}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-extrabold text-rose-800 bg-rose-50 hover:bg-rose-100 border-2 border-[#064E3B] transition w-full cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Keluar Akun
          </button>
        </div>
      </aside>
    </>
  );
}
