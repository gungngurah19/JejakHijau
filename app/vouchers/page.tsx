'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(prof);
    }
    const { data: vouch } = await supabase.from('vouchers').select('*');
    setVouchers(vouch || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRedeem = async (voucher: any) => {
    if (!profile || profile.total_points < voucher.points_cost) {
      alert('Poin kamu belum mencukupi untuk menukar voucher ini.');
      return;
    }

    const sisaPoin = profile.total_points - voucher.points_cost;
    await supabase.from('profiles').update({ total_points: sisaPoin }).eq('id', profile.id);
    await supabase.from('vouchers').update({ stock: voucher.stock - 1 }).eq('id', voucher.id);

    alert(`Berhasil menukar "${voucher.title}"! Kode voucher: JEJAK-${Math.floor(1000 + Math.random() * 9000)}`);
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Voucher Rewards 🎁</h1>
          <p className="text-sm text-slate-500">Tukarkan poin hasil aksi hijaumu dengan hadiah menarik.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">POIN TERSEDIA</p>
          <p className="text-2xl font-bold text-emerald-600">{profile?.total_points || 0} pts</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {vouchers.map((v) => (
          <div key={v.id} className="bg-white p-6 rounded-2xl border border-slate-100 flex flex-col justify-between gap-4">
            <div>
              <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-md">{v.points_cost} pts</span>
              <h3 className="font-bold text-lg mt-3">{v.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{v.description}</p>
              <p className="text-xs text-slate-400 mt-2">Sisa stok: {v.stock}</p>
            </div>
            <button
              onClick={() => handleRedeem(v)}
              disabled={v.stock <= 0}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-semibold py-2.5 rounded-xl transition"
            >
              {v.stock > 0 ? 'Tukar Voucher' : 'Stok Habis'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
