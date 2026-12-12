import { Play, Pause, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { Track } from '../lib/types';
import { usePlayer } from '../contexts/PlayerContext';
import ShareModal from './ShareModal';

interface Props {
  track: Track;
  queue?: Track[];
  variant?: 'shelf' | 'grid';
}

function LiveWave() {
  const heights = [30, 70, 50, 90, 40, 80, 55, 65, 35, 85];
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden>
      {heights.map((h, i) => (
        <motion.span
          key={i}
          className="w-[2.5px] rounded-full bg-sp-green"
          animate={{ scaleY: [h / 100, 1, h / 100] }}
          transition={{ duration: 0.8 + (i % 4) * 0.15, repeat: Infinity, ease: 'easeInOut', delay: i * 0.08 }}
          style={{ height: 12, transformOrigin: 'bottom' }}
        />
      ))}
    </span>
  );
}

export default function TrackCard({ track, queue, variant = 'shelf' }: Props) {
  const { current, playing, playTrack, togglePlay } = usePlayer();
  const active = current?.id === track.id;
  const [showShare, setShowShare] = useState(false);

  const handleClick = () => {
    if (active) togglePlay();
    else playTrack(track, queue);
  };

  return (
    <>
      <div className={variant === 'shelf' ? 'w-44 shrink-0' : 'w-full'}>
        <div
          onClick={handleClick}
          className="group cursor-pointer rounded-lg bg-sp-800 p-3 transition-colors duration-200 hover:bg-sp-700"
        >
          {/* Artwork */}
          <div className="relative aspect-square overflow-hidden rounded-md bg-sp-700 shadow-lg shadow-black/50">
            <img src={track.artwork} alt={track.title} loading="lazy" draggable={false} className="h-full w-full object-cover" />

            {/* Scrim */}
            <div className={`pointer-events-none absolute inset-0 bg-black/40 transition-opacity duration-200 ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />

            {/* Play/Pause button */}
            <motion.button
              onClick={(e) => { e.stopPropagation(); handleClick(); }}
              whileHover={{ scale: 1.08, backgroundColor: '#FF0B55' }}
              whileTap={{ scale: 0.92 }}
              aria-label={active && playing ? 'Pause' : 'Play'}
              className={`absolute bottom-2 right-2 grid h-11 w-11 place-items-center rounded-full bg-sp-green shadow-xl shadow-black/60 transition-all duration-200 ${
                active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
              }`}
            >
              {active && playing
                ? <Pause size={18} fill="currentColor" className="text-black" />
                : <Play size={18} fill="currentColor" className="ml-0.5 text-black" />
              }
            </motion.button>

            {/* Share button */}
            <motion.button
              onClick={(e) => { e.stopPropagation(); setShowShare(true); }}
              whileTap={{ scale: 0.9 }}
              aria-label="Share"
              className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white/80 opacity-0 backdrop-blur-sm transition-all duration-200 group-hover:opacity-100 hover:bg-black/80 hover:text-white"
            >
              <Share2 size={13} />
            </motion.button>

            {/* Live waveform */}
            <AnimatePresence>
              {active && playing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.2 }}
                  className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 backdrop-blur-sm"
                >
                  <LiveWave />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Explicit badge */}
            {track.explicit && (
              <span className="pointer-events-none absolute left-1.5 top-1.5 grid h-4 w-4 place-items-center rounded bg-black/80 text-[8px] font-black text-sp-sub">E</span>
            )}
          </div>

          {/* Text */}
          <div className="mt-3 min-w-0">
            <p className={`truncate text-sm font-bold leading-snug transition-colors ${active ? 'text-sp-green' : 'text-white'}`}>
              {track.title}
            </p>
            <p className="mt-1 truncate text-xs leading-snug text-sp-sub">{track.artist}</p>
          </div>
        </div>
      </div>

      {showShare && <ShareModal track={track} onClose={() => setShowShare(false)} />}
    </>
  );
}
