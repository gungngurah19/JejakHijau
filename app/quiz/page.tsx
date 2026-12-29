'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, CalendarCheck } from 'lucide-react';
import { ClickableSprout } from '@/components/BotanicalDecor';

const questions = [
  {
    q: 'Apa tujuan utama dari konsep Campus Green Tourism di Politeknik Negeri Bali?',
    options: [
      'Menjadikan kampus area wisata komersial berbayar',
      'Mendorong mobilitas & aktivitas ramah lingkungan di area kampus',
      'Membangun gedung parkir bertingkat di atas taman kampus',
    ],
    answer: 1,
  },
  {
    q: 'Kebiasaan mana yang paling efektif menekan sampah plastik harian mahasiswa?',
    options: [
      'Membawa tumbler pribadi dan mengisi ulang di dispenser kampus',
      'Membeli air mineral botol kecil setiap pergantian jam kuliah',
      'Menggunakan sedotan plastik sekali pakai di kantin',
    ],
    answer: 0,
  },
  {
    q: 'Apa manfaat berjalan kaki atau bersepeda antar-gedung jurusan di kawasan Bukit Jimbaran?',
    options: [
      'Menambah kemacetan di gerbang kampus',
      'Mengurangi emisi karbon kampus sekaligus menjaga kebugaran',
      'Mempercepat kerusakan jalur pedestrian kampus',
    ],
    answer: 1,
  },
  {
    q: 'Apa arti dari prinsip 3R dalam pengelolaan sampah kampus?',
    options: [
      'Read, Remember, Repeat',
      'Reduce, Reuse, Recycle',
      'Remove, Replace, Rebuild',
    ],
    answer: 1,
  },
  {
    q: 'Jenis sampah manakah yang dapat diolah menjadi pupuk kompos di taman kampus?',
    options: [
      'Sisa daun kering dan sisa makanan organik kantin',
      'Botol plastik minuman dan bungkus camilan berlapis foil',
      'Baterai bekas dan komponen elektronik rusak',
    ],
    answer: 0,
  },
  {
    q: 'Tindakan hemat energi paling sederhana saat meninggalkan ruang kelas atau bengkel kosong adalah...',
    options: [
      'Membiarkan proyektor tetap menyala agar cepat dipakai kelas berikutnya',
      'Mematikan lampu, AC, dan kipas angin sebelum keluar ruangan',
      'Membuka pintu kelas lebar-lebar saat AC menyala penuh',
    ],
    answer: 1,
  },
  {
    q: 'Apa fungsi utama Ruang Terbuka Hijau (RTH) di lingkungan kampus?',
    options: [
      'Sebagai area parkir cadangan saat acara wisuda',
      'Menyerap karbon dioksida, menahan air hujan, dan menyejukkan suhu mikro',
      'Tempat menumpuk limbah konstruksi bangunan',
    ],
    answer: 1,
  },
  {
    q: 'Bagaimana cara mengurangi limbah kertas saat mengerjakan tugas kuliah?',
    options: [
      'Mencetak semua draf tugas satu sisi setiap kali revisi',
      'Menggunakan pengumpulan tugas digital atau mencetak bolak-balik jika perlu',
      'Membuang kertas kosong yang terlipat sedikit',
    ],
    answer: 1,
  },
  {
    q: 'Apa yang dimaksud dengan jejak karbon (carbon footprint)?',
    options: [
      'Bekas ban kendaraan bermotor di jalan aspal kampus',
      'Total emisi gas rumah kaca yang dihasilkan dari aktivitas manusia',
      'Jejak sepatu di tanah taman botani',
    ],
    answer: 1,
  },
  {
    q: 'Saat membeli makanan di kantin PNB untuk dibawa pulang, langkah paling ramah lingkungan adalah...',
    options: [
      'Meminta kantong kresek ganda agar tidak mudah sobek',
      'Membawa kotak makan (lunch box) dan tas kain sendiri',
      'Menggunakan wadah styrofoam sekali pakai',
    ],
    answer: 1,
  },
  {
    q: 'Mengapa wadah styrofoam tidak disarankan di lingkungan Green Campus?',
    options: [
      'Harganya terlalu mahal dibandingkan wadah kaca',
      'Sulit terurai secara alami dan berisiko melepaskan zat berbahaya saat terkena panas',
      'Mudah larut jika terkena air hujan',
    ],
    answer: 1,
  },
  {
    q: 'Apa peran lubang resapan biopori di halaman kampus?',
    options: [
      'Saluran pembuangan limbah kimia laboratorium',
      'Lubang resapan air hujan untuk mencegah genangan dan menyuburkan tanah',
      'Tempat menyimpan kabel listrik bawah tanah',
    ],
    answer: 1,
  },
  {
    q: 'Manakah contoh penerapan wisata edukasi hijau (eco-tourism) di kampus?',
    options: [
      'Mengadakan balap motor di jalur sepeda kampus',
      'Tur pengenalan tanaman lokal Bali dan sistem kompos kampus bagi mahasiswa',
      'Membakar sampah daun kering di tengah lapangan',
    ],
    answer: 1,
  },
  {
    q: 'Apa manfaat memilih transportasi umum atau berbagi tumpangan (carpooling) ke kampus?',
    options: [
      'Mengurangi jumlah kendaraan pribadi dan emisi gas buang di area kampus',
      'Membuat waktu tempuh selalu lebih lambat tanpa manfaat',
      'Meningkatkan konsumsi bahan bakar fosil per orang',
    ],
    answer: 0,
  },
  {
    q: 'Bagaimana cara bijak menggunakan air bersih di toilet dan wastafel kampus?',
    options: [
      'Membiarkan keran mengalir saat menyabuni tangan',
      'Menutup keran rapat setelah digunakan dan melapor jika ada pipa bocor',
      'Menggunakan air bersih untuk menyiram halaman beraspal setiap siang',
    ],
    answer: 1,
  },
  {
    q: 'Sampah elektronik (e-waste) seperti kabel rusak dan baterai bekas sebaiknya...',
    options: [
      'Dicampur ke tempat sampah organik',
      'Dikumpulkan di dropbox khusus limbah B3 / e-waste agar didaur ulang aman',
      'Dibakar bersama sampah plastik',
    ],
    answer: 1,
  },
  {
    q: 'Apa keuntungan membeli produk makanan/minuman lokal di sekitar kampus?',
    options: [
      'Mengurangi emisi transportasi distribusi jarak jauh dan mendukung ekonomi lokal',
      'Menambah limbah kemasan impor',
      'Tidak berpengaruh pada jejak karbon',
    ],
    answer: 0,
  },
  {
    q: 'Apa makna dari istilah "Zero Waste" dalam gaya hidup mahasiswa?',
    options: [
      'Tidak pernah makan dan minum selama di kampus',
      'Meminimalkan timbulan sampah dengan menolak, mengurangi, dan menggunakan ulang barang',
      'Membuang semua sampah ke sungai agar tidak terlihat di kampus',
    ],
    answer: 1,
  },
  {
    q: 'Mengapa memisahkan tempat sampah organik dan anorganik itu penting?',
    options: [
      'Agar petugas kebersihan bekerja dua kali lipat',
      'Memudahkan proses daur ulang anorganik dan pengomposan organik tanpa tercampur',
      'Hanya untuk hiasan warna-warni di koridor jurusan',
    ],
    answer: 1,
  },
  {
    q: 'Siapa yang paling berperan dalam keberhasilan program Green Campus PNB?',
    options: [
      'Hanya petugas kebersihan taman kampus',
      'Seluruh warga kampus: mahasiswa, dosen, staf, dan pengelola kantin secara bersama',
      'Hanya tamu yang berkunjung sesekali ke kampus',
    ],
    answer: 1,
  },
];

