'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle2, XCircle, PlusCircle, ShieldCheck } from 'lucide-react';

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
      alert('Misi baru berhasil ditambahkan!');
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
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Control Panel</h1>
            <p className="text-sm font-medium text-slate-600">
              Kelola daftar misi wisata hijau dan verifikasi bukti kegiatan pengguna.
            </p>
          </div>
        </div>

        <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-right">
          <p className="text-xs font-bold text-amber-800 uppercase">Menunggu Review</p>
          <p className="text-xl font-extrabold text-amber-900">{pendingCount} Bukti</p>
        </div>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 mb-5 border-b border-slate-100 pb-4">
          <PlusCircle className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">Buat Misi atau Tantangan Baru</h2>
        </div>

        <form onSubmit={handleAddMission} className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              Judul Misi <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Bawa Tas Belanja Kain Sendiri"
              className="w-full px-4 py-2.5 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Hadiah Poin <span className="text-rose-600">*</span>
              </label>
              <input
                type="number"
                required
                min={10}
                step={10}
                value={pointsReward}
                onChange={(e) => setPointsReward(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-bold focus:border-emerald-600 focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">
                Kategori Misi
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'daily' | 'challenge')}
                className="w-full px-4 py-2.5 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-semibold focus:border-emerald-600 focus:outline-none transition"
              >
                <option value="daily">Daily Mission</option>
                <option value="challenge">Green Challenge</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              Deskripsi & Instruksi Foto Bukti <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan langkah yang harus dilakukan pengguna dan foto apa yang wajib diunggah..."
              className="w-full px-4 py-2.5 bg-white border-2 border-slate-300 rounded-xl text-slate-900 font-medium placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none transition"
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={submittingMission}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm shadow-sm transition cursor-pointer"
            >
              {submittingMission ? 'Menyimpan Misi...' : '+ Publikasikan Misi'}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-slate-900">Verifikasi Bukti Foto Pengguna</h2>

          <div className="flex bg-slate-200/70 p-1 rounded-xl w-fit">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'pending', label: 'Perlu Review' },
              { id: 'approved', label: 'Disetujui' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  filter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSubmissions.map((sub) => (
            <div
              key={sub.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 bg-slate-100">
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
                        : 'bg-amber-400 text-slate-900'
                    }`}
                  >
                    {sub.status === 'approved'
                      ? 'Disetujui'
                      : sub.status === 'rejected'
                      ? 'Ditolak'
                      : 'Pending'}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">
                      👤 {sub.profiles?.nama_pengguna || 'Pengguna'}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                      +{sub.missions?.points_reward} pts
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-slate-900">{sub.missions?.title}</h3>
                </div>
              </div>

              <div className="p-5 pt-0">
                {sub.status === 'pending' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleReject(sub.id)}
                      className="flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      Tolak
                    </button>
                    <button
                      onClick={() => handleApprove(sub)}
                      className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Setujui
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 p-2.5 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Verifikasi Selesai
                  </div>
                )}
              </div>
            </div>
          ))}

          {filteredSubmissions.length === 0 && (
            <div className="md:col-span-3 bg-white p-10 rounded-2xl border border-dashed border-slate-300 text-center">
              <p className="text-sm font-bold text-slate-700">Tidak ada data bukti foto pada kategori ini.</p>
              <p className="text-xs text-slate-500 mt-1">
                Bukti yang diunggah pengguna dari halaman Daily Mission akan muncul di sini.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
