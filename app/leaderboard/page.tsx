'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { Trophy, CalendarClock, Medal } from 'lucide-react';

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [daysLeft, setDaysLeft] = useState<number>(0);
  const [monthLabel, setMonthLabel] = useState<string>('');

  useEffect(() => {
    const now = new Date();
    const currentMonthStr = now.toISOString().slice(0, 7);

    setMonthLabel(
      now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
    );

    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const diffDays = Math.ceil(
      (nextMonth.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    setDaysLeft(diffDays);

    const loadLeaderboard = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setCurrentUserId(user.id);

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, nama_pengguna, monthly_points, total_points, current_month')
        .order('monthly_points', { ascending: false });

      if (profiles) {
        const normalized = await Promise.all(
          profiles.map(async (p) => {
            if (p.current_month && p.current_month !== currentMonthStr) {
              await supabase
                .from('profiles')
                .update({ monthly_points: 0, current_month: currentMonthStr })
                .eq('id', p.id);
              return { ...p, monthly_points: 0, current_month: currentMonthStr };
            }
            return p;
          })
        );

        normalized.sort((a, b) => (b.monthly_points || 0) - (a.monthly_points || 0));
        setLeaders(normalized);
      }
    };

    loadLeaderboard();
  }, []);

  const topThree = leaders.slice(0, 3);

  return (
    <div className="space-y-8 pb-12">
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#047857]">
            Periode {monthLabel}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight mt-0.5">
            Leaderboard Bulanan Kampus
          </h1>
          <p className="text-xs sm:text-sm font-medium text-zinc-600 mt-1">
            Peringkat dihitung dari poin valid yang terkumpul selama bulan berjalan.
          </p>
        </div>

        <div className="px-4 py-3 rounded-xl bg-amber-100 border-2 border-zinc-900 flex items-center gap-3 self-start md:self-auto">
          <CalendarClock className="w-5 h-5 text-zinc-900 shrink-0" />
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-700">
              Reset Klasemen
            </p>
            <p className="text-xs font-black text-zinc-900">{daysLeft} hari lagi (Tgl 1)</p>
          </div>
        </div>
      </div>

      {/* Podium 3 Besar */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((student, idx) => {
            const badges = [
              { label: 'Juara #1', bg: 'bg-amber-200' },
              { label: 'Juara #2', bg: 'bg-zinc-200' },
              { label: 'Juara #3', bg: 'bg-orange-200' },
            ];
            return (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.06 }}
                className="bg-white p-5 rounded-2xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-black border border-zinc-900 ${badges[idx].bg}`}
                  >
                    {badges[idx].label}
                  </span>
                  <Trophy
                    className={`w-5 h-5 ${idx === 0 ? 'text-amber-500' : 'text-zinc-400'}`}
                  />
                </div>

                <div>
                  <p className="font-black text-base text-zinc-900 truncate">
                    {student.nama_pengguna || 'Mahasiswa'}
                  </p>
                  <p className="text-xs font-semibold text-zinc-500">
                    Akumulasi total: {student.total_points || 0} pts
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-200 flex items-baseline justify-between">
                  <span className="text-[11px] font-bold text-zinc-500">Skor Bulan Ini</span>
                  <span className="text-xl font-black text-[#047857]">
                    {student.monthly_points || 0} pts
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Tabel Seluruh Mahasiswa */}
      <div className="bg-white rounded-2xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] overflow-hidden">
        <div className="p-4 border-b-2 border-zinc-900 bg-[#F6F5F0] flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-zinc-900 flex items-center gap-2">
            <Medal className="w-4 h-4 text-[#047857]" />
            Klasemen Lengkap Mahasiswa
          </span>
          <span className="text-xs font-bold text-zinc-600">{leaders.length} Peserta</span>
        </div>

        <div className="divide-y divide-zinc-200">
          {leaders.map((item, idx) => {
            const isMe = item.id === currentUserId;
            return (
              <div
                key={item.id}
                className={`px-5 py-4 flex items-center justify-between gap-4 ${
                  isMe ? 'bg-emerald-50/90' : 'hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-zinc-900 text-white font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <p className="font-extrabold text-sm text-zinc-900 truncate">
                      {item.nama_pengguna || 'Mahasiswa'}{' '}
                      {isMe && (
                        <span className="ml-1.5 text-[10px] font-black px-2 py-0.5 rounded bg-[#047857] text-white">
                          Kamu
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] font-semibold text-zinc-500">
                      Total akumulasi: {item.total_points || 0} pts
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm sm:text-base font-black text-[#047857]">
                    {item.monthly_points || 0} pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}