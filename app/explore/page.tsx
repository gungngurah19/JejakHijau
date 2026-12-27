'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, CheckCircle2, ExternalLink, Compass, Trees } from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

export default function ExploreCampusPage() {
  const [spots, setSpots] = useState<any[]>([]);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadSpots = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const todayStr = new Date().toISOString().slice(0, 10);

    const { data: spotList } = await supabase.from('campus_spots').select('*');
    const { data: todayChecks } = await supabase
      .from('spot_checkins')
      .select('spot_id')
      .eq('user_id', user.id)
      .eq('checkin_date', todayStr);

    setSpots(spotList || []);
    setCheckedIds((todayChecks || []).map((c) => c.spot_id));
  };

  useEffect(() => {
    loadSpots();
  }, []);

  const handleCheckIn = async (spot: any) => {
    if (!userId || checkedIds.includes(spot.id)) return;
    setCheckingId(spot.id);

    const { error } = await supabase.from('spot_checkins').insert({
      user_id: userId,
      spot_id: spot.id,
    });

    if (error) {
      showToast('Kamu sudah check-in di spot ini hari ini.');
      setCheckingId(null);
      return;
    }

    const currentMonthStr = new Date().toISOString().slice(0, 7);
    const { data: prof } = await supabase
      .from('profiles')
      .select('total_points, monthly_points, current_month')
      .eq('id', userId)
      .single();

    const currentMonthly =
      prof?.current_month === currentMonthStr ? (prof?.monthly_points || 0) : 0;

    await supabase
      .from('profiles')
      .update({
        total_points: (prof?.total_points || 0) + spot.points_reward,
        monthly_points: currentMonthly + spot.points_reward,
        current_month: currentMonthStr,
      })
      .eq('id', userId);

    await supabase.from('point_logs').insert({
      user_id: userId,
      title: `Check-in Spot: ${spot.name}`,
      amount: spot.points_reward,
    });

    showToast(`Check-in berhasil! +${spot.points_reward} pts ditambahkan.`);
    setCheckingId(null);
    loadSpots();
  };
  return (
    <div className="space-y-8 pb-12">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="fixed top-5 right-5 z-50 px-5 py-3.5 rounded-xl bg-[#D1FAE5] border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] text-xs font-extrabold text-[#064E3B]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header dengan Hiasan Daun Interaktif */}
      <div className="relative overflow-hidden bg-white p-6 md:p-8 rounded-2xl border-2 border-[#064E3B] shadow-[5px_5px_0px_#064E3B] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2 relative z-10">
          <ClickableSprout label="Campus Eco-Spots" />
          <h1 className="text-2xl sm:text-3xl font-black text-[#064E3B] tracking-tight pt-1">
            Jelajah Ruang Hijau Kampus
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75 max-w-xl">
            Kunjungi titik ramah lingkungan di sekitar fakultas dan lakukan check-in harian untuk mengumpulkan poin wisata kampus.
          </p>
        </div>

        <div className="hidden sm:block shrink-0">
          <BotanicalCorner />
        </div>
      </div>

      {/* Daftar Spot Wisata Kampus */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {spots.map((spot) => {
          const isChecked = checkedIds.includes(spot.id);
          return (
            <motion.div
              key={spot.id}
              whileHover={{ y: -3 }}
              className="bg-white p-6 rounded-2xl border-2 border-[#064E3B] shadow-[4px_4px_0px_#064E3B] flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F6F5F0] border border-[#064E3B] text-[10px] font-black uppercase text-[#064E3B]">
                    <Trees className="w-3.5 h-3.5 text-[#047857]" />
                    {spot.category || 'Eco-Spot'}
                  </span>
                  <span className="px-3 py-1 rounded-md bg-[#D1FAE5] border border-[#064E3B] text-xs font-black text-[#064E3B]">
                    +{spot.points_reward} pts
                  </span>
                </div>

                <h3 className="font-black text-lg text-[#064E3B]">{spot.name}</h3>
                <p className="text-xs font-extrabold text-[#047857] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {spot.faculty_area}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75 leading-relaxed">
                  {spot.description}
                </p>
              </div>

              <div className="flex items-center gap-2.5 pt-2 border-t-2 border-[#EDE8DF]">
                {isChecked ? (
                  <div className="flex-1 py-2.5 px-4 rounded-xl bg-[#D1FAE5] border-2 border-[#064E3B] text-[#064E3B] text-xs font-extrabold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#047857]" />
                    Sudah Check-in Hari Ini
                  </div>
                ) : (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    disabled={checkingId === spot.id}
                    onClick={() => handleCheckIn(spot)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white border-2 border-[#064E3B] shadow-[2px_2px_0px_#064E3B] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <Compass className="w-4 h-4" />
                    {checkingId === spot.id ? 'Memproses...' : 'Check-in Lokasi'}
                  </motion.button>
                )}

                {spot.maps_url && (
                  <a
                    href={spot.maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-[#F6F5F0] hover:bg-[#EDE8DF] border-2 border-[#064E3B] text-[#064E3B]"
                    title="Lihat Lokasi"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
