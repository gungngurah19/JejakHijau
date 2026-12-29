'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  X,
  Aperture,
} from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

export default function MissionsPage() {
  const [missions, setMissions] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'daily' | 'challenge'>('all');
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  const [cameraMission, setCameraMission] = useState<any | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const showToast = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 4000);
  };

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const { data: miss } = await supabase.from('missions').select('*').eq('is_active', true);
    const { data: subs } = await supabase
      .from('mission_submissions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setMissions(miss || []);
    setSubmissions(subs || []);
  };

  useEffect(() => {
    loadData();
    return () => stopCamera();
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const openLiveCamera = async (mission: any) => {
    setCameraMission(mission);
    setCapturedBlob(null);
    setCapturedPreview(null);
    setCameraError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        'Kamera tidak dapat diakses. Pastikan izin kamera di browser aktif atau gunakan tombol Pilih Galeri.'
      );
    }
  };

  const closeCameraModal = () => {
    stopCamera();
    setCameraMission(null);
    setCapturedBlob(null);
    setCapturedPreview(null);
  };

  const takeSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          setCapturedBlob(blob);
          setCapturedPreview(URL.createObjectURL(blob));
          stopCamera();
        }
      },
      'image/jpeg',
      0.85
    );
  };

  const uploadFileToSupabase = async (missionId: string, fileOrBlob: File | Blob, ext = 'jpg') => {
    if (!userId) return;
    setUploadingId(missionId);

    const fileName = `${userId}-${missionId}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('bukti-misi')
      .upload(fileName, fileOrBlob, { contentType: 'image/jpeg' });

    if (uploadError) {
      showToast('Gagal mengunggah foto: ' + uploadError.message, true);
      setUploadingId(null);
      return;
    }

    const { data: urlData } = supabase.storage.from('bukti-misi').getPublicUrl(fileName);

    const existingRejected = submissions.find(
      (s) => s.mission_id === missionId && s.status === 'rejected'
    );

    if (existingRejected) {
      await supabase
        .from('mission_submissions')
        .update({
          photo_url: urlData.publicUrl,
          status: 'pending',
          admin_note: null,
          created_at: new Date().toISOString(),
        })
        .eq('id', existingRejected.id);
    } else {
      await supabase.from('mission_submissions').insert({
        user_id: userId,
        mission_id: missionId,
        photo_url: urlData.publicUrl,
        status: 'pending',
      });
    }

    showToast('Foto bukti terkirim! Menunggu validasi admin untuk pencairan poin.');
    setUploadingId(null);
    closeCameraModal();
    loadData();
  };

  const filteredMissions = missions.filter((m) =>
    filter === 'all' ? true : m.type === filter
  );
  return (
    <div className="space-y-8 pb-12">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-5 right-5 z-50 max-w-sm px-5 py-3.5 rounded-2xl border shadow-lg text-xs font-bold ${
              toast.isError
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-[#E6F4EE] text-[#0A4D37] border-[#0D6E4F]/25'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Kamera Langsung */}
      <AnimatePresence>
        {cameraMission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0D241C]/65 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className="bg-white rounded-[2rem] border border-[#DCE4DC] shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-5 border-b border-[#EFECE4] flex items-center justify-between bg-[#F7F5EE]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D6E4F]">
                    Kamera Bukti Aksi
                  </p>
                  <h3 className="font-extrabold text-sm text-[#0D241C]">{cameraMission.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={closeCameraModal}
                  className="p-2 rounded-xl bg-white border border-[#DCE4DC] text-[#0D241C] hover:bg-[#F7F5EE] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="relative aspect-[4/3] bg-zinc-900 rounded-2xl overflow-hidden border border-[#DCE4DC] flex items-center justify-center">
                  {cameraError ? (
                    <p className="text-xs font-medium text-white text-center px-6">
                      {cameraError}
                    </p>
                  ) : capturedPreview ? (
                    <img
                      src={capturedPreview}
                      alt="Hasil Jepretan"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {capturedPreview && capturedBlob ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => openLiveCamera(cameraMission)}
                      className="py-3 px-4 rounded-2xl border border-[#DCE4DC] bg-[#F7F5EE] hover:bg-[#EFECE4] text-[#0D241C] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Foto Ulang
                    </button>
                    <button
                      type="button"
                      disabled={uploadingId === cameraMission.id}
                      onClick={() => uploadFileToSupabase(cameraMission.id, capturedBlob, 'jpg')}
                      className="py-3 px-4 rounded-2xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white text-xs font-bold shadow-md shadow-[#0D6E4F]/20 cursor-pointer transition"
                    >
                      {uploadingId === cameraMission.id ? 'Mengirim...' : 'Kirim ke Admin'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!!cameraError}
                    onClick={takeSnapshot}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#0D6E4F]/20"
                  >
                    <Aperture className="w-4 h-4 text-[#A7F3D0]" />
                    Jepret Foto Sekarang
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Halaman */}
      <div className="relative overflow-hidden bg-white p-7 md:p-9 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 relative z-10">
          <ClickableSprout label="Verifikasi Bukti Nyata" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D241C] tracking-tight">
            Misi &amp; Tantangan Kampus
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 max-w-xl">
            Poin akan cair ke akun dan klasemen bulanan setelah foto bukti dinilai{' '}
            <strong className="text-[#0D6E4F]">Valid</strong> oleh Admin PNB.
          </p>
        </div>

        <div className="relative z-10 flex bg-[#F7F5EE] p-1.5 rounded-2xl border border-[#E4E0D5] w-fit">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'daily', label: 'Daily' },
            { id: 'challenge', label: 'Challenge' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as any)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filter === tab.id
                  ? 'bg-white text-[#0D241C] shadow-xs'
                  : 'text-[#0D241C]/60 hover:text-[#0D241C]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="hidden xl:block absolute -bottom-4 -right-4 opacity-50 pointer-events-none">
          <BotanicalCorner />
        </div>
      </div>

      {/* Daftar Kartu Misi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMissions.map((m) => {
          const sub = submissions.find((s) => s.mission_id === m.id);
          const canSubmit = !sub || sub.status === 'rejected';

          return (
            <motion.div
              key={m.id}
              whileHover={{ y: -3 }}
              className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex justify-between items-center gap-2 mb-3">
                  <span
                    className={`text-[10px] uppercase font-extrabold px-3 py-1 rounded-full border ${
                      m.type === 'challenge'
                        ? 'bg-amber-50 text-amber-900 border-amber-200'
                        : 'bg-[#F7F5EE] text-[#0D241C] border-[#E4E0D5]'
                    }`}
                  >
                    {m.type === 'challenge' ? 'Green Challenge' : 'Daily Mission'}
                  </span>
                  <span className="text-xs font-extrabold bg-[#E6F4EE] text-[#0D6E4F] px-3 py-1 rounded-full border border-[#0D6E4F]/15">
                    +{m.points_reward} pts
                  </span>
                </div>

                <h3 className="font-extrabold text-lg text-[#0D241C] leading-snug">{m.title}</h3>
                <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 mt-1.5 leading-relaxed">
                  {m.description}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#EFECE4]">
                {sub && (
                  <div
                    className={`p-3.5 rounded-2xl text-xs font-bold space-y-1 border ${
                      sub.status === 'approved'
                        ? 'bg-[#E6F4EE] text-[#0A4D37] border-[#0D6E4F]/20'
                        : sub.status === 'rejected'
                        ? 'bg-rose-50 text-rose-900 border-rose-200'
                        : 'bg-amber-50 text-amber-900 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {sub.status === 'approved' ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-[#0D6E4F] shrink-0" />
                          <span>Valid — Poin (+{m.points_reward} pts) telah ditambahkan!</span>
                        </>
                      ) : sub.status === 'rejected' ? (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>Tidak Valid — Silakan ambil atau unggah foto bukti baru.</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Menunggu Validasi Admin...</span>
                        </>
                      )}
                    </div>

                    {sub.status === 'rejected' && sub.admin_note && (
                      <p className="text-[11px] font-semibold text-rose-700 pl-6">
                        Catatan Admin: &ldquo;{sub.admin_note}&rdquo;
                      </p>
                    )}
                  </div>
                )}

                {canSubmit && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      disabled={uploadingId === m.id}
                      onClick={() => openLiveCamera(m)}
                      className="bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] hover:from-[#0A573E] hover:to-[#07422F] text-white text-xs font-bold py-3 px-3 rounded-2xl shadow-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-[#A7F3D0]" />
                      Buka Kamera
                    </motion.button>

                    <label className="cursor-pointer bg-[#F7F5EE] hover:bg-[#EFECE4] text-[#0D241C] text-xs font-bold py-3 px-3 rounded-2xl border border-[#DCE4DC] flex items-center justify-center gap-1.5 transition">
                      <Upload className="w-4 h-4 text-[#0D6E4F]" />
                      {uploadingId === m.id ? 'Mengunggah...' : 'Pilih Galeri'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingId === m.id}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadFileToSupabase(m.id, f, f.name.split('.').pop() || 'jpg');
                          }
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