export default function QuizPage() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [alreadyClaimedToday, setAlreadyClaimedToday] = useState(false);

  useEffect(() => {
    const checkDailyStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const todayStr = new Date().toISOString().slice(0, 10);
      const { data: prof } = await supabase
        .from('profiles')
        .select('last_quiz_date')
        .eq('id', user.id)
        .single();

      if (prof?.last_quiz_date === todayStr) {
        setAlreadyClaimedToday(true);
      }
    };
    checkDailyStatus();
  }, []);
  const handleSelectOption = async (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);

    const isCorrect = idx === questions[step].answer;
    const updatedScore = isCorrect ? score + 5 : score;
    setScore(updatedScore);

    setTimeout(async () => {
      if (step + 1 < questions.length) {
        setStep(step + 1);
        setSelected(null);
      } else {
        setFinished(true);
        if (updatedScore > 0 && !alreadyClaimedToday) {
          setSaving(true);
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const todayStr = new Date().toISOString().slice(0, 10);
            const currentMonthStr = new Date().toISOString().slice(0, 7);

            const { data: prof } = await supabase
              .from('profiles')
              .select('total_points, monthly_points, current_month')
              .eq('id', user.id)
              .single();

            const currentMonthly =
              prof?.current_month === currentMonthStr ? (prof?.monthly_points || 0) : 0;

            await supabase
              .from('profiles')
              .update({
                total_points: (prof?.total_points || 0) + updatedScore,
                monthly_points: currentMonthly + updatedScore,
                current_month: currentMonthStr,
                last_quiz_date: todayStr,
              })
              .eq('id', user.id);

            await supabase.from('point_logs').insert({
              user_id: user.id,
              title: `Eco Quiz Harian (${updatedScore / 5}/20 Benar)`,
              amount: updatedScore,
            });

            setAlreadyClaimedToday(true);
          }
          setSaving(false);
        }
      }
    }, 650);
  };

  const resetQuiz = () => {
    setStep(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
  };

  return (
    <div className="max-w-2xl mx-auto pb-12 space-y-5">
      {alreadyClaimedToday && !finished && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-xs font-bold text-amber-900">
          <CalendarCheck className="w-5 h-5 text-amber-600 shrink-0" />
          <span>
            Poin Eco Quiz hari ini sudah diklaim. Kamu tetap bisa mengerjakan kuis untuk latihan!
          </span>
        </div>
      )}

      <div className="bg-white p-7 md:p-10 rounded-[2rem] border border-[#DCE4DC] shadow-[0_12px_40px_rgba(13,36,28,0.04)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFECE4] pb-5">
          <div className="space-y-1.5">
            <ClickableSprout label="20 Soal · 5 Poin / Soal" />
            <h1 className="text-2xl font-extrabold text-[#0D241C] tracking-tight">
              Eco Quiz Kampus PNB
            </h1>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#E6F4EE] border border-[#0D6E4F]/20 text-xs font-extrabold text-[#0D6E4F] self-start sm:self-auto">
            Skor: {score} / 100 pts
          </span>
        </div>

        {finished ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-6 space-y-5"
          >
            <div className="inline-block px-4 py-1.5 rounded-full bg-[#E6F4EE] border border-[#0D6E4F]/20 text-xs font-extrabold text-[#0D6E4F]">
              20 Soal Selesai
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0D241C]">
              Skor Akhir: {score} Poin ({score / 5}/20 Benar)
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#0D241C]/65 max-w-md mx-auto leading-relaxed">
              {saving
                ? 'Menyimpan poin ke saldo akumulasi & riwayat aktivitas...'
                : alreadyClaimedToday && score > 0
                ? 'Poin harian sudah tercatat di saldo akumulasi & klasemen bulananmu!'
                : 'Coba lagi besok untuk mengklaim poin kuis harian berikutnya.'}
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={resetQuiz}
                className="px-5 py-3 rounded-2xl border border-[#DCE4DC] bg-[#F7F5EE] hover:bg-[#EFECE4] text-[#0D241C] text-xs font-bold flex items-center gap-2 cursor-pointer transition"
              >
                <RotateCcw className="w-4 h-4" />
                Latihan Ulang
              </button>
              <Link
                href="/vouchers"
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#0D6E4F] to-[#0A573E] text-white text-xs font-bold shadow-md shadow-[#0D6E4F]/20 flex items-center gap-2 transition"
              >
                Tukar Voucher
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#0D241C]/60">
                <span>
                  Pertanyaan {step + 1} dari {questions.length}
                </span>
                <span className="text-[#0D6E4F]">+5 pts / jawaban benar</span>
              </div>
              <div className="w-full h-2.5 bg-[#F7F5EE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#0D6E4F] to-[#10B981] transition-all duration-300 rounded-full"
                  style={{ width: `${((step + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <h2 className="text-lg sm:text-xl font-extrabold text-[#0D241C] leading-snug">
              {questions[step].q}
            </h2>

            <div className="space-y-3">
              {questions[step].options.map((opt, i) => {
                const isPicked = selected === i;
                const isCorrect = i === questions[step].answer;

                let style = 'bg-[#F7F5EE]/80 hover:bg-[#E6F4EE]/50 border-[#DCE4DC] text-[#0D241C]';
                if (selected !== null) {
                  if (isCorrect) style = 'bg-[#E6F4EE] border-[#0D6E4F] text-[#0A4D37]';
                  else if (isPicked) style = 'bg-rose-50 border-rose-400 text-rose-900';
                  else style = 'bg-zinc-50 border-zinc-200 text-zinc-400';
                }

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => handleSelectOption(i)}
                    className={`w-full text-left p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-3 transition cursor-pointer ${style}`}
                  >
                    <span>{opt}</span>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-[#0D6E4F] shrink-0" />
                    )}
                    {selected !== null && isPicked && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
