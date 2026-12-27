'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { CheckCircle2, XCircle, PlusCircle, ShieldCheck, Lock } from 'lucide-react';
import { ClickableSprout } from '@/components/BotanicalDecor';

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<'loading' | 'yes' | 'no'>('loading');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [pointsReward, setPointsReward] = useState('50');
  const [type, setType] = useState<'daily' | 'challenge'>('daily');
  const [submittingMission, setSubmittingMission] = useState(false);

  const loadSubmissions = async () => {
    const { data } = await supabase
      .from('mission_submissions')
      .select('*, profiles(nama_pengguna, email, total_points, monthly_points, current_month), missions(title, points_reward)')
      .order('created_at', { ascending: false });
    setSubmissions(data || []);
  };

  useEffect(() => {
    const verifyAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single();

      if (prof?.role === 'admin') {
        setAuthorized('yes');
        loadSubmissions();
      } else {
        setAuthorized('no');
      }
    };

    verifyAdmin();
  }, [router]);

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
      alert('Misi kampus baru berhasil dipublikasikan!');
      setTitle('');
      setDescription('');
      setPointsReward('50');
    }
  };

  const handleValidate = async (sub: any) => {
    const reward = sub.missions?.points_reward || 0;
    const currentMonthStr = new Date().toISOString().slice(0, 7);

    await supabase
      .from('mission_submissions')
      .update({ status: 'approved' })
      .eq('id', sub.id);

    const isSameMonth = sub.profiles?.current_month === currentMonthStr;
    const currentMonthly = isSameMonth ? (sub.profiles?.monthly_points || 0) : 0;

    await supabase
      .from('profiles')
      .update({
        total_points: (sub.profiles?.total_points || 0) + reward,
        monthly_points: currentMonthly + reward,
        current_month: currentMonthStr,
      })
      .eq('id', sub.user_id);

    await supabase.from('point_logs').insert({
      user_id: sub.user_id,
      title: `Misi Valid: ${sub.missions?.title || 'Aksi Kampus'}`,
      amount: reward,
    });

    loadSubmissions();
  };

  const handleInvalidate = async (subId: string) => {
    await supabase
      .from('mission_submissions')
      .update({ status: 'rejected' })
      .eq('id', subId);
    loadSubmissions();
  };

  if (authorized === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="px-5 py-3.5 rounded-xl bg-white border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] text-xs font-extrabold text-[#064E3B]">
          Memeriksa hak akses administrator...
        </div>
      </div>
    );
  }

  if (authorized === 'no') {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border-2 border-[#064E3B] shadow-[5px_5px_0px_#064E3B] text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 border-2 border-[#064E3B] flex items-center justify-center mx-auto text-rose-800">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-black text-[#064E3B]">Akses Dibatasi</h1>
          <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75">
            Halaman validasi ini hanya dapat diakses oleh akun dengan peran <strong>Administrator Kampus</strong>.
          </p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="px-5 py-2.5 rounded-xl bg-[#047857] text-white text-xs font-extrabold border-2 border-[#064E3B] shadow-[2px_2px_0px_#064E3B] cursor-pointer"
          >
            Kembali ke Ringkasan
          </button>
        </div>
      </div>
    );
  }

  const filteredSubmissions = submissions.filter((s) =>
    filter === 'all' ? true : s.status === filter
  );
  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  return (
    <div className="space-y-8 pb-12">
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] border-2 border-[#064E3B] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-[#047857]" />
          </div>
          <div>
            <ClickableSprout label="Panel Verifikator" />
            <h1 className="text-2xl font-black text-[#064E3B] tracking-tight mt-1">
              Validasi Bukti &amp; Misi
            </h1>
          </div>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#FEF3C7] border-2 border-[#064E3B] self-start sm:self-auto">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#064E3B]">
            Antrean Validasi
          </p>
          <p className="text-lg font-black text-[#064E3B]">{pendingCount} Foto</p>
        </div>
      </div>

      {/* Form Tambah Misi Baru */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B]">
        <div className="flex items-center gap-2 pb-4 mb-5 border-b-2 border-[#EDE8DF]">
          <PlusCircle className="w-5 h-5 text-[#047857]" />
          <h2 className="text-base sm:text-lg font-black text-[#064E3B]">
            Publikasikan Misi Kampus Baru
          </h2>
        </div>

        <form onSubmit={handleAddMission} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#064E3B] mb-1.5">
              Judul Misi
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Isi Ulang Tumbler di Dispenser Gedung A"
              className="w-full px-4 py-2.5 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-semibold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#064E3B] mb-1.5">
                Poin Reward
              </label>
              <input
                type="number"
                required
                min={10}
                step={10}
                value={pointsReward}
                onChange={(e) => setPointsReward(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-black focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-[#064E3B] mb-1.5">
                Kategori
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'daily' | 'challenge')}
                className="w-full px-3 py-2.5 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-bold focus:outline-none"
              >
                <option value="daily">Daily Mission</option>
                <option value="challenge">Green Challenge</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-[#064E3B] mb-1.5">
              Instruksi Foto Bukti
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan objek yang wajib terlihat jelas pada foto bukti mahasiswa..."
              className="w-full px-4 py-2.5 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-semibold focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={submittingMission}
              className="bg-[#064E3B] hover:bg-[#047857] text-white font-extrabold px-6 py-3 rounded-xl text-xs sm:text-sm border-2 border-[#064E3B] shadow-[3px_3px_0px_#047857] cursor-pointer transition"
            >
              {submittingMission ? 'Menyimpan...' : '+ Tambah Misi Kampus'}
            </button>
          </div>
        </form>
      </div>

      {/* Daftar Bukti Foto */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-black text-[#064E3B]">Pemeriksaan Foto Bukti</h2>

          <div className="flex flex-wrap bg-white p-1 rounded-xl border-2 border-[#064E3B] w-fit gap-1">
            {[
              { id: 'pending', label: 'Menunggu' },
              { id: 'approved', label: 'Valid' },
              { id: 'rejected', label: 'Tidak Valid' },
              { id: 'all', label: 'Semua' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  filter === tab.id ? 'bg-[#064E3B] text-white' : 'text-[#064E3B]/70 hover:text-[#064E3B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSubmissions.map((sub) => (
            <div
              key={sub.id}
              className="bg-white rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 bg-[#F6F5F0] border-b-2 border-[#064E3B]">
                  <img
                    src={sub.photo_url}
                    alt="Bukti Misi"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-black border border-[#064E3B] ${
                      sub.status === 'approved'
                        ? 'bg-[#D1FAE5] text-[#064E3B]'
                        : sub.status === 'rejected'
                        ? 'bg-rose-200 text-rose-950'
                        : 'bg-[#FEF3C7] text-[#064E3B]'
                    }`}
                  >
                    {sub.status === 'approved'
                      ? 'VALID'
                      : sub.status === 'rejected'
                      ? 'TIDAK VALID'
                      : 'PENDING'}
                  </span>
                </div>

                <div className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#064E3B]/70">
                      {sub.profiles?.nama_pengguna || 'Mahasiswa'}
                    </span>
                    <span className="text-xs font-black text-[#047857]">
                      +{sub.missions?.points_reward} pts
                    </span>
                  </div>
                  <h3 className="font-black text-base text-[#064E3B]">{sub.missions?.title}</h3>
                </div>
              </div>

              <div className="p-5 pt-0">
                {sub.status === 'pending' ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleInvalidate(sub.id)}
                      className="py-2.5 px-3 rounded-xl border-2 border-[#064E3B] bg-rose-100 hover:bg-rose-200 text-rose-950 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4 text-rose-700" />
                      Tidak Valid
                    </button>
                    <button
                      type="button"
                      onClick={() => handleValidate(sub)}
                      className="py-2.5 px-3 rounded-xl border-2 border-[#064E3B] bg-[#047857] hover:bg-[#065F46] text-white text-xs font-extrabold shadow-[2px_2px_0px_#064E3B] flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Valid (+Poin)
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-extrabold text-[#064E3B]/75 bg-[#F6F5F0] border border-[#064E3B]/30 py-2.5 rounded-xl text-center">
                    {sub.status === 'approved' ? 'Poin telah dicairkan' : 'Ditolak (Menunggu foto ulang)'}
                  </div>
                )}
              </div>
            </div>
          ))}

          {filteredSubmissions.length === 0 && (
            <div className="md:col-span-3 bg-white p-10 rounded-2xl border-2 border-dashed border-[#064E3B]/40 text-center">
              <p className="text-sm font-extrabold text-[#064E3B]">
                Tidak ada foto bukti pada status ini.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
