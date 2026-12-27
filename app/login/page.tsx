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
  const [sproutBounces, setSproutBounces] = useState(0);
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
          text: 'Akun mahasiswa berhasil dibuat. Silakan masuk lewat tab Masuk Akun.',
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
    <div className="relative min-h-[88vh] w-full flex items-center justify-center overflow-hidden bg-[#F6F5F0] px-4 py-10">
      <div className="hidden sm:block absolute top-4 left-4">
        <BotanicalCorner />
      </div>
      <div className="hidden sm:block absolute bottom-4 right-4 rotate-180">
        <BotanicalCorner />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 bg-white p-7 sm:p-10 rounded-2xl border-2 border-[#064E3B] shadow-[6px_6px_0px_#064E3B] w-full max-w-md space-y-6"
      >
        <div className="flex flex-col items-center text-center space-y-2.5">
          <motion.button
            type="button"
            onClick={() => setSproutBounces((c) => c + 1)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.88, rotate: -10 }}
            animate={{ y: sproutBounces % 2 === 0 ? [0, -4, 0] : [0, -8, 0] }}
            transition={{ duration: 0.4 }}
            className="w-16 h-16 rounded-2xl bg-[#047857] text-white border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] flex items-center justify-center cursor-pointer"
            title="Klik maskot tunas"
          >
            <Sprout className="w-8 h-8 text-[#D1FAE5]" />
          </motion.button>

          <ClickableSprout label="Campus Green Tourism" />

          <h1 className="text-3xl font-black text-[#064E3B] tracking-tight pt-1">
            Jejak<span className="text-[#047857]">Hijau</span>
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#064E3B]/75">
            Jelajahi ruang hijau kampus, validasi aksi lewat kamera &amp; kumpulkan poin bulanan.
          </p>
        </div>

        <div className="grid grid-cols-2 bg-[#F6F5F0] p-1 rounded-xl border-2 border-[#064E3B]">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setMessage(null);
            }}
            className={`py-2 text-xs font-extrabold rounded-lg transition cursor-pointer ${
              !isRegister ? 'bg-[#064E3B] text-white' : 'text-[#064E3B]/70 hover:text-[#064E3B]'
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
            className={`py-2 text-xs font-extrabold rounded-lg transition cursor-pointer ${
              isRegister ? 'bg-[#064E3B] text-white' : 'text-[#064E3B]/70 hover:text-[#064E3B]'
            }`}
          >
            Daftar Mahasiswa
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-[#064E3B] uppercase tracking-wider mb-1.5">
              Email Kampus / Pribadi
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#047857] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mahasiswa@kampus.ac.id"
                className="w-full pl-10 pr-4 py-3 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-bold placeholder:text-[#064E3B]/40 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-[#064E3B] uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#047857] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-11 py-3 bg-[#F6F5F0] focus:bg-white border-2 border-[#064E3B] rounded-xl text-[#064E3B] text-sm font-bold placeholder:text-[#064E3B]/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#064E3B]/60 hover:text-[#064E3B] cursor-pointer"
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
                className={`text-xs font-extrabold p-3.5 rounded-xl border-2 ${
                  message.isError
                    ? 'bg-rose-50 text-rose-900 border-rose-700'
                    : 'bg-[#D1FAE5] text-[#064E3B] border-[#064E3B]'
                }`}
              >
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-[#047857] hover:bg-[#065F46] disabled:opacity-50 text-white font-extrabold py-3.5 rounded-xl text-sm border-2 border-[#064E3B] shadow-[3px_3px_0px_#064E3B] flex items-center justify-center gap-2 transition cursor-pointer"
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
