'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Camera, CheckCircle, Clock } from 'lucide-react';

export default function MissionsPage() {
  const [missions, setMissions] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);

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

    // 1. Upload foto ke Supabase Storage ('bukti-misi')
    const { error: uploadError } = await supabase.storage
      .from('bukti-misi')
      .upload(fileName, file);

    if (uploadError) {
      alert('Gagal mengunggah foto: ' + uploadError.message);
      setUploadingId(null);
      return;
    }

    // 2. Ambil Public URL foto
    const { data: urlData } = supabase.storage.from('bukti-misi').getPublicUrl(fileName);

    // 3. Simpan laporan ke tabel mission_submissions
    const { error: dbError } = await supabase.from('mission_submissions').insert({
      user_id: userId,
      mission_id: missionId,
      photo_url: urlData.publicUrl,
      status: 'pending',
    });

    if (dbError) alert('Gagal menyimpan data: ' + dbError.message);
    else alert('Bukti foto berhasil dikirim! Menunggu persetujuan admin.');

    setUploadingId(null);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Daily Mission & Green Challenge 🌿</h1>
        <p className="text-sm text-slate-500">Lakukan aksi ramah lingkungan dan unggah foto sebagai bukti untuk mendapatkan poin.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {missions.map((m) => {
          const sub = submissions.find((s) => s.mission_id === m.id);
          return (
            <div key={m.id} className="bg-white p-6 rounded-2xl border border-slate-100 flex flex-col justify-between gap-4">
              <div>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className="text-xs uppercase font-bold px-2.5 py-1 rounded-md bg-teal-50 text-teal-700">
                    {m.type}
                  </span>
                  <span className="text-sm font-bold text-emerald-700">+{m.points_reward} pts</span>
                </div>
                <h3 className="font-bold text-lg text-slate-800">{m.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{m.description}</p>
              </div>

              {sub ? (
                <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  sub.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {sub.status === 'approved' ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                  Status: {sub.status === 'approved' ? 'Disetujui (Poin Diterima)' : 'Menunggu Verifikasi Admin'}
                </div>
              ) : (
                <label className="cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition">
                  <Camera className="w-4 h-4" />
                  {uploadingId === m.id ? 'Mengunggah Foto...' : 'Unggah Foto Bukti'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingId === m.id}
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleUploadProof(m.id, e.target.files[0]);
                    }}
                  />
                </label>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
