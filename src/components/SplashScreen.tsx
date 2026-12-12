import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

interface Props {
  onDone: () => void;
}

function MusicBar({ delay, height }: { delay: number; height: number }) {
  return (
    <motion.div
      className="w-2 rounded-full bg-sp-green"
      style={{ height }}
      animate={{ scaleY: [0.2, 1, 0.3, 0.9, 0.2] }}
      transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  );
}

export default function SplashScreen({ onDone }: Props) {
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 400);
    const t2 = setTimeout(() => setPhase('out'), 2200);
    const t3 = setTimeout(onDone, 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  const bars = [
    { h: 32, d: 0 }, { h: 48, d: 0.1 }, { h: 56, d: 0.2 },
    { h: 64, d: 0.05 }, { h: 48, d: 0.15 }, { h: 40, d: 0.25 },
    { h: 56, d: 0.08 }, { h: 44, d: 0.18 }, { h: 60, d: 0.12 },
    { h: 36, d: 0.22 }, { h: 52, d: 0.03 }, { h: 48, d: 0.17 },
  ];

  return (
    <AnimatePresence>
      {phase !== 'out' ? (
        <motion.div
          key="splash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-sp-black"
        >
          {/* Background radial glow */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <motion.div
              className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sp-green/10 blur-3xl"
              animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          {/* Spotify-style logo */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
            className="mb-8"
          >
            <svg width="80" height="80" viewBox="0 0 32 32" fill="none" aria-hidden>
              <circle cx="16" cy="16" r="16" fill="#CF0F47" />
              <path
                d="M22.5 20.5c-3.5-2.1-8.5-2.3-11.5-1.3-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.4-1.1 9-.8 12.9 1.5.4.2.5.7.3 1.1-.2.4-.9.3-1.3.1zm1-3.2C20 15 14 14.7 10.3 15.9c-.5.1-1-.1-1.1-.6-.1-.5.1-1 .6-1.1C14 12.9 20.6 13.3 24 15.6c.4.3.6.8.3 1.3-.3.4-.8.6-1.3.3-.2 0-.3-.2-.5-.4v.5zm.1-3.4C19.4 11.4 12 11 7.5 12.4c-.6.2-1.2-.2-1.4-.8-.2-.6.2-1.2.8-1.4C11.6 8.6 19.8 9 25 11.5c.5.3.7.9.5 1.4-.3.5-.9.7-1.4.5l-.5-.5v.4z"
                fill="#000"
              />
            </svg>
          </motion.div>

          {/* App name */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="font-display text-4xl font-black tracking-tight text-white"
          >
            Musium
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="mt-2 text-sm font-medium text-sp-sub"
          >
            Free forever · No ads · Built for South Asia
          </motion.p>

          {/* Animated waveform bars */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="mt-10 flex items-end gap-[5px]"
          >
            {bars.map((b, i) => (
              <MusicBar key={i} delay={b.d} height={b.h} />
            ))}
          </motion.div>

          {/* Loading dots */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 flex gap-2"
          >
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-sp-green"
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
