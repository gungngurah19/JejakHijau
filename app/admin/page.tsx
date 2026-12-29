'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Lock,
  Trash2,
  Camera,
  Leaf,
  Ticket,
  MapPin,
  LocateFixed,
} from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<'loading' | 'yes' | 'no'>('loading');
  const [activeTab, setActiveTab] = useState<'review' | 'missions' | 'vouchers' | 'spots'>('review');

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [subFilter, setSubFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});

  const [missions, setMissions] = useState<any[]>([]);
  const [mTitle, setMTitle] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mPoints, setMPoints] = useState('50');
  const [mType, setMType] = useState<'daily' | 'challenge'>('daily');

  const [vouchers, setVouchers] = useState<any[]>([]);
  const [vTitle, setVTitle] = useState('');
  const [vDesc, setVDesc] = useState('');
  const [vCost, setVCost] = useState('150');
  const [vStock, setVStock] = useState('10');

  const [spots, setSpots] = useState<any[]>([]);
  const [sName, setSName] = useState('');
  const [sArea, setSArea] = useState('');
  const [sCategory, setSCategory] = useState('Eco-Park');
  const [sPoints, setSPoints] = useState('30');
  const [sLat, setSLat] = useState('-8.7985');
  const [sLng, setSLng] = useState('115.1625');
  const [sRadius, setSRadius] = useState('200');
  const [sDesc, setSDesc] = useState('');

  const [saving, setSaving] = useState(false);

  const loadAllAdminData = async () => {
    const { data: subs } = await supabase
      .from('mission_submissions')
      .select('*, profiles(nama_pengguna, email, total_points, monthly_points, current_month), missions(title, points_reward)')
      .order('created_at', { ascending: false });
    setSubmissions(subs || []);

    const { data: miss } = await supabase.from('missions').select('*').order('title');
    setMissions(miss || []);

    const { data: vouch } = await supabase.from('vouchers').select('*').order('points_cost');
    setVouchers(vouch || []);

    const { data: spotList } = await supabase.from('campus_spots').select('*').order('name');
    setSpots(spotList || []);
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
        loadAllAdminData();
      } else {
        setAuthorized('no');
      }
    };

    verifyAdmin();
  }, [router]);
  const handleValidate = async (sub: any) => {
    const reward = sub.missions?.points_reward || 0;
    const currentMonthStr = new Date().toISOString().slice(0, 7);

    await supabase
      .from('mission_submissions')
      .update({ status: 'approved', admin_note: null })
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
      title: `Misi Valid: ${sub.missions?.title || 'Aksi Kampus PNB'}`,
      amount: reward,
    });

    loadAllAdminData();
  };

  const handleInvalidate = async (subId: string) => {
    const note =
      (rejectNotes[subId] || '').trim() ||
      'Foto bukti kurang jelas atau belum sesuai instruksi misi.';
    await supabase
      .from('mission_submissions')
      .update({ status: 'rejected', admin_note: note })
      .eq('id', subId);
    loadAllAdminData();
  };

  const handleAddMission = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('missions').insert({
      title: mTitle,
      description: mDesc,
      points_reward: parseInt(mPoints, 10),
      type: mType,
      is_active: true,
    });
    setSaving(false);
    if (error) return alert(error.message);
    setMTitle('');
    setMDesc('');
    setMPoints('50');
    loadAllAdminData();
  };

  const handleDeleteMission = async (id: string) => {
    if (!confirm('Hapus misi ini?')) return;
    await supabase.from('missions').delete().eq('id', id);
    loadAllAdminData();
  };

  const handleAddVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('vouchers').insert({
      title: vTitle,
      description: vDesc,
      points_cost: parseInt(vCost, 10),
      stock: parseInt(vStock, 10),
    });
    setSaving(false);
    if (error) return alert(error.message);
    setVTitle('');
    setVDesc('');
    setVCost('150');
    setVStock('10');
    loadAllAdminData();
  };

  const handleDeleteVoucher = async (id: string) => {
    if (!confirm('Hapus voucher ini?')) return;
    await supabase.from('vouchers').delete().eq('id', id);
    loadAllAdminData();
  };

  const fillMyCurrentGps = () => {
    if (!navigator.geolocation) {
      alert('Browser tidak mendukung GPS.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSLat(pos.coords.latitude.toFixed(6));
        setSLng(pos.coords.longitude.toFixed(6));
      },
      () => alert('Gagal mengambil GPS. Pastikan izin lokasi di browser diizinkan.')
    );
  };

  const handleAddSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const latNum = parseFloat(sLat);
    const lngNum = parseFloat(sLng);

    const { error } = await supabase.from('campus_spots').insert({
      name: sName,
      faculty_area: sArea,
      category: sCategory,
      points_reward: parseInt(sPoints, 10),
      latitude: latNum,
      longitude: lngNum,
      radius_meters: parseInt(sRadius, 10),
      description: sDesc,
      maps_url: `https://google.com{latNum},${lngNum}`,
    });
    setSaving(false);
    if (error) return alert(error.message);
    setSName('');
    setSArea('');
    setSDesc('');
    loadAllAdminData();
  };

  const handleDeleteSpot = async (id: string) => {
    if (!confirm('Hapus spot kampus ini?')) return;
    await supabase.from('campus_spots').delete().eq('id', id);
    loadAllAdminData();
  };

  if (authorized === 'loading') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="px-6 py-4 rounded-2xl bg-white border border-[#DCE4DC] shadow-sm text-xs font-bold text-[#0D6E4F]">
          Memeriksa hak akses administrator PNB...
        </div>
      </div>
    );
  }

  if (authorized === 'no') {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-[2rem] border border-[#DCE4DC] shadow-lg text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-700">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0D241C]">Akses Dibatasi</h1>
          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65">
            Halaman validasi ini hanya dapat diakses oleh akun <strong>Administrator PNB</strong>.
          </p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white text-xs font-bold cursor-pointer"
          >
            Kembali ke Ringkasan
          </button>
        </div>
      </div>
    );
  }

  const filteredSubmissions = submissions.filter((s) =>
    subFilter === 'all' ? true : s.status === subFilter
  );
  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  return (
    <div className="space-y-8 pb-12">
      {/* Header & Navigasi Tab Admin */}
      <div className="relative overflow-hidden bg-white p-7 md:p-9 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E6F4EE] border border-[#0D6E4F]/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-[#0D6E4F]" />
            </div>
            <div className="space-y-1">
              <ClickableSprout label="Admin Control Center · PNB" />
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D241C] tracking-tight">
                Manajemen Green Campus
              </h1>
            </div>
          </div>

          <div className="px-5 py-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 self-start sm:self-auto">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
              Antrean Foto
            </p>
            <p className="text-lg font-extrabold text-amber-950">{pendingCount} Menunggu</p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 pt-3 border-t border-[#EFECE4]">
          {[
            { id: 'review', label: `Validasi Foto (${pendingCount})`, icon: Camera },
            { id: 'missions', label: `Kelola Misi (${missions.length})`, icon: Leaf },
            { id: 'vouchers', label: `Kelola Voucher (${vouchers.length})`, icon: Ticket },
            { id: 'spots', label: `Spot Kampus (${spots.length})`, icon: MapPin },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white shadow-sm'
                    : 'bg-[#F7F5EE] text-[#0D241C]/75 hover:text-[#0D241C] border border-[#E4E0D5]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="hidden xl:block absolute -bottom-4 -right-4 opacity-45 pointer-events-none">
          <BotanicalCorner />
        </div>
      </div>

      {/* TAB 1: VALIDASI FOTO BUKTI */}
      {activeTab === 'review' && (
        <div className="space-y-5">
          <div className="flex flex-wrap bg-[#F7F5EE] p-1.5 rounded-2xl border border-[#E4E0D5] w-fit gap-1">
            {[
              { id: 'pending', label: 'Menunggu' },
              { id: 'approved', label: 'Valid' },
              { id: 'rejected', label: 'Tidak Valid' },
              { id: 'all', label: 'Semua' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubFilter(tab.id as any)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  subFilter === tab.id
                    ? 'bg-white text-[#0D241C] shadow-xs'
                    : 'text-[#0D241C]/60 hover:text-[#0D241C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 bg-[#F7F5EE]">
                    <img src={sub.photo_url} alt="Bukti Misi" className="w-full h-full object-cover" />
                    <span
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-extrabold shadow-xs ${
                        sub.status === 'approved'
                          ? 'bg-[#E6F4EE] text-[#0A4D37] border border-[#0D6E4F]/20'
                          : sub.status === 'rejected'
                          ? 'bg-rose-100 text-rose-900 border border-rose-200'
                          : 'bg-amber-100 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {sub.status === 'approved'
                        ? 'VALID'
                        : sub.status === 'rejected'
                        ? 'TIDAK VALID'
                        : 'PENDING'}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0D241C]/60">
                        {sub.profiles?.nama_pengguna || 'Mahasiswa PNB'}
                      </span>
                      <span className="text-xs font-extrabold text-[#0D6E4F]">
                        +{sub.missions?.points_reward} pts
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base text-[#0D241C]">{sub.missions?.title}</h3>
                    {sub.status === 'rejected' && sub.admin_note && (
                      <p className="text-[11px] font-semibold text-rose-800 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                        Alasan: {sub.admin_note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="p-5 pt-0 space-y-2.5">
                  {sub.status === 'pending' ? (
                    <>
                      <input
                        type="text"
                        value={rejectNotes[sub.id] || ''}
                        onChange={(e) =>
                          setRejectNotes({ ...rejectNotes, [sub.id]: e.target.value })
                        }
                        placeholder="Catatan jika ditolak (opsional)..."
                        className="w-full px-3.5 py-2.5 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-xl text-xs font-semibold text-[#0D241C] focus:outline-none focus:border-[#0D6E4F]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleInvalidate(sub.id)}
                          className="py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition"
                        >
                          <XCircle className="w-4 h-4" />
                          Tidak Valid
                        </button>
                        <button
                          type="button"
                          onClick={() => handleValidate(sub)}
                          className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1 cursor-pointer transition"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#A7F3D0]" />
                          Valid (+Poin)
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs font-bold text-[#0D241C]/65 bg-[#F7F5EE] py-2.5 rounded-xl text-center">
                      {sub.status === 'approved' ? 'Poin telah dicairkan' : 'Ditolak'}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* TAB 2: KELOLA MISI */}
      {activeTab === 'missions' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddMission}
            className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              placeholder="Judul Misi Baru"
              className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-bold text-[#0D241C]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                min={10}
                step={5}
                value={mPoints}
                onChange={(e) => setMPoints(e.target.value)}
                placeholder="Poin"
                className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-extrabold text-[#0D241C]"
              />
              <select
                value={mType}
                onChange={(e) => setMType(e.target.value as 'daily' | 'challenge')}
                className="px-3.5 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-bold text-[#0D241C]"
              >
                <option value="daily">Daily Mission</option>
                <option value="challenge">Green Challenge</option>
              </select>
            </div>
            <textarea
              rows={2}
              required
              value={mDesc}
              onChange={(e) => setMDesc(e.target.value)}
              placeholder="Deskripsi & instruksi foto bukti..."
              className="md:col-span-2 px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-semibold text-[#0D241C]"
            />
            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white font-bold py-3.5 rounded-2xl text-xs shadow-sm cursor-pointer"
            >
              + Tambah Misi Kampus PNB
            </button>
          </form>

          <div className="space-y-3">
            {missions.map((m) => (
              <div
                key={m.id}
                className="bg-white p-5 rounded-2xl border border-[#DCE4DC] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-[#0D241C]">
                    {m.title} <span className="text-[#0D6E4F]">(+{m.points_reward} pts)</span>
                  </p>
                  <p className="text-xs text-[#0D241C]/65 mt-0.5">{m.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMission(m.id)}
                  className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: KELOLA VOUCHER */}
      {activeTab === 'vouchers' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddVoucher}
            className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              value={vTitle}
              onChange={(e) => setVTitle(e.target.value)}
              placeholder="Nama Voucher (cth: Voucher Kopma PNB Rp10.000)"
              className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-bold text-[#0D241C]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                min={10}
                value={vCost}
                onChange={(e) => setVCost(e.target.value)}
                placeholder="Harga Poin"
                className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-extrabold text-[#0D241C]"
              />
              <input
                type="number"
                required
                min={1}
                value={vStock}
                onChange={(e) => setVStock(e.target.value)}
                placeholder="Stok"
                className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-extrabold text-[#0D241C]"
              />
            </div>
            <input
              type="text"
              required
              value={vDesc}
              onChange={(e) => setVDesc(e.target.value)}
              placeholder="Keterangan penukaran voucher..."
              className="md:col-span-2 px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-semibold text-[#0D241C]"
            />
            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white font-bold py-3.5 rounded-2xl text-xs shadow-sm cursor-pointer"
            >
              + Tambah Voucher Rewards
            </button>
          </form>

          <div className="space-y-3">
            {vouchers.map((v) => (
              <div
                key={v.id}
                className="bg-white p-5 rounded-2xl border border-[#DCE4DC] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-[#0D241C]">
                    {v.title} · <span className="text-[#0D6E4F]">{v.points_cost} pts</span> (Stok: {v.stock})
                  </p>
                  <p className="text-xs text-[#0D241C]/65 mt-0.5">{v.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteVoucher(v.id)}
                  className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: KELOLA SPOT GPS KAMPUS */}
      {activeTab === 'spots' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddSpot}
            className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              value={sName}
              onChange={(e) => setSName(e.target.value)}
              placeholder="Nama Spot Hijau Kampus PNB"
              className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-bold text-[#0D241C]"
            />
            <input
              type="text"
              required
              value={sArea}
              onChange={(e) => setSArea(e.target.value)}
              placeholder="Area Jurusan / Gedung PNB"
              className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-bold text-[#0D241C]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={sCategory}
                onChange={(e) => setSCategory(e.target.value)}
                placeholder="Kategori (Eco-Park / Zero Waste)"
                className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-bold text-[#0D241C]"
              />
              <input
                type="number"
                required
                min={5}
                value={sPoints}
                onChange={(e) => setSPoints(e.target.value)}
                placeholder="Poin Check-in"
                className="px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-extrabold text-[#0D241C]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                value={sLat}
                onChange={(e) => setSLat(e.target.value)}
                placeholder="Latitude"
                className="px-3 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-xs font-bold text-[#0D241C]"
              />
              <input
                type="text"
                required
                value={sLng}
                onChange={(e) => setSLng(e.target.value)}
                placeholder="Longitude"
                className="px-3 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-xs font-bold text-[#0D241C]"
              />
              <input
                type="number"
                required
                min={20}
                value={sRadius}
                onChange={(e) => setSRadius(e.target.value)}
                placeholder="Radius (m)"
                className="px-3 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-xs font-bold text-[#0D241C]"
              />
            </div>

            <div className="md:col-span-2 flex justify-start">
              <button
                type="button"
                onClick={fillMyCurrentGps}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E6F4EE] hover:bg-[#D5EDE3] text-[#0D6E4F] text-xs font-bold cursor-pointer transition"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                Ambil Koordinat Lokasi Saya Saat Ini
              </button>
            </div>

            <textarea
              rows={2}
              required
              value={sDesc}
              onChange={(e) => setSDesc(e.target.value)}
              placeholder="Deskripsi fasilitas hijau di lokasi ini..."
              className="md:col-span-2 px-4 py-3 bg-[#F7F5EE]/80 border border-[#DCE4DC] rounded-2xl text-sm font-semibold text-[#0D241C]"
            />

            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white font-bold py-3.5 rounded-2xl text-xs shadow-sm cursor-pointer"
            >
              + Tambah Spot Hijau Kampus PNB
            </button>
          </form>

          <div className="space-y-3">
            {spots.map((sp) => (
              <div
                key={sp.id}
                className="bg-white p-5 rounded-2xl border border-[#DCE4DC] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-[#0D241C]">
                    {sp.name} ({sp.faculty_area}) ·{' '}
                    <span className="text-[#0D6E4F]">+{sp.points_reward} pts</span>
                  </p>
                  <p className="text-[11px] font-bold text-[#0D241C]/50 mt-0.5">
                    GPS: {sp.latitude}, {sp.longitude} (Radius {sp.radius_meters}m)
                  </p>
                  <p className="text-xs text-[#0D241C]/65 mt-1">{sp.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSpot(sp.id)}
                  className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
