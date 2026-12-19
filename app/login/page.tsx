'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, Sparkles, GraduationCap, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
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
          text: 'Yeay! Akun mahasiswa berhasil dibuat. Yuk klik tab Masuk Akun!',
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
    <div className="relative min-h-[90vh] w-full flex items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50 via-teal-50 to-lime-50 px-4 py-10 rounded-3xl">
      <motion.div
        animate={{ y: [0, -14, 0], rotate: [-4, 4, -4] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:flex items-center gap-2 bg-white/85 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-emerald-100 absolute top-12 left-12 text-xs font-bold text-emerald-800"
      >
        <span className="text-lg">👣</span> Campus Eco-Trail
      </motion.div>

      <motion.div
        animate={{ y: [0, 12, 0], rotate: [3, -3, 3] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:flex items-center gap-2 bg-white/85 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-teal-100 absolute bottom-14 left-16 text-xs font-bold text-teal-800"
      >
        <span className="text-lg">🌎</span> Zero Waste Campus
      </motion.div>

      <motion.div
        animate={{ y: [0, -12, 0], rotate: [5, -2, 5] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:flex items-center gap-2 bg-white/85 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-lime-200 absolute top-16 right-14 text-xs font-bold text-lime-800"
      >
        <span className="text-lg">🌿</span> Green Campus Explorer
      </motion.div>

      <motion.div
        animate={{ y: [0, 14, 0], rotate: [-3, 5, -3] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="hidden md:flex items-center gap-2 bg-white/85 backdrop-blur-md px-4 py-2 rounded-2xl shadow-sm border border-amber-200 absolute bottom-16 right-16 text-xs font-bold text-amber-800"
      >
        <span className="text-lg">🏅</span> Sustainable Student
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative z-10 bg-white/95 backdrop-blur-xl p-8 md:p-10 rounded-[2rem] shadow-xl shadow-emerald-900/10 border-2 border-emerald-100 w-full max-w-md"
      >
        <div className="flex flex-col items-center text-center mb-6">
          <motion.div
            whileHover={{ scale: 1.08 }}
            animate={
              isPasswordFocused && !showPassword
                ? { y: 4 }
                : { y: [0, -5, 0] }
            }
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-3xl flex flex-col items-center justify-center shadow-lg shadow-emerald-500/25 mb-3 cursor-pointer select-none"
          >
            <span className="text-3xl">🌱</span>
            <div className="flex items-center gap-1 mt-0.5 text-[11px] font-black text-emerald-950">
              {isPasswordFocused && !showPassword ? (
                <span>🙈 Tutup Mata!</span>
              ) : showPassword ? (
                <span>👀 Kelihatan!</span>
              ) : (
                <span>• ◡ •</span>
              )}
            </div>
          </motion.div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-800 text-[11px] font-extrabold tracking-wide uppercase mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            Campus Green Tourism
          </div>

          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Jejak<span className="text-emerald-600">Hijau</span>
          </h1>
          <p className="text-xs md:text-sm font-medium text-slate-600 mt-1">
            Jelajahi sudut hijau kampus, kumpulkan poin &amp; klaim reward!
          </p>
        </div>

        <div className="grid grid-cols-2 bg-slate-100 p-1.5 rounded-2xl mb-6 relative">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setMessage(null);
            }}
            className={`relative z-10 py-2 text-xs font-extrabold rounded-xl transition cursor-pointer ${
              !isRegister ? 'text-emerald-900' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {!isRegister && (
              <motion.div
                layoutId="authTabIndicator"
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="absolute inset-0 bg-white rounded-xl shadow-xs -z-10"
              />
            )}
            Masuk Akun
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setMessage(null);
            }}
            className={`relative z-10 py-2 text-xs font-extrabold rounded-xl transition cursor-pointer ${
              isRegister ? 'text-emerald-900' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {isRegister && (
              <motion.div
                layoutId="authTabIndicator"
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="absolute inset-0 bg-white rounded-xl shadow-xs -z-10"
              />
            )}
            Daftar Mahasiswa
          </button>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Kampus / Pribadi
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setIsPasswordFocused(false)}
                placeholder="mahasiswa@kampus.ac.id"
                className="w-full pl-10 pr-4 py-3 bg-slate-50/70 focus:bg-white border-2 border-slate-200 rounded-2xl text-slate-900 text-sm font-semibold placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => setIsPasswordFocused(false)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-11 py-3 bg-slate-50/70 focus:bg-white border-2 border-slate-200 rounded-2xl text-slate-900 text-sm font-semibold placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-700 transition cursor-pointer"
                aria-label="Intip password"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`text-xs font-bold p-3.5 rounded-2xl border ${
                  message.isError
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}
              >
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition cursor-pointer mt-2"
          >
            <Sparkles className="w-4 h-4" />
            {loading
              ? 'Menyiapkan Petualangan...'
              : isRegister
              ? 'Gabung JejakHijau Kampus'
              : 'Mulai Jelajah Kampus'}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
