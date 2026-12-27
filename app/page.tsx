'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import {
  Camera,
  Trophy,
  ArrowRight,
  CheckCircle2,
  Clock,
  Ticket,
  BookOpen,
} from 'lucide-react';

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [missions, setMissions] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [rank, setRank] = useState<number | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const loadDashboard = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const currentMonthStr = new Date().toISOString().slice(0, 7);

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (prof) {
        if (prof.current_month && prof.current_month !== currentMonthStr) {
          await supabase
            .from('profiles')
            .update({ monthly_points: 0, current_month: currentMonthStr })
            .eq('id', user.id);
          prof.monthly_points = 0;
          prof.current_month = currentMonthStr;
        }
        setProfile(prof);
      }

      const { data: allProfiles } = await supabase
        .from('profiles')
        .select('id, monthly_points')
        .order('monthly_points', { ascending: false });

      if (allProfiles) {
        const myIndex = allProfiles.findIndex((p) => p.id === user.id);
        if (myIndex !== -1) setRank(myIndex + 1);
      }

      const { count } = await supabase
        .from('mission_submissions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'pending');
      setPendingCount(count || 0);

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
        <div className="px-5 py-3.5 rounded-xl bg-white border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] text-xs font-extrabold text-zinc-900">
          Menyiapkan catatan Green Campus...
        </div>
      </div>
    );
  }

  const totalPoints = profile.total_points || 0;
  const monthlyPoints = profile.monthly_points || 0;
    return (
    <div className="space-y-8 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white p-6 md:p-9 rounded-2xl border-2 border-zinc-900 shadow-[5px_5px_0px_#18181B] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="space-y-2.5 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-100 border border-zinc-900 text-zinc-900 text-[11px] font-black uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
            Campus Green Tourism Log
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-zinc-900 tracking-tight leading-tight">
            Halo, {profile.nama_pengguna}.
          </h1>

          <p className="text-xs sm:text-sm font-medium text-zinc-600 leading-relaxed">
            Dokumentasikan aksi ramah lingkungan di sekitar kampus lewat kamera, tunggu validasi admin, dan kumpulkan poin untuk klasemen bulanan serta voucher kantin.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/missions"
              className="bg-[#047857] hover:bg-emerald-800 text-white font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm border-2 border-zinc-900 shadow-[3px_3px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] flex items-center gap-2 transition"
            >
              <Camera className="w-4 h-4" />
              Ambil Foto Misi
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/leaderboard"
              className="bg-[#F6F5F0] hover:bg-zinc-200/70 text-zinc-900 font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm border-2 border-zinc-900 flex items-center gap-2 transition"
            >
              <Trophy className="w-4 h-4 text-amber-600" />
              Lihat Klasemen
            </Link>
          </div>
        </div>

        <div className="bg-[#F6F5F0] p-5 rounded-xl border-2 border-zinc-900 min-w-[240px] space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-300 pb-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500">
              Peringkat Bulan Ini
            </span>
            <span className="text-lg font-black text-zinc-900">
              {rank ? `#${rank}` : '-'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500">
              Poin Bulanan
            </span>
            <span className="text-base font-black text-[#047857]">{monthlyPoints} pts</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500">
              Saldo Akumulasi
            </span>
            <span className="text-base font-black text-zinc-900">{totalPoints} pts</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Saldo Akumulasi',
            value: `${totalPoints} pts`,
            sub: 'Siap ditukar voucher',
            icon: CheckCircle2,
            accent: 'text-[#047857]',
          },
          {
            label: 'Poin Bulan Ini',
            value: `${monthlyPoints} pts`,
            sub: 'Reset tiap awal bulan',
            icon: Trophy,
            accent: 'text-amber-600',
          },
          {
            label: 'Menunggu Validasi',
            value: `${pendingCount} Foto`,
            sub: 'Diperiksa oleh admin',
            icon: Clock,
            accent: 'text-blue-700',
          },
          {
            label: 'Katalog Hadiah',
            value: `${vouchers.length} Item`,
            sub: 'Voucher & merchandise',
            icon: Ticket,
            accent: 'text-zinc-900',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: i * 0.05 }}
              className="bg-white p-5 rounded-2xl border-2 border-zinc-900 shadow-[3px_3px_0px_#18181B] flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
                  {card.label}
                </span>
                <Icon className={`w-4 h-4 ${card.accent}`} />
              </div>
              <div>
                <p className={`text-xl sm:text-2xl font-black ${card.accent}`}>{card.value}</p>
                <p className="text-[11px] font-semibold text-zinc-500 mt-0.5">{card.sub}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] space-y-4">
          <div className="flex justify-between items-center pb-3 border-b-2 border-zinc-100">
            <h2 className="font-black text-base sm:text-lg text-zinc-900">
              Misi Kampus Tersedia
            </h2>
            <Link
              href="/missions"
              className="text-xs font-extrabold text-[#047857] hover:underline"
            >
              Buka Kamera Misi →
            </Link>
          </div>

          <div className="space-y-3">
            {missions.map((m) => (
              <div
                key={m.id}
                className="p-4 bg-[#F6F5F0] rounded-xl border border-zinc-300 flex justify-between items-center gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-zinc-900">{m.title}</p>
                  <p className="text-xs font-medium text-zinc-600 line-clamp-1 mt-0.5">
                    {m.description}
                  </p>
                </div>
                <span className="text-xs font-black bg-emerald-100 text-zinc-900 px-3 py-1 rounded-lg border border-zinc-900 shrink-0">
                  +{m.points_reward} pts
                </span>
              </div>
            ))}
            {missions.length === 0 && (
              <p className="text-xs font-medium text-zinc-500 text-center py-4">
                Belum ada misi aktif saat ini.
              </p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] space-y-4">
          <div className="flex justify-between items-center pb-3 border-b-2 border-zinc-100">
            <h2 className="font-black text-base sm:text-lg text-zinc-900">
              Voucher &amp; Edukasi
            </h2>
            <Link
              href="/vouchers"
              className="text-xs font-extrabold text-[#047857] hover:underline"
            >
              Katalog Lengkap →
            </Link>
          </div>

          <div className="space-y-3">
            {vouchers.map((v) => (
              <div
                key={v.id}
                className="p-4 bg-[#F6F5F0] rounded-xl border border-zinc-300 flex justify-between items-center gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-zinc-900">{v.title}</p>
                  <p className="text-xs font-medium text-zinc-600 mt-0.5">
                    Sisa stok: <strong className="text-zinc-900">{v.stock}</strong>
                  </p>
                </div>
                <span className="text-xs font-black bg-amber-200 text-zinc-900 px-3 py-1 rounded-lg border border-zinc-900 shrink-0">
                  {v.points_cost} pts
                </span>
              </div>
            ))}
            {vouchers.length === 0 && (
              <p className="text-xs font-medium text-zinc-500 text-center py-4">
                Belum ada voucher tersedia.
              </p>
            )}
          </div>

          <Link
            href="/quiz"
            className="mt-2 p-3.5 rounded-xl bg-zinc-900 text-white flex items-center justify-between text-xs font-extrabold hover:bg-zinc-800 transition"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              Tambah poin instan lewat Eco Quiz Kampus
            </span>
            <span>Mulai →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
