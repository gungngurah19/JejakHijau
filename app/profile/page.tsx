'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [nama, setNama] = useState('');
  const [saving, setSaving] = useState(false);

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

    const { error } = await supabase
      .from('profiles')
      .update({ nama_pengguna: nama })
      .eq('id', profile.id);

    setSaving(false);
    if (error) alert('Gagal memperbarui profil: ' + error.message);
    else alert('Nama profil berhasil diperbarui!');
  };

  if (!profile) return <div className="p-8 text-slate-500">Memuat profil...</div>;

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-3xl border border-slate-100 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Profil Explorer 👤</h1>
        <p className="text-sm text-slate-500">Kelola informasi akun JejakHijau kamu.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">EMAIL AKUN</label>
          <input
            type="text"
            disabled
            value={profile.email}
            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">NAMA PENGGUNA</label>
          <input
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-emerald-500"
          />
        </div>

        <div className="p-4 bg-emerald-50 rounded-2xl flex justify-between items-center">
          <span className="text-sm font-medium text-emerald-800">Total Poin Terkumpul</span>
          <span className="text-lg font-bold text-emerald-700">{profile.total_points} pts</span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
        >
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </form>
    </div>
  );
}
