'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Mail, User, CheckCircle2, History, GraduationCap } from 'lucide-react';
import { ClickableSprout } from '@/components/BotanicalDecor';

const pnbMajors = [
  'Jurusan Teknik Elektro',
  'Jurusan Teknik Sipil',
  'Jurusan Teknik Mesin',
  'Jurusan Pariwisata',
  'Jurusan Akuntansi',
  'Jurusan Administrasi Niaga',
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
        <div className="px-5 py-3.5 rounded-xl bg-white border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] text-xs font-extrabold text-[#064E3B]">
          Memuat profil mahasiswa PNB...
        </div>
      </div>
    );
  }

  const totalPoints = profile.total_points || 0;
  const monthlyPoints = profile.monthly_points || 0;

  return (
    <div className="max-w-2xl mx-auto space-y-7 pb-12">
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[5px_5px_0px_#064E3B] space-y-6">
        <div className="border-b-2 border-[#EDE8DF] pb-5 space-y-2">
          <ClickableSprout label="Politeknik Negeri Bali" />
          <h1 className="text-2xl sm:text-3xl font-black text-[#064E3B] tracking-tight pt-1">
            Profil &amp; Catatan Poin
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75">
            Identitas mahasiswa dan jurusan akan tampil pada klasemen bulanan kampus PNB.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F6F5F0] border-2 border-[#064E3B]">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#064E3B]/70">
              Saldo Akumulasi
            </p>
            <p className="text-xl font-black text-[#064E3B] mt-1">{totalPoints} pts</p>
          </div>

          <div className="p-4 rounded-xl bg-[#D1FAE5] border-2 border-[#064E3B]">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#064E3B]">
              Poin Bulan Ini
            </p>
            <p className="text-xl font-black text-[#047857] mt-1">{monthlyPoints} pts</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#064E3B] mb-1.5">
              Email Akun
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#064E3B]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                disabled
                value={profile.email || ''}
                className="w-full pl-10 pr-4 py-2.5 bg-[#EDE8DF]/60 border-2 border-[#064E3B]/30 rounded-xl text-[#064E3B]/60 text-sm font-semibold cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#064E3B] mb-1.5">
              Nama Tampilan (Leaderboard)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#047857] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap atau panggilan"
                className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-bold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#064E3B] mb-1.5">
              Jurusan di Politeknik Negeri Bali
            </label>
            <div className="relative">
              <GraduationCap className="w-4 h-4 text-[#047857] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <select
                value={faculty}
                onChange={(e) => setFaculty(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-bold focus:outline-none"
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
              className={`text-xs font-extrabold p-3.5 rounded-xl border-2 flex items-center gap-2 ${
                message.isError
                  ? 'bg-rose-50 text-rose-900 border-rose-700'
                  : 'bg-[#D1FAE5] text-[#064E3B] border-[#064E3B]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-[#064E3B] hover:bg-[#047857] disabled:opacity-50 text-white font-extrabold py-3.5 rounded-xl text-xs sm:text-sm border-2 border-[#064E3B] shadow-[3px_3px_0px_#047857] transition cursor-pointer"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil Mahasiswa PNB'}
          </button>
        </form>
      </div>

      {/* Riwayat Aktivitas Poin */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] space-y-4">
        <div className="flex items-center gap-2 border-b-2 border-[#EDE8DF] pb-3">
          <History className="w-5 h-5 text-[#047857]" />
          <h2 className="font-black text-base sm:text-lg text-[#064E3B]">
            Riwayat Aktivitas Poin
          </h2>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs font-medium text-[#064E3B]/60 py-4 text-center">
            Belum ada catatan transaksi poin. Mulai misi, kuis, atau check-in spot kampus PNB!
          </p>
        ) : (
          <div className="divide-y divide-[#EDE8DF]">
            {logs.map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#064E3B]">{log.title}</p>
                  <p className="text-[11px] font-semibold text-[#064E3B]/60">
                    {new Date(log.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <span
                  className={`text-xs font-black px-2.5 py-1 rounded-md border border-[#064E3B] ${
                    log.amount >= 0 ? 'bg-[#D1FAE5] text-[#064E3B]' : 'bg-rose-100 text-rose-900'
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
