'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Mail, User, CheckCircle2, History, GraduationCap } from 'lucide-react';
import { ClickableSprout } from '@/components/BotanicalDecor';

const pnbMajors = [
  'Jurusan Teknologi Informasi',
  'Jurusan Teknik Elektro',
  'Jurusan Teknik Sipil',
  'Jurusan Teknik Mesin',
  'Jurusan Pariwisata',
  'Jurusan Akuntansi',
  'Jurusan Administrasi Bisnis',
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [nama, setNama] = useState('');
  const [faculty, setFaculty] = useState(pnbMajors[0]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    const loadProfileAndLogs = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) {
        setProfile(data);
        setNama(data.nama_pengguna || '');
        if (data.faculty && pnbMajors.includes(data.faculty)) {
          setFaculty(data.faculty);
        }
      }

      const { data: pointLogs } = await supabase
        .from('point_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(15);

      setLogs(pointLogs || []);
    };
    loadProfileAndLogs();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from('profiles')
      .update({ nama_pengguna: nama, faculty })
      .eq('id', profile.id);

    setSaving(false);
    if (error) {
      setMessage({ text: 'Gagal memperbarui profil: ' + error.message, isError: true });
    } else {
      setProfile({ ...profile, nama_pengguna: nama, faculty });
      setMessage({ text: 'Profil mahasiswa Politeknik Negeri Bali berhasil disimpan.', isError: false });
    }
  };

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="px-6 py-4 rounded-2xl bg-white border border-[#DCE4DC] shadow-sm text-xs font-bold text-[#0D6E4F]">
          Memuat profil mahasiswa PNB...
        </div>
      </div>
    );
  }

  const totalPoints = profile.total_points || 0;
  const monthlyPoints = profile.monthly_points || 0;

  return (
    <div className="max-w-2xl mx-auto space-y-7 pb-12">
      <div className="bg-white p-7 md:p-9 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] space-y-6">
        <div className="border-b border-[#EFECE4] pb-5 space-y-2">
          <ClickableSprout label="Politeknik Negeri Bali" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D241C] tracking-tight pt-1">
            Profil &amp; Catatan Poin
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65">
            Identitas mahasiswa dan jurusan akan tampil pada klasemen bulanan kampus PNB.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#F7F5EE] border border-[#E4E0D5]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D241C]/60">
              Saldo Akumulasi
            </p>
            <p className="text-xl font-extrabold text-[#0D241C] mt-1">{totalPoints} pts</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#E6F4EE] border border-[#0D6E4F]/20">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D6E4F]">
              Poin Bulan Ini
            </p>
            <p className="text-xl font-extrabold text-[#0D6E4F] mt-1">{monthlyPoints} pts</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0D241C]/75 mb-1.5">
              Email Akun
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#0D241C]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                disabled
                value={profile.email || ''}
                className="w-full pl-10 pr-4 py-3 bg-[#F7F5EE]/70 border border-[#E4E0D5] rounded-2xl text-[#0D241C]/55 text-sm font-semibold cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0D241C]/75 mb-1.5">
              Nama Tampilan (Leaderboard)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#0D6E4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap atau panggilan"
                className="w-full pl-10 pr-4 py-3 bg-[#F7F5EE]/80 focus:bg-white border border-[#DCE4DC] focus:border-[#0D6E4F] rounded-2xl text-[#0D241C] text-sm font-bold focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#0D241C]/75 mb-1.5">
              Jurusan di Politeknik Negeri Bali
            </label>
            <div className="relative">
              <GraduationCap className="w-4 h-4 text-[#0D6E4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#F7F5EE]/80 focus:bg-white border border-[#DCE4DC] focus:border-[#0D6E4F] rounded-2xl text-[#0D241C] text-sm font-bold focus:outline-none transition"
              >
                {pnbMajors.map((major) => (
                  <option key={major} value={major}>
                    {major}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {message && (
            <div
              className={`text-xs font-bold p-3.5 rounded-2xl border flex items-center gap-2 ${
                message.isError
                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                  : 'bg-[#E6F4EE] text-[#0A4D37] border-[#0D6E4F]/20'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] hover:from-[#0A573E] hover:to-[#07422F] disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-xs sm:text-sm shadow-md shadow-[#0D6E4F]/20 transition cursor-pointer"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil Mahasiswa PNB'}
          </button>
        </form>
      </div>

      {/* Riwayat Aktivitas Poin */}
      <div className="bg-white p-7 md:p-8 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#EFECE4] pb-3.5">
          <History className="w-5 h-5 text-[#0D6E4F]" />
          <h2 className="font-extrabold text-base sm:text-lg text-[#0D241C]">
            Riwayat Aktivitas Poin
          </h2>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs font-medium text-[#0D241C]/55 py-4 text-center">
            Belum ada catatan transaksi poin. Mulai misi, kuis, atau check-in spot kampus PNB!
          </p>
        ) : (
          <div className="divide-y divide-[#EFECE4]">
            {logs.map((log) => (
              <div key={log.id} className="py-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs sm:text-sm font-bold text-[#0D241C]">{log.title}</p>
                  <p className="text-[11px] font-medium text-[#0D241C]/55">
                    {new Date(log.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full border ${
                    log.amount >= 0
                      ? 'bg-[#E6F4EE] text-[#0D6E4F] border-[#0D6E4F]/20'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {log.amount >= 0 ? `+${log.amount}` : log.amount} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}