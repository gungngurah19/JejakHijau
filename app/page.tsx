'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [missions, setMissions] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const loadDashboard = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      // Ambil profil user dari database
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(prof);

      // Ambil daftar misi & voucher
      const { data: miss } = await supabase.from('missions').select('*').eq('is_active', true).limit(3);
      const { data: vouch } = await supabase.from('vouchers').select('*').limit(3);
      setMissions(miss || []);
      setVouchers(vouch || []);
    };

    loadDashboard();
  }, [router]);

  if (!profile) return <div className="p-8 text-slate-500">Memuat dashboard JejakHijau...</div>;

  return (
    <div className="space-y-6">
      {/* Eco Tip Banner */}
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl text-sm text-emerald-800">
        <strong>🌎 Eco Tip Hari Ini:</strong> Gunakan botol minum isi ulang untuk mengurangi sampah plastik sekali pakai.
      </div>

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-8 rounded-3xl shadow-sm">
        <p className="text-emerald-100 text-sm mb-1">Halo, {profile.nama_pengguna}! 👋</p>
        <h2 className="text-2xl md:text-3xl font-bold mb-2">Jadi wisatawan yang lebih peduli lingkungan!</h2>
        <p className="text-emerald-50 text-sm mb-5 max-w-xl">
          Selesaikan misi sederhana, pelajari Green Tourism, kumpulkan poin, dan tukarkan dengan hadiah menarik.
        </p>
        <Link href="/missions" className="inline-block bg-white text-emerald-700 font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-emerald-50">
          Mulai Misi Hari Ini →
        </Link>
      </div>

      {/* Statistik Utama */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100">
          <p className="text-xs text-slate-500">⭐ Total Poin</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1">{profile.total_points} pts</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100">
          <p className="text-xs text-slate-500">🌱 Misi Tersedia</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{missions.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100">
          <p className="text-xs text-slate-500">🎟 Voucher Tersedia</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{vouchers.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100">
          <p className="text-xs text-slate-500">👤 Status Akun</p>
          <p className="text-lg font-bold text-teal-600 mt-1 capitalize">{profile.role}</p>
        </div>
      </div>

      {/* Misi & Voucher Pilihan */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">🌿 Misi Hari Ini</h3>
            <Link href="/missions" className="text-xs text-emerald-600 font-semibold hover:underline">Lihat semua →</Link>
          </div>
          <div className="space-y-3">
            {missions.map((m) => (
              <div key={m.id} className="p-3 bg-slate-50 rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-sm">{m.title}</p>
                  <p className="text-xs text-slate-500">{m.description}</p>
                </div>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-lg">+{m.points_reward} pts</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">🎁 Voucher Pilihan</h3>
            <Link href="/vouchers" className="text-xs text-emerald-600 font-semibold hover:underline">Lihat semua →</Link>
          </div>
          <div className="space-y-3">
            {vouchers.map((v) => (
              <div key={v.id} className="p-3 bg-slate-50 rounded-xl flex justify-between items-center">
                <div>
                  <p className="font-semibold text-sm">{v.title}</p>
                  <p className="text-xs text-slate-500">Stok: {v.stock}</p>
                </div>
                <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg">{v.points_cost} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
