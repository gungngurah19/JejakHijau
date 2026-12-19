'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import {
  Sparkles,
  GraduationCap,
  ArrowRight,
  Leaf,
  Gift,
  Brain,
  Trophy,
  Compass,
} from 'lucide-react';

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [missions, setMissions] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const loadDashboard = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(prof);

      const { data: miss } = await supabase
        .from('missions')
        .select('*')
        .eq('is_active', true)
        .limit(3);
      const { data: vouch } = await supabase
        .from('vouchers')
        .select('*')
        .order('points_cost', { ascending: true })
        .limit(3);

      setMissions(miss || []);
      setVouchers(vouch || []);
    };

    loadDashboard();
  }, [router]);

  if (!profile) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl border-2 border-emerald-100 shadow-sm text-sm font-bold text-emerald-800">
          <span className="text-xl animate-bounce">🌱</span> Memuat dashboard JejakHijau...
        </div>
      </div>
    );
  }

  const points = profile.total_points || 0;
  const levelName =
    points >= 500
      ? 'Eco Ambassador 👑'
      : points >= 200
      ? 'Campus Explorer 🌿'
      : 'Eco Freshmen 🌱';

  return (
    <div className="space-y-7 pb-10">
      {/* Eco Tip Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="bg-white/95 backdrop-blur-md border-2 border-emerald-100 p-4 rounded-2xl shadow-xs flex items-center gap-3 text-xs md:text-sm font-medium text-slate-700"
      >
        <span className="text-xl shrink-0">🌎</span>
        <p>
          <strong className="font-extrabold text-emerald-800">Eco Tip Kampus Hari Ini:</strong>{' '}
          Bawa tumbler isi ulang ke kampus dan manfaatkan dispenser air gratis di setiap gedung fakultas!
        </p>
      </motion.div>

      {/* Hero Banner Utama */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-lime-50 p-7 md:p-10 rounded-[2rem] border-2 border-emerald-100 shadow-xl shadow-emerald-900/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
      >
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-emerald-800 text-[11px] font-extrabold tracking-wide uppercase border border-emerald-100">
            <GraduationCap className="w-3.5 h-3.5" />
            Campus Green Tourism
          </div>

          <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            Halo, <span className="text-emerald-600">{profile.nama_pengguna}</span>! 👋
          </h1>

          <p className="text-xs md:text-sm font-medium text-slate-600 leading-relaxed">
            Jadilah mahasiswa pelopor wisata hijau di kampus! Selesaikan misi harian, jawab kuis ramah lingkungan, dan tukarkan poinmu dengan hadiah menarik.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/missions"
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold px-5 py-3 rounded-2xl text-xs md:text-sm shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              Mulai Misi Hari Ini
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/quiz"
              className="bg-white hover:bg-emerald-50 text-emerald-800 border-2 border-emerald-200 font-extrabold px-5 py-3 rounded-2xl text-xs md:text-sm flex items-center gap-2 transition"
            >
              <Brain className="w-4 h-4 text-emerald-600" />
              Main Green Quiz
            </Link>
          </div>
        </div>

        {/* Maskot & Kartu Level Mahasiswa */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="bg-white/95 backdrop-blur-md p-5 rounded-3xl border-2 border-emerald-100 shadow-md flex items-center gap-4 self-stretch md:self-auto"
        >
          <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-2xl flex flex-col items-center justify-center shadow-md shadow-emerald-500/20 shrink-0 select-none">
            <span className="text-3xl">🌱</span>
            <span className="text-[10px] font-black text-emerald-950">• ◡ •</span>
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider">
              Status Explorer
            </p>
            <p className="text-base font-black text-slate-900 mt-0.5">{levelName}</p>
            <p className="text-xs font-bold text-slate-500 mt-1">
              Saldo: <span className="text-emerald-600 font-black">{points} pts</span>
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* 4 Kartu Statistik Utama */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Poin Kamu',
            value: `${points} pts`,
            icon: '⭐',
            bg: 'bg-amber-50 border-amber-100',
            text: 'text-amber-900',
          },
          {
            label: 'Misi Aktif Kampus',
            value: `${missions.length} Misi`,
            icon: '🌿',
            bg: 'bg-emerald-50 border-emerald-100',
            text: 'text-emerald-900',
          },
          {
            label: 'Voucher Tersedia',
            value: `${vouchers.length} Hadiah`,
            icon: '🎁',
            bg: 'bg-teal-50 border-teal-100',
            text: 'text-teal-900',
          },
          {
            label: 'Peran Akun',
            value: profile.role === 'admin' ? 'Admin' : 'Mahasiswa',
            icon: '🎓',
            bg: 'bg-lime-50 border-lime-200',
            text: 'text-lime-900',
          },
        ].map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.06 }}
            whileHover={{ y: -3 }}
            className="bg-white/95 p-5 rounded-[1.75rem] border-2 border-emerald-100/80 shadow-sm flex items-center gap-3.5"
          >
            <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${stat.bg}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wide">
                {stat.label}
              </p>
              <p className={`text-lg md:text-xl font-black mt-0.5 ${stat.text}`}>
                {stat.value}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Dua Kolom Bawah: Misi Hari Ini & Voucher Pilihan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daftar Misi Hari Ini */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="bg-white/95 p-6 md:p-7 rounded-[2rem] border-2 border-emerald-100/90 shadow-lg shadow-emerald-900/5 space-y-4"
        >
          <div className="flex justify-between items-center pb-3 border-b border-emerald-50">
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600" />
              <h2 className="font-black text-lg text-slate-900">Misi Kampus Hari Ini</h2>
            </div>
            <Link
              href="/missions"
              className="text-xs font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Lihat semua →
            </Link>
          </div>

          <div className="space-y-3">
            {missions.map((m) => (
              <div
                key={m.id}
                className="p-4 bg-slate-50/80 hover:bg-emerald-50/60 border border-slate-200/70 rounded-2xl flex justify-between items-center gap-3 transition"
              >
                <div className="space-y-0.5">
                  <p className="font-extrabold text-sm text-slate-900">{m.title}</p>
                  <p className="text-xs font-medium text-slate-500 line-clamp-1">
                    {m.description}
                  </p>
                </div>
                <span className="text-xs font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full shrink-0 border border-emerald-200">
                  +{m.points_reward} pts
                </span>
              </div>
            ))}
            {missions.length === 0 && (
              <p className="text-xs font-medium text-slate-500 text-center py-4">
                Belum ada misi aktif saat ini.
              </p>
            )}
          </div>
        </motion.div>

        {/* Daftar Voucher Pilihan */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-white/95 p-6 md:p-7 rounded-[2rem] border-2 border-emerald-100/90 shadow-lg shadow-emerald-900/5 space-y-4"
        >
          <div className="flex justify-between items-center pb-3 border-b border-emerald-50">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h2 className="font-black text-lg text-slate-900">Voucher Pilihan Kampus</h2>
            </div>
            <Link
              href="/vouchers"
              className="text-xs font-extrabold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              Tukar poin →
            </Link>
          </div>

          <div className="space-y-3">
            {vouchers.map((v) => (
              <div
                key={v.id}
                className="p-4 bg-slate-50/80 hover:bg-amber-50/50 border border-slate-200/70 rounded-2xl flex justify-between items-center gap-3 transition"
              >
                <div className="space-y-0.5">
                  <p className="font-extrabold text-sm text-slate-900">{v.title}</p>
                  <p className="text-xs font-medium text-slate-500">
                    Sisa stok: <strong className="text-slate-700">{v.stock}</strong>
                  </p>
                </div>
                <span className="text-xs font-black bg-amber-100 text-amber-900 px-3 py-1 rounded-full shrink-0 border border-amber-200">
                  {v.points_cost} pts
                </span>
              </div>
            ))}
            {vouchers.length === 0 && (
              <p className="text-xs font-medium text-slate-500 text-center py-4">
                Belum ada voucher tersedia.
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
