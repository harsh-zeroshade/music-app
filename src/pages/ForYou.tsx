import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Heart, Pause, Play, Share2, X, ChevronUp } from 'lucide-react';
import type { Track } from '../lib/types';
import { searchMusic } from '../lib/itunes';
import { usePlayer } from '../contexts/PlayerContext';
import { useLibrary } from '../contexts/LibraryContext';
import { useToast } from '../contexts/ToastContext';
import ShareModal from '../components/ShareModal';

const FEED_QUERIES = [
  { term: 'Arijit Singh', country: 'IN' },
  { term: 'The Weeknd', country: 'US' },
  { term: 'Diljit Dosanjh', country: 'IN' },
  { term: 'Coke Studio', country: 'PK' },
  { term: 'Bad Bunny', country: 'US' },
  { term: 'Atif Aslam', country: 'PK' },
];

function WaveViz({ playing }: { playing: boolean }) {
  const bars = Array.from({ length: 20 });
  return (
    <div className="flex items-end gap-[2px] h-6">
      {bars.map((_, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full bg-white/70"
          animate={playing
            ? { scaleY: [0.2, 0.8 + Math.random() * 0.2, 0.3, 1, 0.2] }
            : { scaleY: 0.2 }
          }
          transition={playing
            ? { duration: 0.8 + (i % 5) * 0.1, repeat: Infinity, ease: 'easeInOut', delay: i * 0.05 }
            : { duration: 0.3 }
          }
          style={{ height: '100%', transformOrigin: 'bottom' }}
        />
      ))}
    </div>
  );
}

function TrackSlide({ track, isActive, onSwipeUp, onSwipeDown }: {
  track: Track;
  isActive: boolean;
  onSwipeUp: () => void;
  onSwipeDown: () => void;
}) {
  const { current, playing, playTrack, togglePlay } = usePlayer();
  const { likedIds, toggleLike } = useLibrary();
  const { toast } = useToast();
  const [shareTrack, setShareTrack] = useState<Track | null>(null);
  const isPlaying = current?.id === track.id && playing;
  const liked = likedIds.has(track.id);

  const y = useMotionValue(0);
  const opacity = useTransform(y, [-120, 0, 120], [0, 1, 0]);
  const scale = useTransform(y, [-120, 0, 120], [0.9, 1, 0.9]);

  useEffect(() => {
    if (isActive && current?.id !== track.id) {
      playTrack(track, [track]);
    }
  }, [isActive]);

  const onHeart = async () => {
    const ok = await toggleLike(track);
    if (!ok) toast('Sign in to like songs', 'info');
  };

  return (
    <motion.div
      className="absolute inset-0"
      style={{ y, opacity, scale }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.3}
      onDragEnd={(_, info) => {
        if (info.offset.y < -60) onSwipeUp();
        else if (info.offset.y > 60) onSwipeDown();
      }}
    >
      {/* Full-bleed blurred artwork background */}
      <div className="absolute inset-0">
        <img
          src={track.artwork}
          alt=""
          className="h-full w-full object-cover"
          style={{ filter: 'blur(0px) brightness(0.55)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
      </div>

      {/* Foreground album art */}
      <div className="absolute left-1/2 top-[18%] -translate-x-1/2">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 22 }}
          className="relative h-56 w-56 overflow-hidden rounded-2xl shadow-2xl shadow-black/70 ring-4 ring-white/10 sm:h-64 sm:w-64"
        >
          <img src={track.artwork} alt={track.title} className="h-full w-full object-cover" />
          {isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <WaveViz playing={isPlaying} />
            </div>
          )}
        </motion.div>
      </div>

      {/* Song info */}
      <div className="absolute bottom-32 left-4 right-20">
        <motion.p
          initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="font-display text-2xl font-black text-white drop-shadow-lg"
        >
          {track.title}
        </motion.p>
        <motion.p
          initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.18 }}
          className="mt-1 text-base font-semibold text-white/80"
        >
          {track.artist}
        </motion.p>
        {track.album && (
          <motion.p
            initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.24 }}
            className="mt-0.5 text-sm text-white/50"
          >
            {track.album}
          </motion.p>
        )}
      </div>

      {/* Action buttons — right side */}
      <div className="absolute bottom-32 right-3 flex flex-col items-center gap-5">
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={onHeart}
          className="flex flex-col items-center gap-1"
        >
          <div className={`grid h-12 w-12 place-items-center rounded-full backdrop-blur-sm ${liked ? 'bg-pink-500/80' : 'bg-white/10'}`}>
            <Heart size={22} fill={liked ? 'currentColor' : 'none'} className={liked ? 'text-white' : 'text-white'} />
          </div>
          <span className="text-[10px] font-bold text-white/70">Like</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => setShareTrack(track)}
          className="flex flex-col items-center gap-1"
        >
          <div className="grid h-12 w-12 place-items-center rounded-full bg-white/10 backdrop-blur-sm">
            <Share2 size={22} className="text-white" />
          </div>
          <span className="text-[10px] font-bold text-white/70">Share</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => current?.id === track.id ? togglePlay() : playTrack(track, [track])}
          className="flex flex-col items-center gap-1"
        >
          <div className="grid h-12 w-12 place-items-center rounded-full bg-sp-green shadow-lg shadow-sp-green/40">
            {isPlaying
              ? <Pause size={22} fill="currentColor" className="text-black" />
              : <Play  size={22} fill="currentColor" className="ml-0.5 text-black" />
            }
          </div>
          <span className="text-[10px] font-bold text-white/70">Play</span>
        </motion.button>
      </div>

      {/* Swipe hint */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        <ChevronUp size={20} className="text-white/40" />
        <span className="text-[11px] text-white/40">Swipe for next</span>
      </motion.div>

      {shareTrack && <ShareModal track={shareTrack} onClose={() => setShareTrack(null)} />}
    </motion.div>
  );
}

export default function ForYou() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const results = await Promise.allSettled(
        FEED_QUERIES.map((q) => searchMusic(q.term, { country: q.country, limit: 8 }))
      );
      const all: Track[] = [];
      results.forEach((r) => { if (r.status === 'fulfilled') all.push(...r.value); });
      // Shuffle
      setTracks(all.sort(() => Math.random() - 0.5));
      setLoading(false);
    })();
  }, []);

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, tracks.length - 1)), [tracks.length]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  if (loading) {
    return (
      <div className="flex h-[70vh] flex-col items-center justify-center gap-4">
        <div className="flex items-end gap-[4px]">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="w-2 rounded-full bg-sp-green"
              animate={{ scaleY: [0.2, 1, 0.2] }}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.08 }}
              style={{ height: 32, transformOrigin: 'bottom' }}
            />
          ))}
        </div>
        <p className="text-sm font-bold text-sp-sub">Building your feed…</p>
      </div>
    );
  }

  if (!tracks.length) return null;

  const track = tracks[index];

  return (
    <div className="fixed inset-0 z-20 overflow-hidden bg-black md:relative md:h-[calc(100vh-180px)] md:rounded-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={track.id}
          className="absolute inset-0"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        >
          <TrackSlide
            track={track}
            isActive
            onSwipeUp={next}
            onSwipeDown={prev}
          />
        </motion.div>
      </AnimatePresence>

      {/* Track counter */}
      <div className="absolute right-3 top-3 rounded-full bg-black/40 px-3 py-1 text-xs font-bold text-white/60 backdrop-blur-sm">
        {index + 1} / {tracks.length}
      </div>
    </div>
  );
}
