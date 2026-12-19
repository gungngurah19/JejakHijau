'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, CheckCircle2, Clock, Sparkles, GraduationCap, XCircle, Leaf, Flame } from 'lucide-react';

export default function MissionsPage() {
  const [missions, setMissions] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'daily' | 'challenge'>('all');
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  const showToast = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 4000);
  };

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data: miss } = await supabase.from('missions').select('*').eq('is_active', true);
    const { data: subs } = await supabase.from('mission_submissions').select('*').eq('user_id', user.id);

    setMissions(miss || []);
    setSubmissions(subs || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadProof = async (missionId: string, file: File) => {
    if (!file || !userId) return;
    setUploadingId(missionId);

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${missionId}-${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('bukti-misi')
      .upload(fileName, file);

    if (uploadError) {
      showToast('Gagal mengunggah foto: ' + uploadError.message, true);
      setUploadingId(null);
      return;
    }

    const { data: urlData } = supabase.storage.from('bukti-misi').getPublicUrl(fileName);

    const { error: dbError } = await supabase.from('mission_submissions').insert({
      user_id: userId,
      mission_id: missionId,
      photo_url: urlData.publicUrl,
      status: 'pending',
    });

    if (dbError) {
      showToast('Gagal menyimpan data: ' + dbError.message, true);
    } else {
      showToast('Yeay! Bukti foto berhasil dikirim. Tunggu review admin kampus ya!');
    }

    setUploadingId(null);
    loadData();
  };

  const filteredMissions = missions.filter((m) =>
    filter === 'all' ? true : m.type === filter
  );

  const completedCount = submissions.filter((s) => s.status === 'approved').length;

  return (
    <div className="space-y-8 pb-10">
      {/* Toast Notifikasi Melayang */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className={`fixed top-5 right-5 z-50 max-w-sm px-5 py-3.5 rounded-2xl shadow-xl border-2 text-xs font-extrabold flex items-center gap-2.5 ${
              toast.isError
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-emerald-50 text-emerald-900 border-emerald-200'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Banner Header Campus Green Tourism */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-lime-50 p-6 md:p-8 rounded-[2rem] border-2 border-emerald-100 shadow-lg shadow-emerald-900/5 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="flex items-start sm:items-center gap-4">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-3xl flex flex-col items-center justify-center shadow-md shadow-emerald-500/20 shrink-0 select-none"
          >
            <span className="text-3xl">🌿</span>
            <span className="text-[10px] font-black text-emerald-950">MISI</span>
          </motion.div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-emerald-800 text-[11px] font-extrabold tracking-wide uppercase mb-1.5 border border-emerald-100">
              <GraduationCap className="w-3.5 h-3.5" />
              Campus Green Tourism
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Misi &amp; <span className="text-emerald-600">Tantangan Kampus</span>
            </h1>
            <p className="text-xs md:text-sm font-medium text-slate-600 mt-1">
              Lakukan aksi hijau di area kampus, unggah foto bukti &amp; panen poin reward!
            </p>
          </div>
        </div>

        {/* Statistik Progres Misi */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border-2 border-emerald-100 shadow-sm flex items-center gap-3 self-start md:self-auto"
        >
          <span className="text-2xl">🏆</span>
          <div>
            <p className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider">
              Misi Selesai
            </p>
            <p className="text-xl font-black text-slate-900">
              {completedCount} <span className="text-xs font-bold text-slate-500">/ {missions.length} Misi</span>
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Filter Tab Kategori */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit border border-slate-200/70">
          {[
            { id: 'all', label: 'Semua Misi' },
            { id: 'daily', label: '🌱 Daily Mission' },
            { id: 'challenge', label: '🔥 Green Challenge' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`relative z-10 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                filter === tab.id ? 'text-emerald-900' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {filter === tab.id && (
                <motion.div
                  layoutId="missionFilterIndicator"
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="absolute inset-0 bg-white rounded-xl shadow-xs -z-10"
                />
              )}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Kartu Misi */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence>
          {filteredMissions.map((m) => {
            const sub = submissions.find((s) => s.mission_id === m.id);
            const isChallenge = m.type === 'challenge';

            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.25 }}
                key={m.id}
                className="bg-white/95 backdrop-blur-xl p-6 md:p-7 rounded-[2rem] border-2 border-emerald-100/90 shadow-lg shadow-emerald-900/5 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] uppercase font-extrabold px-3 py-1 rounded-full ${
                        isChallenge
                          ? 'bg-amber-100/80 text-amber-800 border border-amber-200'
                          : 'bg-teal-100/80 text-teal-800 border border-teal-200'
                      }`}
                    >
                      {isChallenge ? <Flame className="w-3.5 h-3.5" /> : <Leaf className="w-3.5 h-3.5" />}
                      {m.type === 'challenge' ? 'Green Challenge' : 'Daily Mission'}
                    </span>

                    <span className="text-xs font-black bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
                      +{m.points_reward} pts
                    </span>
                  </div>

                  <h3 className="font-black text-lg md:text-xl text-slate-900 leading-snug">
                    {m.title}
                  </h3>
                  <p className="text-xs md:text-sm font-medium text-slate-600 mt-1.5 leading-relaxed">
                    {m.description}
                  </p>
                </div>

                {/* Area Status atau Upload Bukti Foto */}
                <div>
                  {sub ? (
                    <div
                      className={`p-3.5 rounded-2xl text-xs font-extrabold flex items-center justify-between gap-2 border ${
                        sub.status === 'approved'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : sub.status === 'rejected'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {sub.status === 'approved' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : sub.status === 'rejected' ? (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                        )}
                        <span>
                          {sub.status === 'approved'
                            ? 'Disetujui! Poin sudah masuk ke akunmu 🎉'
                            : sub.status === 'rejected'
                            ? 'Ditolak Admin. Yuk coba unggah ulang!'
                            : 'Menunggu verifikasi Admin Kampus...'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <motion.label
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      className="cursor-pointer bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs md:text-sm font-extrabold py-3.5 px-5 rounded-2xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition select-none"
                    >
                      <Camera className="w-4 h-4" />
                      {uploadingId === m.id ? 'Mengunggah Foto Bukti...' : 'Ambil / Unggah Foto Bukti'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingId === m.id}
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleUploadProof(m.id, e.target.files[0]);
                        }}
                      />
                    </motion.label>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredMissions.length === 0 && (
          <div className="md:col-span-2 bg-white/90 p-10 rounded-[2rem] border-2 border-dashed border-emerald-200 text-center space-y-1">
            <p className="text-sm font-extrabold text-slate-800">Belum ada misi di kategori ini.</p>
            <p className="text-xs font-medium text-slate-500">
              Cek kategori lainnya atau tunggu tantangan kampus berikutnya!
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
