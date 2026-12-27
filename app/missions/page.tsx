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
    <div className="space-y-7 pb-12">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className={`fixed top-5 right-5 z-50 max-w-sm px-5 py-3.5 rounded-xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] text-xs font-extrabold ${
              toast.isError ? 'bg-rose-100 text-rose-900' : 'bg-emerald-100 text-zinc-900'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cameraMission && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-zinc-950/75 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 12 }}
              className="bg-white rounded-2xl border-2 border-zinc-900 shadow-[6px_6px_0px_#18181B] w-full max-w-md overflow-hidden"
            >
              <div className="p-4 border-b-2 border-zinc-900 flex items-center justify-between bg-[#F6F5F0]">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-[#047857]">
                    Kamera Bukti Aksi
                  </p>
                  <h3 className="font-black text-sm text-zinc-900">{cameraMission.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={closeCameraModal}
                  className="p-1.5 rounded-lg bg-white border border-zinc-900 text-zinc-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div className="relative aspect-[4/3] bg-zinc-900 rounded-xl overflow-hidden border-2 border-zinc-900 flex items-center justify-center">
                  {cameraError ? (
                    <p className="text-xs font-semibold text-white text-center px-6">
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
                      className="py-2.5 px-4 rounded-xl border-2 border-zinc-900 bg-[#F6F5F0] text-zinc-900 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Foto Ulang
                    </button>
                    <button
                      type="button"
                      disabled={uploadingId === cameraMission.id}
                      onClick={() => uploadFileToSupabase(cameraMission.id, capturedBlob, 'jpg')}
                      className="py-2.5 px-4 rounded-xl border-2 border-zinc-900 bg-[#047857] text-white text-xs font-extrabold shadow-[2px_2px_0px_#18181B] cursor-pointer"
                    >
                      {uploadingId === cameraMission.id ? 'Mengirim...' : 'Kirim ke Admin'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!!cameraError}
                    onClick={takeSnapshot}
                    className="w-full py-3 rounded-xl border-2 border-zinc-900 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Aperture className="w-4 h-4 text-emerald-400" />
                    Jepret Foto Sekarang
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#047857]">
            Verifikasi Berbasis Bukti Nyata
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight mt-0.5">
            Misi &amp; Tantangan Kampus
          </h1>
          <p className="text-xs sm:text-sm font-medium text-zinc-600 mt-1">
            Poin baru akan masuk ke akun dan klasemen setelah foto dinilai{' '}
            <strong className="text-zinc-900">Valid</strong> oleh Admin.
          </p>
        </div>

        <div className="flex bg-[#F6F5F0] p-1 rounded-xl border-2 border-zinc-900 w-fit">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'daily', label: 'Daily' },
            { id: 'challenge', label: 'Challenge' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                filter === tab.id ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMissions.map((m) => {
          const sub = submissions.find((s) => s.mission_id === m.id);
          const canSubmit = !sub || sub.status === 'rejected';

          return (
            <div
              key={m.id}
              className="bg-white p-6 rounded-2xl border-2 border-zinc-900 shadow-[4px_4px_0px_#18181B] flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex justify-between items-center gap-2 mb-3">
                  <span className="text-[10px] uppercase font-black px-2.5 py-1 rounded-md bg-[#F6F5F0] border border-zinc-900 text-zinc-900">
                    {m.type === 'challenge' ? 'Green Challenge' : 'Daily Mission'}
                  </span>
                  <span className="text-xs font-black bg-emerald-100 text-zinc-900 px-3 py-1 rounded-md border border-zinc-900">
                    +{m.points_reward} pts
                  </span>
                </div>

                <h3 className="font-black text-lg text-zinc-900 leading-snug">{m.title}</h3>
                <p className="text-xs sm:text-sm font-medium text-zinc-600 mt-1.5 leading-relaxed">
                  {m.description}
                </p>
              </div>

              <div className="space-y-3">
                {sub && (
                  <div
                    className={`p-3 rounded-xl text-xs font-extrabold flex items-center gap-2 border-2 ${
                      sub.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-600'
                        : sub.status === 'rejected'
                        ? 'bg-rose-50 text-rose-900 border-rose-600'
                        : 'bg-amber-50 text-amber-900 border-amber-500'
                    }`}
                  >
                    {sub.status === 'approved' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>Valid — Poin (+{m.points_reward} pts) telah ditambahkan!</span>
                      </>
                    ) : sub.status === 'rejected' ? (
                      <>
                        <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                        <span>Tidak Valid — Silakan ambil atau unggah foto bukti baru.</span>
                      </>
                    ) : (
                      <>
                        <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>Menunggu Validasi Admin...</span>
                      </>
                    )}
                  </div>
                )}

                {canSubmit && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={uploadingId === m.id}
                      onClick={() => openLiveCamera(m)}
                      className="bg-[#047857] hover:bg-emerald-800 text-white text-xs font-extrabold py-3 px-3 rounded-xl border-2 border-zinc-900 shadow-[2px_2px_0px_#18181B] flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      Buka Kamera
                    </button>

                    <label className="cursor-pointer bg-[#F6F5F0] hover:bg-zinc-200/70 text-zinc-900 text-xs font-extrabold py-3 px-3 rounded-xl border-2 border-zinc-900 flex items-center justify-center gap-1.5 transition">
                      <Upload className="w-4 h-4" />
                      {uploadingId === m.id ? 'Mengunggah...' : 'Pilih Galeri'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingId === m.id}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const ext = file.name.split('.').pop() || 'jpg';
                            uploadFileToSupabase(m.id, file, ext);
                          }
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
