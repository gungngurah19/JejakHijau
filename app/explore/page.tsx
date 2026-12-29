'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, CheckCircle2, ExternalLink, Navigation, Trees, LocateFixed } from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export default function ExploreCampusPage() {
  const [spots, setSpots] = useState<any[]>([]);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [userId, setUserId] = useState<string>('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'ready' | 'denied'>('idle');
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  const showToast = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(null), 4500);
  };

  const detectUserLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }
    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsStatus('ready');
      },
      () => {
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const loadSpots = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    setUserId(user.id);

    const todayStr = new Date().toISOString().slice(0, 10);

    const { data: spotList } = await supabase.from('campus_spots').select('*').order('name');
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
    detectUserLocation();
  }, []);

  const handleGpsCheckIn = async (spot: any) => {
    if (!userId || checkedIds.includes(spot.id)) return;

    if (!userCoords) {
      showToast('Aktifkan izin lokasi (GPS) browser terlebih dahulu untuk check-in!', true);
      detectUserLocation();
      return;
    }

    const distance = calculateDistanceMeters(
      userCoords.lat,
      userCoords.lng,
      spot.latitude,
      spot.longitude
    );
    const maxRadius = spot.radius_meters || 200;

    if (distance > maxRadius) {
      showToast(
        `Jarakmu masih ${distance} meter dari lokasi (maksimal ${maxRadius} meter untuk check-in).`,
        true
      );
      return;
    }

    setCheckingId(spot.id);

    const { error } = await supabase.from('spot_checkins').insert({
      user_id: userId,
      spot_id: spot.id,
    });

    if (error) {
      showToast('Kamu sudah check-in di spot ini hari ini.', true);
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
      title: `Check-in GPS: ${spot.name} (${distance}m)`,
      amount: spot.points_reward,
    });

    showToast(`Check-in GPS valid (${distance}m)! +${spot.points_reward} pts ditambahkan.`);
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
            className={`fixed top-5 right-5 z-50 max-w-sm px-5 py-3.5 rounded-2xl border shadow-lg text-xs font-bold ${
              toast.isError
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : 'bg-[#E6F4EE] text-[#0A4D37] border-[#0D6E4F]/25'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Jelajah Kampus */}
      <div className="relative overflow-hidden bg-white p-7 md:p-9 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2.5 relative z-10">
          <ClickableSprout label="GPS Eco-Tourism Trail · PNB" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0D241C] tracking-tight">
            Jelajah Ruang Hijau Kampus
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 max-w-xl leading-relaxed">
            Kunjungi spot ramah lingkungan di area kampus Politeknik Negeri Bali. Sistem memverifikasi radius GPS secara otomatis sebelum poin kunjungan dicairkan.
          </p>

          <div className="pt-1">
            <button
              type="button"
              onClick={detectUserLocation}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F7F5EE] hover:bg-[#EFECE4] border border-[#DCE4DC] text-[11px] font-bold text-[#0D241C] cursor-pointer transition"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#0D6E4F]" />
              {gpsStatus === 'locating'
                ? 'Mendeteksi koordinat GPS...'
                : gpsStatus === 'ready' && userCoords
                ? `GPS Aktif (${userCoords.lat.toFixed(4)}, ${userCoords.lng.toFixed(4)})`
                : 'Aktifkan GPS Lokasi'}
            </button>
          </div>
        </div>

        <div className="hidden sm:block shrink-0">
          <BotanicalCorner />
        </div>
      </div>

      {/* Daftar Spot Wisata Kampus */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {spots.map((spot) => {
          const isChecked = checkedIds.includes(spot.id);
          const distanceMeters =
            userCoords && spot.latitude && spot.longitude
              ? calculateDistanceMeters(
                  userCoords.lat,
                  userCoords.lng,
                  spot.latitude,
                  spot.longitude
                )
              : null;
          const withinRange =
            distanceMeters !== null && distanceMeters <= (spot.radius_meters || 200);

          return (
            <motion.div
              key={spot.id}
              whileHover={{ y: -3 }}
              className="bg-white p-6 md:p-7 rounded-[2rem] border border-[#DCE4DC] shadow-[0_8px_30px_rgba(13,36,28,0.03)] flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F5EE] border border-[#E4E0D5] text-[10px] font-extrabold uppercase text-[#0D241C]">
                    <Trees className="w-3.5 h-3.5 text-[#0D6E4F]" />
                    {spot.category || 'Eco-Spot'}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#E6F4EE] border border-[#0D6E4F]/15 text-xs font-extrabold text-[#0D6E4F]">
                    +{spot.points_reward} pts
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-lg text-[#0D241C] leading-snug">{spot.name}</h3>
                  <p className="text-xs font-bold text-[#0D6E4F] flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {spot.faculty_area}
                  </p>
                </div>

                <div className="text-[11px] font-semibold text-[#0D241C]/65 bg-[#F7F5EE] px-3.5 py-2.5 rounded-2xl border border-[#E4E0D5] flex items-center justify-between">
                  <span>
                    {Number(spot.latitude).toFixed(4)}, {Number(spot.longitude).toFixed(4)}
                  </span>
                  {distanceMeters !== null && (
                    <span
                      className={`font-extrabold ${
                        withinRange ? 'text-[#0D6E4F]' : 'text-amber-700'
                      }`}
                    >
                      Jarak: {distanceMeters}m (Maks {spot.radius_meters || 200}m)
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 leading-relaxed">
                  {spot.description}
                </p>
              </div>

              <div className="flex items-center gap-2.5 pt-3 border-t border-[#EFECE4]">
                {isChecked ? (
                  <div className="flex-1 py-3 px-4 rounded-2xl bg-[#E6F4EE] border border-[#0D6E4F]/20 text-[#0A4D37] text-xs font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0D6E4F]" />
                    Sudah Check-in Hari Ini
                  </div>
                ) : (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={checkingId === spot.id}
                    onClick={() => handleGpsCheckIn(spot)}
                    className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] hover:from-[#0A573E] hover:to-[#07422F] text-white shadow-md shadow-[#0D6E4F]/15 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <Navigation className="w-4 h-4 text-[#A7F3D0]" />
                    {checkingId === spot.id ? 'Memverifikasi GPS...' : 'Verifikasi & Check-in'}
                  </motion.button>
                )}

                {spot.maps_url && (
                  <a
                    href={spot.maps_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 rounded-2xl bg-[#F7F5EE] hover:bg-[#EFECE4] border border-[#DCE4DC] text-[#0D241C] transition"
                    title="Buka Google Maps"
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
