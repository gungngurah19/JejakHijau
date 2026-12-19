'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Image as ImageIcon,
  Award,
  Layers,
  GraduationCap,
} from 'lucide-react';

export default function AdminPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pointsReward, setPointsReward] = useState('50');
  const [type, setType] = useState<'daily' | 'challenge'>('daily');
  const [submittingMission, setSubmittingMission] = useState(false);

  const loadSubmissions = async () => {
    const { data } = await supabase
      .from('mission_submissions')
      .select('*, profiles(nama_pengguna, email, total_points), missions(title, points_reward)')
      .order('created_at', { ascending: false });
    setSubmissions(data || []);
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const handleAddMission = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingMission(true);

    const { error } = await supabase.from('missions').insert({
      title,
      description,
      points_reward: parseInt(pointsReward, 10),
      type,
      is_active: true,
    });

    setSubmittingMission(false);

    if (error) {
      alert('Gagal menambah misi: ' + error.message);
    } else {
      alert('Yeay! Misi kampus baru berhasil dipublikasikan!');
      setTitle('');
      setDescription('');
      setPointsReward('50');
    }
  };

  const handleApprove = async (sub: any) => {
    await supabase.from('mission_submissions').update({ status: 'approved' }).eq('id', sub.id);
    const poinBaru = (sub.profiles?.total_points || 0) + (sub.missions?.points_reward || 0);
    await supabase.from('profiles').update({ total_points: poinBaru }).eq('id', sub.user_id);
    loadSubmissions();
  };

  const handleReject = async (subId: string) => {
    await supabase.from('mission_submissions').update({ status: 'rejected' }).eq('id', subId);
    loadSubmissions();
  };

  const filteredSubmissions = submissions.filter((s) =>
    filter === 'all' ? true : s.status === filter
  );

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;

  return (
    <div className="space-y-8 pb-10">
      {/* Header Admin dengan Gaya Campus Green Tourism */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-lime-50 p-6 md:p-8 rounded-[2rem] border-2 border-emerald-100 shadow-lg shadow-emerald-900/5 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="flex items-start sm:items-center gap-4">
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-3xl flex flex-col items-center justify-center shadow-md shadow-emerald-500/20 shrink-0 select-none"
          >
            <span className="text-2xl">🛡️</span>
            <span className="text-[10px] font-black text-emerald-950">ADMIN</span>
          </motion.div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-emerald-800 text-[11px] font-extrabold tracking-wide uppercase mb-1.5 border border-emerald-100">
              <GraduationCap className="w-3.5 h-3.5" />
              Campus Green Control
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Panel <span className="text-emerald-600">Admin</span>
            </h1>
            <p className="text-xs md:text-sm font-medium text-slate-600 mt-1">
              Buat misi mahasiswa baru &amp; verifikasi bukti aksi hijau di kampus.
            </p>
          </div>
        </div>

        <motion.div
          whileHover={{ scale: 1.03 }}
          className="bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border-2 border-amber-200 shadow-sm flex items-center gap-3 self-start md:self-auto"
        >
          <span className="text-2xl">📸</span>
          <div>
            <p className="text-[11px] font-extrabold text-amber-800 uppercase tracking-wider">
              Perlu Review
            </p>
            <p className="text-xl font-black text-slate-900">{pendingCount} Bukti Foto</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Form Tambah Misi Baru */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
        className="bg-white/95 backdrop-blur-xl p-6 md:p-8 rounded-[2rem] shadow-xl shadow-emerald-900/5 border-2 border-emerald-100"
      >
        <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-emerald-50">
          <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Buat Misi atau Tantangan Kampus</h2>
            <p className="text-xs font-medium text-slate-500">
              Misi yang dipublikasikan langsung muncul di halaman Daily Mission mahasiswa.
            </p>
          </div>
        </div>

        <form onSubmit={handleAddMission} className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              Judul Misi <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Bawa Tumbler ke Kantin Teknik"
              className="w-full px-4 py-3 bg-slate-50/70 focus:bg-white border-2 border-slate-200 rounded-2xl text-slate-900 text-sm font-semibold placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                Hadiah Poin <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  required
                  min={10}
                  step={10}
                  value={pointsReward}
                  onChange={(e) => setPointsReward(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/70 focus:bg-white border-2 border-slate-200 rounded-2xl text-slate-900 text-sm font-bold focus:border-emerald-500 focus:outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
                Kategori Misi
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as 'daily' | 'challenge')}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/70 focus:bg-white border-2 border-slate-200 rounded-2xl text-slate-900 text-sm font-bold focus:border-emerald-500 focus:outline-none transition"
                >
                  <option value="daily">Daily Mission</option>
                  <option value="challenge">Green Challenge</option>
                </select>
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              Deskripsi &amp; Instruksi Foto Bukti <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan aksi hijau yang harus dilakukan mahasiswa dan foto apa yang wajib diunggah..."
              className="w-full px-4 py-3 bg-slate-50/70 focus:bg-white border-2 border-slate-200 rounded-2xl text-slate-900 text-sm font-semibold placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition"
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={submittingMission}
              className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white font-extrabold px-6 py-3.5 rounded-2xl text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {submittingMission ? 'Menyimpan Misi...' : 'Publikasikan Misi Kampus'}
            </motion.button>
          </div>
        </form>
      </motion.div>

      {/* Daftar Verifikasi Bukti Foto */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-black text-slate-900">Verifikasi Bukti Foto Mahasiswa</h2>
          </div>

          {/* Animated Filter Tabs */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit border border-slate-200/70">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'pending', label: 'Perlu Review' },
              { id: 'approved', label: 'Disetujui' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`relative z-10 px-4 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  filter === tab.id ? 'text-emerald-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {filter === tab.id && (
                  <motion.div
                    layoutId="adminFilterIndicator"
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="absolute inset-0 bg-white rounded-xl shadow-xs -z-10"
                  />
                )}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence>
            {filteredSubmissions.map((sub) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                key={sub.id}
                className="bg-white rounded-[1.75rem] border-2 border-emerald-100/80 shadow-md shadow-emerald-900/5 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 bg-emerald-50">
                    <img
                      src={sub.photo_url}
                      alt="Bukti Misi"
                      className="w-full h-full object-cover"
                    />
                    <span
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-extrabold shadow-sm ${
                        sub.status === 'approved'
                          ? 'bg-emerald-600 text-white'
                          : sub.status === 'rejected'
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {sub.status === 'approved'
                        ? 'Disetujui'
                        : sub.status === 'rejected'
                        ? 'Ditolak'
                        : 'Menunggu'}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-600 truncate">
                        🎓 {sub.profiles?.nama_pengguna || 'Mahasiswa'}
                      </span>
                      <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-full shrink-0">
                        +{sub.missions?.points_reward} pts
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900 leading-snug">
                      {sub.missions?.title}
                    </h3>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  {sub.status === 'pending' ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleReject(sub.id)}
                        className="flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold py-2.5 rounded-xl transition cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        Tolak
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleApprove(sub)}
                        className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-extrabold py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Setujui
                      </motion.button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-emerald-800 bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-100">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Verifikasi Selesai
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredSubmissions.length === 0 && (
            <div className="md:col-span-3 bg-white/90 p-10 rounded-[2rem] border-2 border-dashed border-emerald-200 text-center space-y-2">
              <ImageIcon className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-sm font-extrabold text-slate-800">
                Belum ada bukti foto di kategori ini.
              </p>
              <p className="text-xs font-medium text-slate-500">
                Foto yang diunggah mahasiswa dari halaman Daily Mission akan tampil otomatis di sini.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
