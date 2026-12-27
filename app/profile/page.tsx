'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Mail, User, CheckCircle2 } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [nama, setNama] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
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
      }
    };
    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage(null);

    const { error } = await supabase
      .from('profiles')
      .update({ nama_pengguna: nama })
      .eq('id', profile.id);

    setSaving(false);
    if (error) {
      setMessage({ text: 'Gagal memperbarui profil: ' + error.message, isError: true });
    } else {
      setProfile({ ...profile, nama_pengguna: nama });
      setMessage({ text: 'Nama tampilan profil berhasil diperbarui.', isError: false });
    }
  };

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="px-5 py-3.5 rounded-xl bg-white border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] text-xs font-extrabold text-zinc-900">
          Memuat profil mahasiswa...
        </div>
      </div>
    );
  }

  const totalPoints = profile.total_points || 0;
  const monthlyPoints = profile.monthly_points || 0;

  return (
    <div className="max-w-xl mx-auto pb-12">
      <div className="bg-white p-6 md:p-9 rounded-2xl border-2 border-zinc-900 shadow-[5px_5px_0px_#18181B] space-y-6">
        <div className="border-b-2 border-zinc-100 pb-5">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#047857]">
            Identitas Peserta
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight mt-0.5">
            Profil Mahasiswa
          </h1>
          <p className="text-xs sm:text-sm font-medium text-zinc-600 mt-1">
            Nama tampilan ini akan muncul pada papan klasemen Leaderboard bulanan.
          </p>
        </div>

        {/* Ringkasan Poin */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F6F5F0] border-2 border-zinc-900">
            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500">
              Saldo Akumulasi
            </p>
            <p className="text-xl font-black text-zinc-900 mt-1">{totalPoints} pts</p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-100 border-2 border-zinc-900">
            <p className="text-[10px] font-black uppercase tracking-wider text-zinc-700">
              Poin Bulan Ini
            </p>
            <p className="text-xl font-black text-[#047857] mt-1">{monthlyPoints} pts</p>
          </div>
        </div>

        {/* Form Ubah Nama */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-700 mb-1.5">
              Email Akun
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                disabled
                value={profile.email || ''}
                className="w-full pl-10 pr-4 py-2.5 bg-zinc-100 border-2 border-zinc-300 rounded-xl text-zinc-500 text-sm font-semibold cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-zinc-700 mb-1.5">
              Nama Tampilan (Leaderboard)
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Masukkan nama lengkap atau panggilan"
                className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0] focus:bg-white border-2 border-zinc-900 rounded-xl text-zinc-900 text-sm font-bold focus:outline-none"
              />
            </div>
          </div>

          {message && (
            <div
              className={`text-xs font-extrabold p-3.5 rounded-xl border-2 flex items-center gap-2 ${
                message.isError
                  ? 'bg-rose-50 text-rose-900 border-rose-600'
                  : 'bg-emerald-50 text-emerald-900 border-emerald-600'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-white font-extrabold py-3.5 rounded-xl text-xs sm:text-sm border-2 border-zinc-900 shadow-[3px_3px_0px_#047857] transition cursor-pointer"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
          </button>
        </form>
      </div>
    </div>
  );
}
