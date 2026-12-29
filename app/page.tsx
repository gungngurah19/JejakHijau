'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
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
        <div className="px-5 py-3.5 rounded-xl bg-white border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] text-xs font-extrabold text-[#064E3B]">
          Memuat catatan Green Campus PNB...
        </div>
      </div>
    );
  }

  const totalPoints = profile.total_points || 0;
  const monthlyPoints = profile.monthly_points || 0;
  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner Editorial */}
      <div className="relative overflow-hidden bg-white p-6 md:p-9 rounded-2xl border-2 border-[#064E3B] shadow-[5px_5px_0px_#064E3B] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-xl relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <ClickableSprout label="Politeknik Negeri Bali" />
            {profile.faculty && (
              <span className="px-2.5 py-1 rounded-md bg-[#F6F5F0] border border-[#064E3B] text-[11px] font-extrabold text-[#064E3B]">
                {profile.faculty}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#064E3B] tracking-tight leading-tight">
            Halo, {profile.nama_pengguna}.
          </h1>

          <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75 leading-relaxed">
            Jelajahi ruang hijau kawasan Bukit Jimbaran PNB, dokumentasikan aksi ramah lingkungan lewat kamera, dan tukarkan poinmu di Kopma maupun kantin kampus.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/missions"
              className="bg-[#047857] hover:bg-[#065F46] text-white font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] flex items-center gap-2 transition"
            >
              <Camera className="w-4 h-4" />
              Ambil Foto Misi
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/explore"
              className="bg-[#F6F5F0] hover:bg-[#EDE8DF] text-[#064E3B] font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm border-2 border-[#064E3B] flex items-center gap-2 transition"
            >
              <MapPin className="w-4 h-4 text-[#047857]" />
              Jelajah Spot PNB
            </Link>
          </div>
        </div>

        <div className="relative z-10 bg-[#F6F5F0] p-5 rounded-xl border-2 border-[#064E3B] min-w-[245px] space-y-3">
          <div className="flex items-center justify-between border-b border-[#064E3B]/20 pb-2.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#064E3B]/70">
              Peringkat Bulan Ini
            </span>
            <span className="text-lg font-black text-[#064E3B]">
              {rank ? `#${rank}` : '-'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#064E3B]/70">
              Poin Bulanan
            </span>
            <span className="text-base font-black text-[#047857]">{monthlyPoints} pts</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#064E3B]/70">
              Saldo Akumulasi
            </span>
            <span className="text-base font-black text-[#064E3B]">{totalPoints} pts</span>
          </div>
        </div>

        <div className="hidden xl:block absolute -bottom-4 -right-4 opacity-50 pointer-events-none">
          <BotanicalCorner />
        </div>
      </div>

      {/* 4 Kartu Statistik */}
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
            sub: 'Reset tiap tgl 1',
            icon: Trophy,
            accent: 'text-[#064E3B]',
          },
          {
            label: 'Menunggu Validasi',
            value: `${pendingCount} Foto`,
            sub: 'Diperiksa admin PNB',
            icon: Clock,
            accent: 'text-amber-700',
          },
          {
            label: 'Voucher Kampus',
            value: `${vouchers.length} Item`,
            sub: 'Kopma & kantin PNB',
            icon: Ticket,
            accent: 'text-[#064E3B]',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="bg-white p-5 rounded-2xl border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#064E3B]/70">
                  {card.label}
                </span>
                <Icon className={`w-4 h-4 ${card.accent}`} />
              </div>
              <div>
                <p className={`text-xl sm:text-2xl font-black ${card.accent}`}>{card.value}</p>
                <p className="text-[11px] font-semibold text-[#064E3B]/65 mt-0.5">{card.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dua Kolom Bawah */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] space-y-4">
          <div className="flex justify-between items-center pb-3 border-b-2 border-[#EDE8DF]">
            <h2 className="font-black text-base sm:text-lg text-[#064E3B]">
              Misi Kampus PNB Aktif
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
                className="p-4 bg-[#F6F5F0] rounded-xl border border-[#064E3B]/30 flex justify-between items-center gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-[#064E3B]">{m.title}</p>
                  <p className="text-xs font-medium text-[#064E3B]/70 line-clamp-1 mt-0.5">
                    {m.description}
                  </p>
                </div>
                <span className="text-xs font-black bg-[#D1FAE5] text-[#064E3B] px-3 py-1 rounded-lg border border-[#064E3B] shrink-0">
                  +{m.points_reward} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] space-y-4">
          <div className="flex justify-between items-center pb-3 border-b-2 border-[#EDE8DF]">
            <h2 className="font-black text-base sm:text-lg text-[#064E3B]">
              Voucher Kopma &amp; Kantin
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
                className="p-4 bg-[#F6F5F0] rounded-xl border border-[#064E3B]/30 flex justify-between items-center gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-[#064E3B]">{v.title}</p>
                  <p className="text-xs font-medium text-[#064E3B]/70 mt-0.5">
                    Sisa stok: <strong className="text-[#064E3B]">{v.stock}</strong>
                  </p>
                </div>
                <span className="text-xs font-black bg-[#FEF3C7] text-[#064E3B] px-3 py-1 rounded-lg border border-[#064E3B] shrink-0">
                  {v.points_cost} pts
                </span>
              </div>
            ))}
          </div>

          <Link
            href="/quiz"
            className="mt-2 p-3.5 rounded-xl bg-[#064E3B] text-white flex items-center justify-between text-xs font-extrabold hover:bg-[#047857] transition"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#6EE7B7]" />
              Kerjakan Eco Quiz Harian (20 Soal × 5 Poin)
            </span>
            <span>Mulai →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
