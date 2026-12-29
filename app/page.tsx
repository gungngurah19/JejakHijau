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
  MapPin,
} from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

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
        <div className="px-6 py-4 rounded-2xl bg-white border border-[#DCE4DC] shadow-sm text-xs font-bold text-[#0D6E4F]">
          Menyiapkan catatan Green Campus PNB...
        </div>
      </div>
    );
  }

  const totalPoints = profile.total_points || 0;
  const monthlyPoints = profile.monthly_points || 0;
  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner Botanical Luxury */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden bg-white p-7 md:p-10 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-6"
      >
        <div className="space-y-3 max-w-xl relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <ClickableSprout label="Politeknik Negeri Bali" />
            {profile.faculty && (
              <span className="px-3 py-1 rounded-full bg-[#F7F5EE] border border-[#E4E0D5] text-[11px] font-bold text-[#0D241C]/80">
                {profile.faculty}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0D241C] tracking-tight leading-tight">
            Halo, <span className="text-[#0D6E4F]">{profile.nama_pengguna}</span>.
          </h1>

          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 leading-relaxed">
            Jelajahi ruang hijau kawasan Bukit Jimbaran PNB, dokumentasikan aksi ramah lingkungan lewat kamera, dan tukarkan poinmu di Kopma maupun kantin kampus.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/missions"
              className="bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] hover:from-[#0A573E] hover:to-[#07422F] text-white font-bold px-5 py-3 rounded-2xl text-xs sm:text-sm shadow-md shadow-[#0D6E4F]/20 flex items-center gap-2 transition"
            >
              <Camera className="w-4 h-4 text-[#A7F3D0]" />
              Ambil Foto Misi
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/explore"
              className="bg-[#F7F5EE] hover:bg-[#EFECE4] text-[#0D241C] font-bold px-5 py-3 rounded-2xl text-xs sm:text-sm border border-[#DCE4DC] flex items-center gap-2 transition"
            >
              <MapPin className="w-4 h-4 text-[#0D6E4F]" />
              Jelajah Spot PNB
            </Link>
          </div>
        </div>

        {/* Kartu Ringkasan Peringkat & Poin */}
        <div className="relative z-10 bg-gradient-to-br from-[#F7F5EE] to-[#E6F4EE]/60 p-6 rounded-3xl border border-[#DCE4DC] min-w-[255px] space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#DCE4DC] pb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D241C]/60">
              Peringkat Bulan Ini
            </span>
            <span className="text-xl font-extrabold text-[#0D241C]">
              {rank ? `#${rank}` : '-'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D241C]/60">
              Poin Bulanan
            </span>
            <span className="text-base font-extrabold text-[#0D6E4F]">{monthlyPoints} pts</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D241C]/60">
              Saldo Akumulasi
            </span>
            <span className="text-base font-extrabold text-[#0D241C]">{totalPoints} pts</span>
          </div>
        </div>

        <div className="hidden xl:block absolute -bottom-3 -right-3 opacity-60">
          <BotanicalCorner />
        </div>
      </motion.div>

      {/* 4 Kartu Statistik */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Saldo Akumulasi',
            value: `${totalPoints} pts`,
            sub: 'Siap ditukar voucher',
            icon: CheckCircle2,
            accent: 'text-[#0D6E4F]',
            badgeBg: 'bg-[#E6F4EE]',
          },
          {
            label: 'Poin Bulan Ini',
            value: `${monthlyPoints} pts`,
            sub: 'Reset otomatis tgl 1',
            icon: Trophy,
            accent: 'text-[#0D241C]',
            badgeBg: 'bg-[#F7F5EE]',
          },
          {
            label: 'Menunggu Validasi',
            value: `${pendingCount} Foto`,
            sub: 'Diperiksa admin PNB',
            icon: Clock,
            accent: 'text-amber-700',
            badgeBg: 'bg-amber-50',
          },
          {
            label: 'Voucher Kampus',
            value: `${vouchers.length} Item`,
            sub: 'Kopma & kantin PNB',
            icon: Ticket,
            accent: 'text-[#0D6E4F]',
            badgeBg: 'bg-[#E6F4EE]',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              whileHover={{ y: -2 }}
              className="bg-white p-5 rounded-3xl border border-[#DCE4DC] shadow-[0_6px_24px_rgba(13,36,28,0.03)] flex flex-col justify-between gap-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0D241C]/55">
                  {card.label}
                </span>
                <span className={`w-8 h-8 rounded-xl ${card.badgeBg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${card.accent}`} />
                </span>
              </div>
              <div>
                <p className={`text-xl sm:text-2xl font-extrabold ${card.accent}`}>{card.value}</p>
                <p className="text-[11px] font-medium text-[#0D241C]/55 mt-0.5">{card.sub}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Dua Kolom Bawah */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#EFECE4]">
            <h2 className="font-extrabold text-base sm:text-lg text-[#0D241C]">
              Misi Kampus PNB Aktif
            </h2>
            <Link
              href="/missions"
              className="text-xs font-bold text-[#0D6E4F] hover:underline"
            >
              Buka Kamera Misi →
            </Link>
          </div>

          <div className="space-y-3">
            {missions.map((m) => (
              <div
                key={m.id}
                className="p-4 bg-[#F7F5EE]/80 hover:bg-[#E6F4EE]/50 rounded-2xl border border-[#E4E0D5] flex justify-between items-center gap-3 transition"
              >
                <div>
                  <p className="font-bold text-sm text-[#0D241C]">{m.title}</p>
                  <p className="text-xs font-medium text-[#0D241C]/60 line-clamp-1 mt-0.5">
                    {m.description}
                  </p>
                </div>
                <span className="text-xs font-extrabold bg-[#E6F4EE] text-[#0D6E4F] px-3 py-1 rounded-full shrink-0 border border-[#0D6E4F]/15">
                  +{m.points_reward} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#EFECE4]">
            <h2 className="font-extrabold text-base sm:text-lg text-[#0D241C]">
              Voucher Kopma &amp; Kantin
            </h2>
            <Link
              href="/vouchers"
              className="text-xs font-bold text-[#0D6E4F] hover:underline"
            >
              Katalog Lengkap →
            </Link>
          </div>

          <div className="space-y-3">
            {vouchers.map((v) => (
              <div
                key={v.id}
                className="p-4 bg-[#F7F5EE]/80 hover:bg-amber-50/40 rounded-2xl border border-[#E4E0D5] flex justify-between items-center gap-3 transition"
              >
                <div>
                  <p className="font-bold text-sm text-[#0D241C]">{v.title}</p>
                  <p className="text-xs font-medium text-[#0D241C]/60 mt-0.5">
                    Sisa stok: <strong className="text-[#0D241C]">{v.stock}</strong>
                  </p>
                </div>
                <span className="text-xs font-extrabold bg-amber-100/80 text-amber-900 px-3 py-1 rounded-full shrink-0 border border-amber-200/80">
                  {v.points_cost} pts
                </span>
              </div>
            ))}
          </div>

          <Link
            href="/quiz"
            className="mt-2 p-4 rounded-2xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white flex items-center justify-between text-xs font-bold hover:opacity-95 transition shadow-sm"
          >
            <span className="flex items-center gap-2.5">
              <BookOpen className="w-4 h-4 text-[#A7F3D0]" />
              Kerjakan Eco Quiz Harian (20 Soal × 5 Poin)
            </span>
            <span>Mulai →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
