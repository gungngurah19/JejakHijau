'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Trophy, CalendarClock, Medal } from 'lucide-react';
import { ClickableSprout } from '@/components/BotanicalDecor';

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
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <ClickableSprout label={`Periode ${monthLabel}`} />
          <h1 className="text-2xl sm:text-3xl font-black text-[#064E3B] tracking-tight pt-1">
            Leaderboard Mahasiswa PNB
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75">
            Klasemen dihitung berdasarkan poin valid yang terkumpul selama bulan berjalan.
          </p>
        </div>

        <div className="px-4 py-3 rounded-xl bg-[#FEF3C7] border-2 border-[#064E3B] flex items-center gap-3 self-start md:self-auto">
          <CalendarClock className="w-5 h-5 text-[#064E3B] shrink-0" />
          <div>
            <p className="text-[10px] font-black uppercase tracking-wider text-[#064E3B]/75">
              Reset Klasemen
            </p>
            <p className="text-xs font-black text-[#064E3B]">{daysLeft} hari lagi (Tgl 1)</p>
          </div>
        </div>
      </div>

      {/* Podium 3 Besar */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((student, idx) => {
            const badges = [
              { label: 'Peringkat #1', bg: 'bg-[#FEF3C7]' },
              { label: 'Peringkat #2', bg: 'bg-[#D1FAE5]' },
              { label: 'Peringkat #3', bg: 'bg-[#F6F5F0]' },
            ];
            return (
              <div
                key={student.id}
                className="bg-white p-5 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-black border border-[#064E3B] text-[#064E3B] ${badges[idx].bg}`}
                  >
                    {badges[idx].label}
                  </span>
                  <Trophy
                    className={`w-5 h-5 ${idx === 0 ? 'text-amber-500' : 'text-[#047857]'}`}
                  />
                </div>

                <div>
                  <p className="font-black text-base text-[#064E3B] truncate">
                    {student.nama_pengguna || 'Mahasiswa PNB'}
                  </p>
                  <p className="text-[11px] font-bold text-[#047857] truncate">
                    {student.faculty || 'Politeknik Negeri Bali'}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#EDE8DF] flex items-baseline justify-between">
                  <span className="text-[11px] font-bold text-[#064E3B]/70">Skor Bulan Ini</span>
                  <span className="text-xl font-black text-[#047857]">
                    {student.monthly_points || 0} pts
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Klasemen Lengkap */}
      <div className="bg-white rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] overflow-hidden">
        <div className="p-4 border-b-2 border-[#064E3B] bg-[#F6F5F0] flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-[#064E3B] flex items-center gap-2">
            <Medal className="w-4 h-4 text-[#047857]" />
            Klasemen Lengkap Mahasiswa PNB
          </span>
          <span className="text-xs font-bold text-[#064E3B]/75">{leaders.length} Peserta</span>
        </div>

        <div className="divide-y divide-[#EDE8DF]">
          {leaders.map((item, idx) => {
            const isMe = item.id === currentUserId;
            return (
              <div
                key={item.id}
                className={`px-5 py-4 flex items-center justify-between gap-4 ${
                  isMe ? 'bg-[#D1FAE5]/60' : 'hover:bg-[#F6F5F0]/60'
                }`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#064E3B] text-white font-black text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <p className="font-extrabold text-sm text-[#064E3B] truncate">
                      {item.nama_pengguna || 'Mahasiswa PNB'}{' '}
                      {isMe && (
                        <span className="ml-1.5 text-[10px] font-black px-2 py-0.5 rounded bg-[#047857] text-white">
                          Kamu
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] font-semibold text-[#064E3B]/65 truncate">
                      {item.faculty || 'Politeknik Negeri Bali'} • Total: {item.total_points || 0} pts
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
