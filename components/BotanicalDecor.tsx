'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

export function ClickableSprout({ label = 'Eco Mode' }: { label?: string }) {
  const [taps, setTaps] = useState(0);

  return (
    <motion.button
      type="button"
      onClick={() => setTaps((t) => t + 1)}
      whileHover={{ scale: 1.06, rotate: -3 }}
      whileTap={{ scale: 0.9, rotate: 8 }}
      animate={{ rotate: taps % 2 === 0 ? [0, -2, 2, 0] : [0, 4, -4, 0] }}
      transition={{ duration: 0.5 }}
      title="Klik tunas tanaman!"
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#D1FAE5] hover:bg-[#A7F3D0] border-2 border-[#064E3B] shadow-[2px_2px_0px_#064E3B] text-[#064E3B] text-xs font-extrabold cursor-pointer select-none"
    >
      <svg className="w-4 h-4 text-[#047857]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 22V11m0 0C12 6.5 8.5 3 4 3c0 4.5 3.5 8 8 8zm0 0c0-4.5 3.5-8 8-8 0 4.5-3.5 8-8 8z" />
        <path
          d="M12 22V11m0 0C12 6.5 8.5 3 4 3c0 4.5 3.5 8 8 8zm0 0c0-4.5 3.5-8 8-8 0 4.5-3.5 8-8 8z"
          stroke="#064E3B"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      <span>{taps > 0 ? `${label} • ${taps}x disiram` : label}</span>
    </motion.button>
  );
}

export function BotanicalCorner() {
  const [sway, setSway] = useState(false);

  return (
    <motion.div
      onClick={() => setSway(!sway)}
      animate={{ rotate: sway ? [0, -6, 6, -3, 0] : 0 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className="cursor-pointer select-none text-[#047857]/25 hover:text-[#047857]/50 transition"
      title="Klik daun untuk menggoyangkannya"
    >
      <svg className="w-28 h-28" viewBox="0 0 120 120" fill="none">
        <path
          d="M15 105C35 75 65 45 105 15"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M42 78C25 72 18 55 24 40C40 42 50 56 42 78Z"
          fill="#10B981"
          fillOpacity="0.35"
          stroke="#064E3B"
          strokeWidth="2.5"
        />
        <path
          d="M68 52C52 46 46 30 52 16C68 18 76 32 68 52Z"
          fill="#047857"
          fillOpacity="0.35"
          stroke="#064E3B"
          strokeWidth="2.5"
        />
        <path
          d="M55 66C72 78 90 74 102 60C88 48 70 50 55 66Z"
          fill="#34D399"
          fillOpacity="0.35"
          stroke="#064E3B"
          strokeWidth="2.5"
        />
        <path
          d="M80 40C94 50 108 46 116 34C104 24 90 26 80 40Z"
          fill="#059669"
          fillOpacity="0.35"
          stroke="#064E3B"
          strokeWidth="2.5"
        />
      </svg>
    </motion.div>
  );
}
