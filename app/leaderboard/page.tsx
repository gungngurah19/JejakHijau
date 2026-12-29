'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { Trophy, CalendarClock, Medal } from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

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
        .select('id, nama_pengguna, faculty, monthly_points, total_points, current_month')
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
      <div className="relative overflow-hidden bg-white p-7 md:p-9 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2 relative z-10">
          <ClickableSprout label={`Periode ${monthLabel}`} />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D241C] tracking-tight">
            Leaderboard Mahasiswa PNB
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65">
            Klasemen dihitung berdasarkan poin valid yang terkumpul selama bulan berjalan.
          </p>
        </div>

        <div className="relative z-10 px-4 py-3.5 rounded-2xl bg-[#F7F5EE] border border-[#E4E0D5] flex items-center gap-3 self-start md:self-auto">
          <span className="w-9 h-9 rounded-xl bg-amber-100/80 flex items-center justify-center text-amber-800 shrink-0">
            <CalendarClock className="w-5 h-5" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D241C]/55">
              Reset Klasemen
            </p>
            <p className="text-xs font-extrabold text-[#0D241C]">{daysLeft} hari lagi (Tgl 1)</p>
          </div>
        </div>

        <div className="hidden xl:block absolute -bottom-4 -right-4 opacity-45 pointer-events-none">
          <BotanicalCorner />
        </div>
      </div>

      {/* Podium 3 Besar */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {topThree.map((student, idx) => {
            const styles = [
              { label: 'Peringkat #1', badge: 'bg-amber-100/90 text-amber-900 border-amber-200', ring: 'border-amber-300/70' },
              { label: 'Peringkat #2', badge: 'bg-[#E6F4EE] text-[#0D6E4F] border-[#0D6E4F]/20', ring: 'border-[#DCE4DC]' },
              { label: 'Peringkat #3', badge: 'bg-[#F7F5EE] text-[#0D241C] border-[#E4E0D5]', ring: 'border-[#DCE4DC]' },
            ];
            return (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                whileHover={{ y: -3 }}
                className={`bg-white p-6 rounded-[2rem] border ${styles[idx].ring} shadow-[0_8px_30px_rgba(13,36,28,0.03)] flex flex-col justify-between gap-4`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold border ${styles[idx].badge}`}
                  >
                    {styles[idx].label}
                  </span>
                  <Trophy
                    className={`w-5 h-5 ${idx === 0 ? 'text-amber-500' : 'text-[#0D6E4F]/60'}`}
                  />
                </div>

                <div>
                  <p className="font-extrabold text-base text-[#0D241C] truncate">
                    {student.nama_pengguna || 'Mahasiswa PNB'}
                  </p>
                  <p className="text-xs font-semibold text-[#0D6E4F] truncate mt-0.5">
                    {student.faculty || 'Politeknik Negeri Bali'}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EFECE4] flex items-baseline justify-between">
                  <span className="text-[11px] font-bold text-[#0D241C]/55">Skor Bulan Ini</span>
                  <span className="text-xl font-extrabold text-[#0D6E4F]">
                    {student.monthly_points || 0} pts
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Tabel Klasemen Lengkap */}
      <div className="bg-white rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFECE4] bg-[#F7F5EE]/70 flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D241C] flex items-center gap-2">
            <Medal className="w-4 h-4 text-[#0D6E4F]" />
            Klasemen Lengkap Mahasiswa PNB
          </span>
          <span className="text-xs font-bold text-[#0D241C]/60">{leaders.length} Peserta</span>
        </div>

        <div className="divide-y divide-[#EFECE4]">
          {leaders.map((item, idx) => {
            const isMe = item.id === currentUserId;
            return (
              <div
                key={item.id}
                className={`px-6 py-4 flex items-center justify-between gap-4 transition ${
                  isMe ? 'bg-[#E6F4EE]/55' : 'hover:bg-[#F7F5EE]/50'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-[#0D6E4F] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <p className="font-bold text-sm text-[#0D241C] truncate">
                      {item.nama_pengguna || 'Mahasiswa PNB'}{' '}
                      {isMe && (
                        <span className="ml-1.5 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#0D6E4F] text-white">
                          Kamu
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] font-medium text-[#0D241C]/55 truncate">
                      {item.faculty || 'Politeknik Negeri Bali'} · Total: {item.total_points || 0} pts
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-sm sm:text-base font-extrabold text-[#0D6E4F]">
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