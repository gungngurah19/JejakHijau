'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, Sprout, ArrowRight } from 'lucide-react';
import { BotanicalCorner, ClickableSprout } from '@/components/BotanicalDecor';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sproutTaps, setSproutTaps] = useState(0);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (isRegister) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage({ text: error.message, isError: true });
      } else {
        setMessage({
          text: 'Akun mahasiswa PNB berhasil dibuat. Silakan masuk lewat tab Masuk Akun.',
          isError: false,
        });
        setIsRegister(false);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage({ text: 'Email atau password salah: ' + error.message, isError: true });
      } else {
        router.push('/');
      }
    }
    setLoading(false);
  };

  return (
    <div className="relative min-h-[88vh] w-full flex items-center justify-center overflow-hidden px-4 py-10">
      <div className="hidden sm:block absolute top-4 left-4">
        <BotanicalCorner />
      </div>
      <div className="hidden sm:block absolute bottom-4 right-4 rotate-180">
        <BotanicalCorner />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="relative z-10 bg-white/95 backdrop-blur-xl p-7 sm:p-10 rounded-[2rem] border border-[#DCE4DC] shadow-[0_20px_50px_rgba(13,36,28,0.06)] w-full max-w-md space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-2.5">
          <motion.button
            type="button"
            onClick={() => setSproutTaps((c) => c + 1)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.9 }}
            animate={{ rotate: sproutTaps % 2 === 0 ? [0, -5, 5, 0] : [0, 7, -7, 0] }}
            transition={{ duration: 0.4 }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#0D6E4F] to-[#07422F] text-white shadow-lg shadow-[#0D6E4F]/20 flex items-center justify-center cursor-pointer"
            title="Klik tunas kampus"
          >
            <Sprout className="w-8 h-8 text-[#A7F3D0]" />
          </motion.button>

          <ClickableSprout label="Politeknik Negeri Bali" />

          <h1 className="text-3xl font-extrabold text-[#0D241C] tracking-tight pt-1">
            Jejak<span className="text-[#0D6E4F]">Hijau</span>
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 leading-relaxed">
            Jelajahi ruang hijau Bukit Jimbaran, dokumentasikan aksi ramah lingkungan &amp; raih reward kampus.
          </p>
        </div>

        {/* Switcher Tab */}
        <div className="grid grid-cols-2 bg-[#F7F5EE] p-1.5 rounded-2xl border border-[#E4E0D5]">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setMessage(null);
            }}
            className={`py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              !isRegister
                ? 'bg-white text-[#0D241C] shadow-xs'
                : 'text-[#0D241C]/60 hover:text-[#0D241C]'
            }`}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setMessage(null);
            }}
            className={`py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
              isRegister
                ? 'bg-white text-[#0D241C] shadow-xs'
                : 'text-[#0D241C]/60 hover:text-[#0D241C]'
            }`}
          >
            Daftar Mahasiswa
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-[#0D241C]/75 uppercase tracking-wider mb-1.5">
              Email Kampus / Pribadi
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#0D6E4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mahasiswa@pnb.ac.id"
                className="w-full pl-10 pr-4 py-3 bg-[#F7F5EE]/80 focus:bg-white border border-[#DCE4DC] focus:border-[#0D6E4F] rounded-2xl text-[#0D241C] text-sm font-semibold placeholder:text-[#0D241C]/35 focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#0D241C]/75 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#0D6E4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-11 py-3 bg-[#F7F5EE]/80 focus:bg-white border border-[#DCE4DC] focus:border-[#0D6E4F] rounded-2xl text-[#0D241C] text-sm font-semibold placeholder:text-[#0D241C]/35 focus:outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#0D241C]/50 hover:text-[#0D6E4F] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`text-xs font-bold p-3.5 rounded-2xl border ${
                  message.isError
                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                    : 'bg-[#E6F4EE] text-[#0A4D37] border-[#0D6E4F]/20'
                }`}
              >
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] hover:from-[#0A573E] hover:to-[#07422F] disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-sm shadow-lg shadow-[#0D6E4F]/20 flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {loading
              ? 'Memproses...'
              : isRegister
              ? 'Daftar Akun Mahasiswa'
              : 'Masuk ke JejakHijau'}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
