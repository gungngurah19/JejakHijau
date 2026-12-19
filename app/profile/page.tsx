'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, User, Award, Sparkles, GraduationCap, CheckCircle2 } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [nama, setNama] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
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
      setMessage({ text: 'Yeay! Nama Explorer kamu berhasil diperbarui.', isError: false });
    }
  };

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl border-2 border-emerald-100 shadow-sm text-sm font-bold text-emerald-800">
          <span className="text-xl animate-bounce">🌱</span> Memuat profil mahasiswa...
        </div>
      </div>
    );
  }

  // Hitung badge level mahasiswa berdasarkan poin
  const points = profile.total_points || 0;
  const badgeTitle =
    points >= 500
      ? 'Eco Ambassador Kampus 👑'
      : points >= 200
      ? 'Green Campus Explorer 🌿'
      : 'Eco Freshmen 🌱';

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-6 px-2">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-lg bg-white/95 backdrop-blur-xl p-7 md:p-10 rounded-[2rem] shadow-xl shadow-emerald-900/10 border-2 border-emerald-100 space-y-6"
      >
        {/* Header & Avatar Interaktif */}
        <div className="flex flex-col items-center text-center">
          <motion.div
            whileHover={{ scale: 1.08 }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-3xl flex flex-col items-center justify-center shadow-lg shadow-emerald-500/25 mb-3 cursor-pointer select-none"
          >
            <span className="text-3xl">🧑‍🎓</span>
            <span className="text-[10px] font-black text-emerald-950 mt-0.5">EXPLORER</span>
          </motion.div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-[11px] font-extrabold tracking-wide uppercase mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            {badgeTitle}
          </div>

          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Profil <span className="text-emerald-600">Mahasiswa</span>
          </h1>
          <p className="text-xs md:text-sm font-medium text-slate-600 mt-1">
            Kelola identitas Green Explorer dan pantau koleksi poinmu.
          </p>
        </div>

        {/* Kartu Poin & Status */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="bg-gradient-to-br from-emerald-50 via-teal-50 to-lime-50 p-5 rounded-2xl border-2 border-emerald-100 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-white rounded-2xl flex items-center justify-center shadow-xs border border-emerald-100 text-xl">
              ⭐
            </div>
            <div>
              <p className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider">
                Total Poin Aktif
              </p>
              <p className="text-xs font-medium text-slate-600 capitalize">
                Role: {profile.role || 'Mahasiswa'}
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-2xl font-black text-emerald-700">{points}</span>
            <span className="text-xs font-extrabold text-emerald-600 ml-1">pts</span>
          </div>
        </motion.div>

        {/* Form Edit Profil */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Akun Terdaftar
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                disabled
                value={profile.email || ''}
                className="w-full pl-10 pr-4 py-3 bg-slate-100/80 border-2 border-slate-200 rounded-2xl text-slate-500 text-sm font-semibold cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              Nama Pengguna / Panggilan
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Masukkan nama tampilan kamu"
                className="w-full pl-10 pr-4 py-3 bg-slate-50/70 focus:bg-white border-2 border-slate-200 rounded-2xl text-slate-900 text-sm font-semibold placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition"
              />
            </div>
          </div>

          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`text-xs font-bold p-3.5 rounded-2xl border flex items-center gap-2 ${
                  message.isError
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{message.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={saving}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition cursor-pointer mt-2"
          >
            <Sparkles className="w-4 h-4" />
            {saving ? 'Menyimpan Perubahan...' : 'Simpan Profil Mahasiswa'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
