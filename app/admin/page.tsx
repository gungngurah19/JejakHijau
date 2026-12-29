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
} from 'lucide-react';
import { ClickableSprout } from '@/components/BotanicalDecor';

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
  const [sDesc, setSDesc] = useState('');
  const [sMaps, setSMaps] = useState('https://google.com');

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
      title: `Misi Valid: ${sub.missions?.title || 'Aksi Kampus'}`,
      amount: reward,
    });

    loadAllAdminData();
  };

  const handleInvalidate = async (subId: string) => {
    const note = (rejectNotes[subId] || '').trim() || 'Foto bukti kurang jelas atau belum sesuai instruksi misi.';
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

  const handleAddSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('campus_spots').insert({
      name: sName,
      faculty_area: sArea,
      category: sCategory,
      points_reward: parseInt(sPoints, 10),
      description: sDesc,
      maps_url: sMaps,
    });
    setSaving(false);
    if (error) return alert(error.message);
    setSName('');
    setSArea('');
    setSDesc('');
    setSPoints('30');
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
            Halaman ini hanya dapat diakses oleh <strong>Administrator Kampus</strong>.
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
    subFilter === 'all' ? true : s.status === subFilter
  );
  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  return (
    <div className="space-y-7 pb-12">
      {/* Header & Navigasi Tab Admin */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#D1FAE5] border-2 border-[#064E3B] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#047857]" />
            </div>
            <div>
              <ClickableSprout label="Admin Control Center" />
              <h1 className="text-2xl font-black text-[#064E3B] tracking-tight mt-1">
                Manajemen Green Campus
              </h1>
            </div>
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-[#FEF3C7] border-2 border-[#064E3B] self-start sm:self-auto">
            <p className="text-[10px] font-black uppercase tracking-wider text-[#064E3B]">
              Antrean Foto
            </p>
            <p className="text-lg font-black text-[#064E3B]">{pendingCount} Menunggu</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t-2 border-[#EDE8DF]">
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
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold border-2 border-[#064E3B] flex items-center gap-2 transition cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#064E3B] text-white shadow-[2px_2px_0px_#047857]'
                    : 'bg-[#F6F5F0] text-[#064E3B] hover:bg-[#EDE8DF]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: VALIDASI FOTO BUKTI */}
      {activeTab === 'review' && (
        <div className="space-y-4">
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
                onClick={() => setSubFilter(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  subFilter === tab.id ? 'bg-[#064E3B] text-white' : 'text-[#064E3B]/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="bg-white rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-52 bg-[#F6F5F0] border-b-2 border-[#064E3B]">
                    <img src={sub.photo_url} alt="Bukti Misi" className="w-full h-full object-cover" />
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

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#064E3B]/70">
                        {sub.profiles?.nama_pengguna || 'Mahasiswa'}
                      </span>
                      <span className="text-xs font-black text-[#047857]">
                        +{sub.missions?.points_reward} pts
                      </span>
                    </div>
                    <h3 className="font-black text-base text-[#064E3B]">{sub.missions?.title}</h3>
                    {sub.status === 'rejected' && sub.admin_note && (
                      <p className="text-[11px] font-bold text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-300">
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
                        className="w-full px-3 py-2 bg-[#F6F5F0] border border-[#064E3B] rounded-lg text-xs font-semibold text-[#064E3B] focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleInvalidate(sub.id)}
                          className="py-2.5 px-3 rounded-xl border-2 border-[#064E3B] bg-rose-100 hover:bg-rose-200 text-rose-950 text-xs font-extrabold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-4 h-4 text-rose-700" />
                          Tidak Valid
                        </button>
                        <button
                          type="button"
                          onClick={() => handleValidate(sub)}
                          className="py-2.5 px-3 rounded-xl border-2 border-[#064E3B] bg-[#047857] hover:bg-[#065F46] text-white text-xs font-extrabold shadow-[2px_2px_0px_#064E3B] flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Valid (+Poin)
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs font-extrabold text-[#064E3B]/75 bg-[#F6F5F0] border border-[#064E3B]/30 py-2.5 rounded-xl text-center">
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
            className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              placeholder="Judul Misi Baru"
              className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-bold text-[#064E3B]"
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
                className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-black text-[#064E3B]"
              />
              <select
                value={mType}
                onChange={(e) => setMType(e.target.value as 'daily' | 'challenge')}
                className="px-3 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-bold text-[#064E3B]"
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
              className="md:col-span-2 px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-semibold text-[#064E3B]"
            />
            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 bg-[#047857] text-white font-extrabold py-3 rounded-xl text-xs border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] cursor-pointer"
            >
              + Tambah Misi Kampus
            </button>
          </form>

          <div className="space-y-2.5">
            {missions.map((m) => (
              <div
                key={m.id}
                className="bg-white p-4 rounded-xl border-2 border-[#064E3B] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-black text-sm text-[#064E3B]">
                    {m.title} <span className="text-[#047857]">(+{m.points_reward} pts)</span>
                  </p>
                  <p className="text-xs text-[#064E3B]/70">{m.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMission(m.id)}
                  className="p-2 rounded-lg bg-rose-100 border border-[#064E3B] text-rose-900 cursor-pointer"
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
            className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              value={vTitle}
              onChange={(e) => setVTitle(e.target.value)}
              placeholder="Nama Voucher (cth: Diskon Kopi Kantin 50%)"
              className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-bold text-[#064E3B]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                min={10}
                value={vCost}
                onChange={(e) => setVCost(e.target.value)}
                placeholder="Harga Poin"
                className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-black text-[#064E3B]"
              />
              <input
                type="number"
                required
                min={1}
                value={vStock}
                onChange={(e) => setVStock(e.target.value)}
                placeholder="Stok"
                className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-black text-[#064E3B]"
              />
            </div>
            <input
              type="text"
              required
              value={vDesc}
              onChange={(e) => setVDesc(e.target.value)}
              placeholder="Keterangan penukaran voucher..."
              className="md:col-span-2 px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-semibold text-[#064E3B]"
            />
            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 bg-[#047857] text-white font-extrabold py-3 rounded-xl text-xs border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] cursor-pointer"
            >
              + Tambah Voucher Rewards
            </button>
          </form>

          <div className="space-y-2.5">
            {vouchers.map((v) => (
              <div
                key={v.id}
                className="bg-white p-4 rounded-xl border-2 border-[#064E3B] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-black text-sm text-[#064E3B]">
                    {v.title} — <span className="text-[#047857]">{v.points_cost} pts</span> (Stok: {v.stock})
                  </p>
                  <p className="text-xs text-[#064E3B]/70">{v.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteVoucher(v.id)}
                  className="p-2 rounded-lg bg-rose-100 border border-[#064E3B] text-rose-900 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: KELOLA SPOT KAMPUS */}
      {activeTab === 'spots' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddSpot}
            className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <input
              type="text"
              required
              value={sName}
              onChange={(e) => setSName(e.target.value)}
              placeholder="Nama Spot Hijau Kampus"
              className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-bold text-[#064E3B]"
            />
            <input
              type="text"
              required
              value={sArea}
              onChange={(e) => setSArea(e.target.value)}
              placeholder="Area Fakultas / Gedung"
              className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-bold text-[#064E3B]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={sCategory}
                onChange={(e) => setSCategory(e.target.value)}
                placeholder="Kategori (Eco-Park / Zero Waste)"
                className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-bold text-[#064E3B]"
              />
              <input
                type="number"
                required
                min={5}
                value={sPoints}
                onChange={(e) => setSPoints(e.target.value)}
                placeholder="Poin Check-in"
                className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-black text-[#064E3B]"
              />
            </div>
            <input
              type="url"
              value={sMaps}
              onChange={(e) => setSMaps(e.target.value)}
              placeholder="Link Google Maps"
              className="px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-semibold text-[#064E3B]"
            />
            <textarea
              rows={2}
              required
              value={sDesc}
              onChange={(e) => setSDesc(e.target.value)}
              placeholder="Deskripsi fasilitas hijau di lokasi ini..."
              className="md:col-span-2 px-4 py-2.5 bg-[#F6F5F0] border-2 border-[#064E3B] rounded-xl text-sm font-semibold text-[#064E3B]"
            />
            <button
              type="submit"
              disabled={saving}
              className="md:col-span-2 bg-[#047857] text-white font-extrabold py-3 rounded-xl text-xs border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] cursor-pointer"
            >
              + Tambah Spot Hijau Kampus
            </button>
          </form>

          <div className="space-y-2.5">
            {spots.map((sp) => (
              <div
                key={sp.id}
                className="bg-white p-4 rounded-xl border-2 border-[#064E3B] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-black text-sm text-[#064E3B]">
                    {sp.name} ({sp.faculty_area}) —{' '}
                    <span className="text-[#047857]">+{sp.points_reward} pts</span>
                  </p>
                  <p className="text-xs text-[#064E3B]/70">{sp.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSpot(sp.id)}
                  className="p-2 rounded-lg bg-rose-100 border border-[#064E3B] text-rose-900 cursor-pointer"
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
