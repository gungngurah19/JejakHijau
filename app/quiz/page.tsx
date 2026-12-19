'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';

const questions = [
  {
    q: 'Apa tujuan utama dari konsep Green Tourism (Wisata Ramah Lingkungan)?',
    options: ['Meningkatkan jumlah turis tanpa batas', 'Menjaga kelestarian alam dan budaya lokal sambil berwisata', 'Membangun hotel mewah di tengah hutan'],
    answer: 1,
  },
  {
    q: 'Manakah kebiasaan terbaik untuk mengurangi jejak karbon saat berlibur?',
    options: ['Menggunakan transportasi umum atau sepeda', 'Membeli air minum kemasan plastik setiap jam', 'Meninggalkan AC menyala saat keluar kamar'],
    answer: 0,
  },
];

export default function QuizPage() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const handleAnswer = async (selectedIndex: number) => {
    const isCorrect = selectedIndex === questions[step].answer;
    const newScore = isCorrect ? score + 50 : score;
    setScore(newScore);

    if (step + 1 < questions.length) {
      setStep(step + 1);
    } else {
      setFinished(true);
      if (newScore > 0) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: prof } = await supabase.from('profiles').select('total_points').eq('id', user.id).single();
          await supabase.from('profiles').update({ total_points: (prof?.total_points || 0) + newScore }).eq('id', user.id);
        }
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-100">
      <h1 className="text-2xl font-bold text-emerald-800 mb-2">Green Quiz 🧠</h1>
      <p className="text-sm text-slate-500 mb-6">Jawab pertanyaan seputar wisata hijau dan dapatkan hingga 100 poin!</p>

      {finished ? (
        <div className="text-center py-6 space-y-3">
          <p className="text-4xl">🎉</p>
          <h2 className="text-xl font-bold">Kuis Selesai!</h2>
          <p className="text-slate-600">Kamu mendapatkan tambahan <strong className="text-emerald-600">+{score} pts</strong> ke akunmu.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-emerald-600">Pertanyaan {step + 1} dari {questions.length}</p>
          <h2 className="text-lg font-bold text-slate-800">{questions[step].q}</h2>
          <div className="space-y-2.5 pt-2">
            {questions[step].options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 text-sm font-medium transition"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
