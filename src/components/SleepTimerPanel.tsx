/**
 * SleepTimerPanel — set a sleep timer to auto-pause playback
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, X } from 'lucide-react';
import { sleepTimer } from '../lib/sleepTimer';

interface Props {
  onPause: () => void;
}

const OPTIONS = [5, 10, 15, 30, 45, 60];

export default function SleepTimerPanel({ onPause }: Props) {
  const [active, setActive] = useState(sleepTimer.active);
  const [remaining, setRemaining] = useState('');
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => {
      setRemaining(sleepTimer.remainingLabel);
      if (!sleepTimer.active) {
        setActive(false);
        setSelected(null);
        window.clearInterval(t);
      }
    }, 500);
    return () => window.clearInterval(t);
  }, [active]);

  const start = (mins: number) => {
    setSelected(mins);
    sleepTimer.start(mins, () => {
      onPause();
      setActive(false);
      setSelected(null);
    });
    setActive(true);
    setRemaining(sleepTimer.remainingLabel);
  };

  const cancel = () => {
    sleepTimer.clear();
    setActive(false);
    setSelected(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      className="rounded-2xl bg-sp-800/95 p-5 backdrop-blur-xl ring-1 ring-white/5"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Moon size={15} className="text-sp-green" />
          <h3 className="font-display text-sm font-black uppercase tracking-widest text-white">Sleep Timer</h3>
        </div>
        {active && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-black tabular-nums text-sp-green">{remaining}</span>
            <button onClick={cancel} className="rounded-full bg-sp-700 p-1 text-sp-sub transition hover:text-white">
              <X size={12} />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map((mins) => (
          <button
            key={mins}
            onClick={() => start(mins)}
            className={`rounded-xl py-2.5 text-sm font-black transition ${
              selected === mins && active
                ? 'bg-sp-green text-black'
                : 'bg-sp-700 text-sp-sub hover:bg-sp-600 hover:text-white'
            }`}
          >
            {mins}m
          </button>
        ))}
      </div>

      {active && (
        <p className="mt-3 text-center text-xs text-sp-muted">
          Playback will pause in {remaining}
        </p>
      )}
    </motion.div>
  );
}
