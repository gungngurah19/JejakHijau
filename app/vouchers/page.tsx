'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Sparkles, GraduationCap, Ticket, CheckCircle2, Copy, X } from 'lucide-react';

export default function VouchersPage() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [redeemedModal, setRedeemedModal] = useState<{ title: string; code: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(prof);
    }
    const { data: vouch } = await supabase.from('vouchers').select('*').order('points_cost', { ascending: true });
    setVouchers(vouch || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRedeem = async (voucher: any) => {
    if (!profile || profile.total_points < voucher.points_cost) {
      alert('Poin kamu belum mencukupi untuk menukar voucher ini. Yuk selesaikan misi kampus dulu!');
      return;
    }

    setRedeemingId(voucher.id);
    const sisaPoin = profile.total_points - voucher.points_cost;

    await supabase.from('profiles').update({ total_points: sisaPoin }).eq('id', profile.id);
    await supabase.from('vouchers').update({ stock: voucher.stock - 1 }).eq('id', voucher.id);

    const generatedCode = `JEJAK-${Math.floor(1000 + Math.random() * 9000)}`;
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
    <div className="space-y-8 pb-10">
      {/* Modal Selebrasi Kode Voucher */}
      <AnimatePresence>
        {redeemedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-[2rem] border-2 border-emerald-200 p-7 md:p-8 max-w-md w-full shadow-2xl text-center space-y-5 relative"
            >
              <button
                onClick={() => setRedeemedModal(null)}
                className="absolute top-5 right-5 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <motion.div
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-3xl flex items-center justify-center mx-auto text-3xl shadow-lg shadow-emerald-500/20"
              >
                🎉
              </motion.div>

              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  Penukaran Berhasil!
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-2">{redeemedModal.title}</h2>
                <p className="text-xs font-medium text-slate-600 mt-1">
                  Tunjukkan kode voucher di bawah ini ke kasir/mitra kampus untuk mengklaim hadiahmu.
                </p>
              </div>

              <div className="bg-emerald-50 border-2 border-dashed border-emerald-300 p-4 rounded-2xl flex items-center justify-between gap-3">
                <span className="font-mono text-lg font-black text-emerald-900 tracking-wider">
                  {redeemedModal.code}
                </span>
                <button
                  onClick={() => handleCopyCode(redeemedModal.code)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Tersalin!' : 'Salin'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Banner Header Campus Green Rewards */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-lime-50 p-6 md:p-8 rounded-[2rem] border-2 border-emerald-100 shadow-lg shadow-emerald-900/5 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="flex items-start sm:items-center gap-4">
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-3xl flex flex-col items-center justify-center shadow-md shadow-emerald-500/20 shrink-0 select-none"
          >
            <span className="text-3xl">🎁</span>
            <span className="text-[10px] font-black text-emerald-950">REWARD</span>
          </motion.div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-emerald-800 text-[11px] font-extrabold tracking-wide uppercase mb-1.5 border border-emerald-100">
              <GraduationCap className="w-3.5 h-3.5" />
              Campus Eco-Rewards
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Voucher <span className="text-emerald-600">Rewards</span>
            </h1>
            <p className="text-xs md:text-sm font-medium text-slate-600 mt-1">
              Tukarkan poin hasil aksi hijaumu dengan diskon kantin, sewa sepeda &amp; merchandise!
            </p>
          </div>
        </div>

        {/* Kartu Saldo Poin Mahasiswa */}
        <motion.div
          whileHover={{ scale: 1.03 }}
          className="bg-white/95 backdrop-blur-md px-5 py-3.5 rounded-2xl border-2 border-emerald-100 shadow-sm flex items-center gap-3 self-start md:self-auto"
        >
          <span className="text-2xl">⭐</span>
          <div>
            <p className="text-[11px] font-extrabold text-emerald-800 uppercase tracking-wider">
              Poin Tersedia
            </p>
            <p className="text-xl font-black text-slate-900">{userPoints} pts</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Grid Kartu Voucher */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vouchers.map((v, index) => {
          const canAfford = userPoints >= v.points_cost;
          const outOfStock = v.stock <= 0;

          return (
            <motion.div
              key={v.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.06 }}
              whileHover={{ y: -4 }}
              className="bg-white/95 backdrop-blur-xl p-6 md:p-7 rounded-[2rem] border-2 border-emerald-100/90 shadow-lg shadow-emerald-900/5 flex flex-col justify-between gap-5 relative overflow-hidden"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-200">
                    <Ticket className="w-3.5 h-3.5" />
                    {v.points_cost} pts
                  </span>

                  <span
                    className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
                      outOfStock
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Stok: {v.stock}
                  </span>
                </div>

                <h3 className="font-black text-lg text-slate-900 leading-snug">{v.title}</h3>
                <p className="text-xs md:text-sm font-medium text-slate-600 mt-1.5 leading-relaxed">
                  {v.description}
                </p>
              </div>

              <div className="pt-2 border-t border-dashed border-slate-200">
                <motion.button
                  whileHover={!outOfStock && canAfford ? { scale: 1.02 } : {}}
                  whileTap={!outOfStock && canAfford ? { scale: 0.97 } : {}}
                  onClick={() => handleRedeem(v)}
                  disabled={outOfStock || !canAfford || redeemingId === v.id}
                  className={`w-full py-3.5 px-4 rounded-2xl text-xs md:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                    outOfStock
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : canAfford
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md shadow-emerald-600/20'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  {outOfStock
                    ? 'Stok Habis'
                    : redeemingId === v.id
                    ? 'Memproses Penukaran...'
                    : canAfford
                    ? 'Tukar Voucher Sekarang'
                    : `Kurang ${v.points_cost - userPoints} pts`}
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
