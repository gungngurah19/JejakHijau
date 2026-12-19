'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, CheckCircle2, XCircle, Sparkles, GraduationCap, RotateCcw, ArrowRight } from 'lucide-react';

const questions = [
  {
    q: 'Apa tujuan utama dari konsep Green Tourism (Wisata Ramah Lingkungan)?',
    options: [
      'Meningkatkan jumlah turis tanpa batas',
      'Menjaga kelestarian alam dan budaya lokal sambil berwisata',
      'Membangun hotel mewah di tengah hutan',
    ],
    answer: 1,
  },
  {
    q: 'Manakah kebiasaan terbaik untuk mengurangi jejak karbon saat beraktivitas di kampus?',
    options: [
      'Menggunakan sepeda kampus, jalan kaki, atau transportasi umum',
      'Membeli air minum kemasan plastik sekali pakai setiap jam',
      'Meninggalkan AC dan lampu kelas menyala saat sudah kosong',
    ],
    answer: 0,
  },
  {
    q: 'Apa manfaat membawa tumbler pribadi ke area kampus dan tempat wisata?',
    options: [
      'Membuat tas menjadi lebih berat tanpa manfaat lingkungan',
      'Mengurangi timbulan sampah botol plastik sekali pakai secara signifikan',
      'Menambah limbah mikroplastik di saluran air kampus',
    ],
    answer: 1,
  },
];

export default function QuizPage() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleAnswer = async (selectedIndex: number) => {
    if (selectedOption !== null) return; // Cegah klik ganda saat animasi jawaban
    setSelectedOption(selectedIndex);

    const isCorrect = selectedIndex === questions[step].answer;
    const newScore = isCorrect ? score + 50 : score;
    setScore(newScore);

    // Beri jeda 900ms agar mahasiswa bisa melihat animasi benar/salah sebelum pindah soal
    setTimeout(async () => {
      setSelectedOption(null);

      if (step + 1 < questions.length) {
        setStep(step + 1);
      } else {
        setFinished(true);
        if (newScore > 0) {
          setSaving(true);
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: prof } = await supabase
              .from('profiles')
              .select('total_points')
              .eq('id', user.id)
              .single();
            await supabase
              .from('profiles')
              .update({ total_points: (prof?.total_points || 0) + newScore })
              .eq('id', user.id);
          }
          setSaving(false);
        }
      }
    }, 900);
  };

  const resetQuiz = () => {
    setStep(0);
    setScore(0);
    setSelectedOption(null);
    setFinished(false);
  };

  const progressPercent = finished
    ? 100
    : Math.round(((step + 1) / questions.length) * 100);

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-6 px-2">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-2xl bg-white/95 backdrop-blur-xl p-7 md:p-10 rounded-[2rem] shadow-xl shadow-emerald-900/10 border-2 border-emerald-100 space-y-6"
      >
        {/* Header Quiz */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-emerald-50">
          <div className="flex items-center gap-3.5">
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              className="w-14 h-14 bg-gradient-to-tr from-emerald-500 to-lime-400 rounded-2xl flex flex-col items-center justify-center shadow-md shadow-emerald-500/20 shrink-0 select-none"
            >
              <span className="text-2xl">🧠</span>
              <span className="text-[9px] font-black text-emerald-950">QUIZ</span>
            </motion.div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100/80 text-emerald-800 text-[10px] font-extrabold tracking-wide uppercase mb-1">
                <GraduationCap className="w-3 h-3" />
                Eco-Literacy Challenge
              </div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                Green <span className="text-emerald-600">Quiz</span>
              </h1>
            </div>
          </div>

          {/* Live Score Pill */}
          <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-2xl self-start sm:self-auto text-right">
            <p className="text-[10px] font-extrabold text-emerald-700 uppercase">Skor Kuis</p>
            <p className="text-lg font-black text-emerald-900">+{score} pts</p>
          </div>
        </div>

        {/* Progress Bar Animasi */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-extrabold text-slate-500">
            <span>
              {finished ? 'Semua Pertanyaan Selesai!' : `Pertanyaan ${step + 1} dari ${questions.length}`}
            </span>
            <span className="text-emerald-700">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
            />
          </div>
        </div>

        {/* Area Pertanyaan / Hasil Akhir */}
        <AnimatePresence mode="wait">
          {finished ? (
            <motion.div
              key="quiz-finished"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="text-center py-6 space-y-5"
            >
              <motion.div
                animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className="text-6xl inline-block select-none"
              >
                {score >= 100 ? '🏆' : score > 0 ? '🎉' : '🌱'}
              </motion.div>

              <div className="space-y-1.5">
                <h2 className="text-2xl font-black text-slate-900">
                  {score >= 100 ? 'Luar Biasa, Eco-Genius!' : 'Kuis Selesai!'}
                </h2>
                <p className="text-sm font-medium text-slate-600 max-w-md mx-auto">
                  {saving
                    ? 'Sedang menyimpan poin ke akun mahasiswa kamu...'
                    : score > 0
                    ? `Selamat! Kamu berhasil mengumpulkan +${score} pts dan sudah langsung ditambahkan ke saldo akunmu.`
                    : 'Belum ada jawaban yang tepat kali ini. Yuk coba ulangi kuisnya untuk panen poin!'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={resetQuiz}
                  className="w-full sm:w-auto px-5 py-3 rounded-2xl border-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Main Lagi
                </motion.button>

                <Link
                  href="/vouchers"
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-extrabold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  Tukar Poin ke Voucher
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`question-${step}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-4 pt-2"
            >
              <h2 className="text-lg md:text-xl font-black text-slate-900 leading-snug">
                {questions[step].q}
              </h2>

              <div className="space-y-3 pt-1">
                {questions[step].options.map((opt, i) => {
                  const isPicked = selectedOption === i;
                  const isCorrect = i === questions[step].answer;

                  let buttonStyle =
                    'bg-slate-50/70 hover:bg-emerald-50/70 border-slate-200 hover:border-emerald-400 text-slate-800';
                  if (selectedOption !== null) {
                    if (isCorrect) {
                      buttonStyle = 'bg-emerald-100 border-emerald-500 text-emerald-950';
                    } else if (isPicked && !isCorrect) {
                      buttonStyle = 'bg-rose-100 border-rose-500 text-rose-950';
                    } else {
                      buttonStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                    }
                  }

                  return (
                    <motion.button
                      key={i}
                      whileHover={selectedOption === null ? { scale: 1.01, x: 4 } : {}}
                      whileTap={selectedOption === null ? { scale: 0.99 } : {}}
                      onClick={() => handleAnswer(i)}
                      disabled={selectedOption !== null}
                      className={`w-full text-left p-4 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-3 transition cursor-pointer ${buttonStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xs font-black text-slate-700 shrink-0">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{opt}</span>
                      </div>

                      {selectedOption !== null && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {selectedOption !== null && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
