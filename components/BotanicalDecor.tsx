'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function ClickableSprout({ label = 'Politeknik Negeri Bali' }: { label?: string }) {
  const [taps, setTaps] = useState(0);
  const [dewVisible, setDewVisible] = useState(false);

  const handleTap = () => {
    setTaps((t) => t + 1);
    setDewVisible(true);
    setTimeout(() => setDewVisible(false), 650);
  };

  return (
    <motion.button
      type="button"
      onClick={handleTap}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.94 }}
      className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E6F4EE] hover:bg-[#D5EDE3] border border-[#0D6E4F]/20 text-[#0A4D37] text-[11px] font-bold tracking-wide transition-colors cursor-pointer select-none shadow-xs"
      title="Klik untuk menyiram tunas kampus"
    >
      <motion.svg
        animate={{ rotate: taps % 2 === 0 ? [0, -10, 10, 0] : [0, 12, -12, 0] }}
        transition={{ duration: 0.45 }}
        className="w-4 h-4 text-[#0D6E4F]"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 21V11M12 11C12 6.5 8.5 3.5 4.5 3.5C4.5 7.5 7.5 11 12 11ZM12 11C12 6.5 15.5 3.5 19.5 3.5C19.5 7.5 16.5 11 12 11Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4.5 3.5C4.5 7.5 7.5 11 12 11C12 6.5 8.5 3.5 4.5 3.5Z"
          fill="#10B981"
          fillOpacity="0.25"
        />
        <path
          d="M19.5 3.5C19.5 7.5 16.5 11 12 11C12 6.5 15.5 3.5 19.5 3.5Z"
          fill="#0D6E4F"
          fillOpacity="0.25"
        />
      </motion.svg>

      <span>{taps > 0 ? `${label} · ${taps}x Disiram` : label}</span>

      <AnimatePresence>
        {dewVisible && (
          <motion.span
            initial={{ opacity: 1, y: 0, scale: 0.6 }}
            animate={{ opacity: 0, y: -18, scale: 1.1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute -top-2 right-3 text-[11px] font-extrabold text-[#0D6E4F] pointer-events-none"
          >
            +💧
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function BotanicalCorner({ className = '' }: { className?: string }) {
  const [swayCount, setSwayCount] = useState(0);

  return (
    <motion.div
      onClick={() => setSwayCount((c) => c + 1)}
      whileHover={{ scale: 1.04 }}
      animate={{
        rotate: swayCount > 0 ? [0, -7, 6, -3, 0] : [0, -1.5, 1.5, 0],
      }}
      transition={
        swayCount > 0
          ? { duration: 0.85, ease: 'easeInOut' }
          : { duration: 7, repeat: Infinity, ease: 'easeInOut' }
      }
      className={`cursor-pointer select-none ${className}`}
      title="Klik daun botani"
    >
      <svg className="w-32 h-32 md:w-36 md:h-36" viewBox="0 0 140 140" fill="none">
        <path
          d="M18 122C42 86 78 52 122 18"
          stroke="#0D6E4F"
          strokeOpacity="0.35"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M48 92C26 85 18 64 26 46C45 48 56 66 48 92Z"
          fill="#34D399"
          fillOpacity="0.22"
          stroke="#0D6E4F"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
        <path
          d="M78 62C58 55 51 36 59 20C77 22 86 38 78 62Z"
          fill="#0D6E4F"
          fillOpacity="0.2"
          stroke="#0D6E4F"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
        <path
          d="M64 78C84 92 106 88 120 71C103 56 82 59 64 78Z"
          fill="#10B981"
          fillOpacity="0.22"
          stroke="#0D6E4F"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
        <path
          d="M92 48C109 59 126 55 135 40C121 28 104 31 92 48Z"
          fill="#059669"
          fillOpacity="0.2"
          stroke="#0D6E4F"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
      </svg>
    </motion.div>
  );
}
