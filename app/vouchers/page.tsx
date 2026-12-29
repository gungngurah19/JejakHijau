'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, Copy, CheckCircle2, X, Gift } from 'lucide-react';

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [myVouchers, setMyVouchers] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [redeemedModal, setRedeemedModal] = useState<{ title: string; code: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      setProfile(prof);

      const { data: history } = await supabase
        .from('redeemed_vouchers')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setMyVouchers(history || []);
    }

    const { data: vouch } = await supabase
      .from('vouchers')
      .select('*')
      .order('points_cost', { ascending: true });
    setVouchers(vouch || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRedeem = async (voucher: any) => {
    if (!profile || profile.total_points < voucher.points_cost) {
      alert('Saldo poin akumulasi belum mencukupi. Yuk selesaikan misi kampus dulu!');
      return;
    }

    setRedeemingId(voucher.id);
    const sisaPoin = profile.total_points - voucher.points_cost;
    const generatedCode = `JH-${Math.floor(100000 + Math.random() * 900000)}`;

    await supabase.from('profiles').update({ total_points: sisaPoin }).eq('id', profile.id);
    await supabase.from('vouchers').update({ stock: voucher.stock - 1 }).eq('id', voucher.id);
    await supabase.from('redeemed_vouchers').insert({
      user_id: profile.id,
      voucher_id: voucher.id,
      voucher_title: voucher.title,
      redeem_code: generatedCode,
    });
    await supabase.from('point_logs').insert({
      user_id: profile.id,
      title: `Tukar Voucher: ${voucher.title}`,
      amount: -voucher.points_cost,
    });

    setRedeemedModal({ title: voucher.title, code: generatedCode });
    setCopied(false);
    setRedeemingId(null);
    loadData();
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const userPoints = profile?.total_points || 0;

  return (
    <div className="space-y-8 pb-12">
      <AnimatePresence>
        {redeemedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#064E3B]/70 px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="bg-white rounded-2xl border-2 border-[#064E3B] shadow-[6px_6px_0px_#064E3B] p-6 md:p-8 max-w-md w-full space-y-5 relative"
            >
              <button
                type="button"
                onClick={() => setRedeemedModal(null)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#F6F5F0] border border-[#064E3B] text-[#064E3B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div>
                <span className="inline-block px-2.5 py-1 rounded-md bg-[#D1FAE5] border border-[#064E3B] text-[10px] font-black uppercase tracking-wider text-[#064E3B]">
                  Penukaran Berhasil
                </span>
                <h2 className="text-xl font-black text-[#064E3B] mt-2">{redeemedModal.title}</h2>
                <p className="text-xs font-medium text-[#064E3B]/75 mt-1">
                  Tunjukkan kode di bawah ini kepada petugas kantin atau mitra kampus.
                </p>
              </div>

              <div className="bg-[#F6F5F0] border-2 border-dashed border-[#064E3B] p-4 rounded-xl flex items-center justify-between gap-3">
                <span className="font-mono text-lg font-black text-[#064E3B] tracking-wider">
                  {redeemedModal.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(redeemedModal.code)}
                  className="px-3.5 py-2 rounded-lg bg-[#064E3B] hover:bg-[#047857] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-[#6EE7B7]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Tersalin' : 'Salin'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#047857]">
            Campus Eco-Rewards
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#064E3B] tracking-tight mt-0.5">
            Tukar Voucher Kampus
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75 mt-1">
            Penukaran memakai saldo akumulasi dan tidak mengurangi peringkat klasemen bulananmu.
          </p>
        </div>

        <div className="px-4 py-3 rounded-xl bg-[#D1FAE5] border-2 border-[#064E3B] self-start sm:self-auto">
          <p className="text-[10px] font-black uppercase tracking-wider text-[#064E3B]">
            Saldo Akumulasi
          </p>
          <p className="text-xl font-black text-[#064E3B]">{userPoints} pts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {vouchers.map((v) => {
          const canAfford = userPoints >= v.points_cost;
          const outOfStock = v.stock <= 0;

          return (
            <div
              key={v.id}
              className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black bg-[#FEF3C7] text-[#064E3B] px-3 py-1 rounded-md border border-[#064E3B]">
                    <Ticket className="w-3.5 h-3.5" />
                    {v.points_cost} pts
                  </span>
                  <span className="text-xs font-extrabold text-[#064E3B]/75">Stok: {v.stock}</span>
                </div>

                <h3 className="font-black text-lg text-[#064E3B] leading-snug">{v.title}</h3>
                <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75 mt-1.5 leading-relaxed">
                  {v.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRedeem(v)}
                disabled={outOfStock || !canAfford || redeemingId === v.id}
                className={`w-full py-3 px-4 rounded-xl border-2 text-xs font-extrabold transition cursor-pointer ${
                  outOfStock || !canAfford
                    ? 'bg-zinc-100 border-zinc-300 text-zinc-400 cursor-not-allowed'
                    : 'bg-[#047857] hover:bg-[#065F46] border-[#064E3B] text-white shadow-[2px_2px_0px_#064E3B]'
                }`}
              >
                {outOfStock
                  ? 'Stok Habis'
                  : redeemingId === v.id
                  ? 'Memproses...'
                  : canAfford
                  ? 'Tukar Voucher'
                  : `Kurang ${v.points_cost - userPoints} pts`}
              </button>
            </div>
          );
        })}
      </div>

      {myVouchers.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-[#EDE8DF] pb-3">
            <Gift className="w-5 h-5 text-[#047857]" />
            <h2 className="font-black text-base sm:text-lg text-[#064E3B]">
              Riwayat Voucher Saya ({myVouchers.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {myVouchers.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-[#F6F5F0] border border-[#064E3B]/40 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-extrabold text-sm text-[#064E3B]">{item.voucher_title}</p>
                  <p className="font-mono text-xs font-black text-[#047857] mt-0.5">
                    Kode: {item.redeem_code}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCode(item.redeem_code)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-[#064E3B] text-xs font-extrabold text-[#064E3B] hover:bg-[#EDE8DF] cursor-pointer"
                >
                  Salin
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
