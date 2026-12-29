'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, Copy, CheckCircle2, X, Gift } from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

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
      alert('Saldo poin akumulasi belum mencukupi. Yuk selesaikan misi kampus PNB dulu!');
      return;
    }

    setRedeemingId(voucher.id);
    const sisaPoin = profile.total_points - voucher.points_cost;
    const generatedCode = `PNB-${Math.floor(100000 + Math.random() * 900000)}`;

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
      {/* Modal Kode Voucher */}
      <AnimatePresence>
        {redeemedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D241C]/65 backdrop-blur-xs px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="bg-white rounded-[2rem] border border-[#DCE4DC] shadow-2xl p-7 md:p-8 max-w-md w-full space-y-5 relative"
            >
              <button
                type="button"
                onClick={() => setRedeemedModal(null)}
                className="absolute top-5 right-5 p-2 rounded-xl bg-[#F7F5EE] hover:bg-[#EFECE4] text-[#0D241C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#E6F4EE] border border-[#0D6E4F]/20 text-[10px] font-extrabold uppercase tracking-wider text-[#0D6E4F]">
                  Penukaran Berhasil
                </span>
                <h2 className="text-xl font-extrabold text-[#0D241C] mt-2.5">{redeemedModal.title}</h2>
                <p className="text-xs font-medium text-[#0D241C]/65 mt-1 leading-relaxed">
                  Tunjukkan kode voucher di bawah ini kepada petugas Kopma atau kantin kampus PNB.
                </p>
              </div>

              <div className="bg-[#F7F5EE] border-2 border-dashed border-[#0D6E4F]/40 p-4 rounded-2xl flex items-center justify-between gap-3">
                <span className="font-mono text-lg font-extrabold text-[#0D241C] tracking-wider">
                  {redeemedModal.code}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(redeemedModal.code)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-[#A7F3D0]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Tersalin' : 'Salin'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header Katalog */}
      <div className="relative overflow-hidden bg-white p-7 md:p-9 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 relative z-10">
          <ClickableSprout label="Campus Eco-Rewards · PNB" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D241C] tracking-tight">
            Tukar Voucher Kampus
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 max-w-xl">
            Penukaran memakai saldo akumulasi dan tidak mengurangi peringkat klasemen bulananmu.
          </p>
        </div>

        <div className="relative z-10 px-5 py-3.5 rounded-2xl bg-[#E6F4EE] border border-[#0D6E4F]/20 self-start sm:self-auto">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D6E4F]">
            Saldo Akumulasi
          </p>
          <p className="text-xl font-extrabold text-[#0D241C]">{userPoints} pts</p>
        </div>

        <div className="hidden xl:block absolute -bottom-4 -right-4 opacity-45 pointer-events-none">
          <BotanicalCorner />
        </div>
      </div>

      {/* Grid Voucher */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vouchers.map((v) => {
          const canAfford = userPoints >= v.points_cost;
          const outOfStock = v.stock <= 0;

          return (
            <motion.div
              key={v.id}
              whileHover={{ y: -3 }}
              className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-amber-100/80 text-amber-900 px-3 py-1 rounded-full border border-amber-200/80">
                    <Ticket className="w-3.5 h-3.5" />
                    {v.points_cost} pts
                  </span>
                  <span className="text-xs font-bold text-[#0D241C]/60">Stok: {v.stock}</span>
                </div>

                <h3 className="font-extrabold text-lg text-[#0D241C] leading-snug">{v.title}</h3>
                <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 mt-1.5 leading-relaxed">
                  {v.description}
                </p>
              </div>

              <motion.button
                type="button"
                whileTap={!outOfStock && canAfford ? { scale: 0.97 } : {}}
                onClick={() => handleRedeem(v)}
                disabled={outOfStock || !canAfford || redeemingId === v.id}
                className={`w-full py-3.5 px-4 rounded-2xl text-xs font-bold transition cursor-pointer ${
                  outOfStock || !canAfford
                    ? 'bg-[#F7F5EE] border border-[#E4E0D5] text-[#0D241C]/40 cursor-not-allowed'
                    : 'bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] hover:from-[#0A573E] hover:to-[#07422F] text-white shadow-md shadow-[#0D6E4F]/15'
                }`}
              >
                {outOfStock
                  ? 'Stok Habis'
                  : redeemingId === v.id
                  ? 'Memproses...'
                  : canAfford
                  ? 'Tukar Voucher'
                  : `Kurang ${v.points_cost - userPoints} pts`}
              </motion.button>
            </motion.div>
          );
        })}
      </div>

      {/* Riwayat Voucher Saya */}
      {myVouchers.length > 0 && (
        <div className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] space-y-4">
          <div className="flex items-center gap-2.5 border-b border-[#EFECE4] pb-3.5">
            <Gift className="w-5 h-5 text-[#0D6E4F]" />
            <h2 className="font-extrabold text-base sm:text-lg text-[#0D241C]">
              Riwayat Voucher Saya ({myVouchers.length})
            </h2>
          </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {myVouchers.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#F7F5EE]/80 border border-[#E4E0D5] flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-sm text-[#0D241C]">{item.voucher_title}</p>
                  <p className="font-mono text-xs font-extrabold text-[#0D6E4F] mt-0.5">
                    Kode: {item.redeem_code}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCode(item.redeem_code)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE4DC] text-xs font-bold text-[#0D241C] hover:bg-[#EFECE4] cursor-pointer transition"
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
