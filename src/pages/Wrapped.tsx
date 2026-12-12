/**
 * Wrapped — Spotify Wrapped-style yearly listening report.
 * Pulls data from LibraryContext (liked/downloaded) and StreakContext.
 * Renders shareable "story" slides.
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Share2, Check, Music2, Flame, Zap, Crown, Headphones, Star, Moon, Sunrise, Trophy } from 'lucide-react';
import type { LucideProps } from 'lucide-react';
import { useLibrary } from '../contexts/LibraryContext';
import { useStreak } from '../contexts/StreakContext';
import { useAuth } from '../contexts/AuthContext';

const BADGE_ICONS: Record<string, React.FC<LucideProps>> = {
  Music2, Flame, Zap, Crown, Headphones, Star, Moon, Sunrise,
};

interface Slide {
  id: string;
  bg: string;
  content: React.ReactNode;
}

export default function Wrapped() {
  const { likes, downloads } = useLibrary();
  const { streak, totalSongs, totalDays, badges } = useStreak();
  const { user } = useAuth();
  const [current, setCurrent] = useState(0);
  const [copied, setCopied] = useState(false);

  const name = (user?.user_metadata?.full_name as string | undefined)?.split(' ')[0] || 'You';
  const unlockedBadges = badges.filter((b) => b.unlocked);
  const year = new Date().getFullYear();

  // Build top artists from liked songs
  const artistCounts = likes.reduce<Record<string, number>>((acc, track) => {
    acc[track.artist] = (acc[track.artist] || 0) + 1;
    return acc;
  }, {});
  const topArtists = Object.entries(artistCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([artist]) => artist);

  const topLiked = likes.slice(0, 3);

  const slides: Slide[] = [
    {
      id: 'intro',
      bg: 'from-sp-green/60 via-sp-900 to-sp-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8">
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="grid h-20 w-20 place-items-center rounded-3xl bg-sp-green/20"
          >
            <Music2 size={40} className="text-sp-green" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <p className="text-sm font-black uppercase tracking-widest text-sp-green mb-2">Your {year} in Music</p>
            <h1 className="font-display text-5xl font-black text-white leading-tight">
              {name}'s<br />Wrapped
            </h1>
            <p className="mt-4 text-sp-sub text-sm">Swipe to see your year</p>
          </motion.div>
        </div>
      ),
    },
    {
      id: 'songs',
      bg: 'from-purple-900 via-sp-900 to-sp-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8">
          <motion.p
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
            className="text-sm font-black uppercase tracking-widest text-purple-400"
          >
            Songs Played
          </motion.p>
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <span className="font-display text-8xl font-black text-white">{totalSongs}</span>
            <p className="mt-2 text-purple-300 font-bold">songs this year</p>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            className="text-sp-sub text-sm max-w-xs"
          >
            {totalSongs > 500
              ? "You're basically a walking Spotify playlist 🎧"
              : totalSongs > 100
              ? "Music runs through your veins ✨"
              : "Every song is a new adventure 🌟"}
          </motion.p>
        </div>
      ),
    },
    {
      id: 'streak',
      bg: 'from-orange-900 via-sp-900 to-sp-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8">
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.1 }}
            className="grid h-20 w-20 place-items-center rounded-3xl bg-orange-500/20"
          >
            <Flame size={40} className="text-orange-400" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <p className="text-sm font-black uppercase tracking-widest text-orange-400 mb-2">Your Best Streak</p>
            <span className="font-display text-8xl font-black text-white">{streak}</span>
            <p className="text-orange-300 font-bold">days in a row</p>
            <p className="mt-3 text-sp-sub text-sm">
              {streak >= 30 ? 'Legend status unlocked!' : streak >= 7 ? 'Week warrior!' : 'Keep the fire going!'}
            </p>
          </motion.div>
        </div>
      ),
    },
    {
      id: 'artists',
      bg: 'from-pink-900 via-sp-900 to-sp-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8">
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-sm font-black uppercase tracking-widest text-pink-400"
          >
            Your Top Artists
          </motion.p>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            {topArtists.length > 0 ? topArtists.map((artist, i) => (
              <motion.div
                key={artist}
                initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.15 }}
                className="flex items-center gap-4 rounded-2xl bg-white/10 px-5 py-3 backdrop-blur"
              >
                <span className="font-display text-3xl font-black text-pink-400">#{i + 1}</span>
                <p className="font-display font-black text-white text-left text-lg">{artist}</p>
              </motion.div>
            )) : (
              <p className="text-sp-sub text-sm">Start liking songs to see your top artists!</p>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'liked',
      bg: 'from-rose-900 via-sp-900 to-sp-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-8">
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-sm font-black uppercase tracking-widest text-rose-400"
          >
            Songs You Loved
          </motion.p>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            {topLiked.length > 0 ? topLiked.map((track, i) => (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.12 }}
                className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-left backdrop-blur"
              >
                <img src={track.artwork} alt="" className="h-11 w-11 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="truncate font-black text-white text-sm">{track.title}</p>
                  <p className="truncate text-xs text-rose-300">{track.artist}</p>
                </div>
              </motion.div>
            )) : (
              <p className="text-sp-sub text-sm">Heart songs to see them here!</p>
            )}
          </div>
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            className="text-sp-sub text-xs"
          >
            {likes.length} songs liked total
          </motion.p>
        </div>
      ),
    },
    {
      id: 'badges',
      bg: 'from-cyan-900 via-sp-900 to-sp-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-8">
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-sm font-black uppercase tracking-widest text-cyan-400"
          >
            Badges Earned
          </motion.p>
          <div className="grid grid-cols-3 gap-3">
            {unlockedBadges.slice(0, 6).map((b, i) => {
              const Icon = BADGE_ICONS[b.iconId] ?? Music2;
              return (
                <motion.div
                  key={b.id}
                  initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.1 + i * 0.08 }}
                  className="flex flex-col items-center gap-1.5 rounded-2xl bg-white/10 py-3 px-2 backdrop-blur"
                >
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-sp-green/20">
                    <Icon size={18} className="text-sp-green" />
                  </div>
                  <p className="text-[10px] font-black text-white text-center leading-tight">{b.label}</p>
                </motion.div>
              );
            })}
          </div>
          {unlockedBadges.length === 0 && (
            <p className="text-sp-sub text-sm">Keep listening to unlock badges!</p>
          )}
        </div>
      ),
    },
    {
      id: 'finale',
      bg: 'from-sp-green/50 via-sp-900 to-sp-black',
      content: (
        <div className="flex flex-col items-center justify-center h-full gap-6 text-center px-8">
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="grid h-20 w-20 place-items-center rounded-3xl bg-sp-green/20"
          >
            <Trophy size={40} className="text-sp-green" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <h2 className="font-display text-4xl font-black text-white">That's a wrap!</h2>
            <p className="mt-3 text-sp-sub text-sm max-w-xs">
              {totalSongs} songs · {streak} day streak · {unlockedBadges.length} badges
            </p>
            <p className="mt-2 text-sp-green text-sm font-bold">Free forever · No ads · Musium</p>
          </motion.div>
        </div>
      ),
    },
  ];

  const prev = () => setCurrent((c) => Math.max(0, c - 1));
  const next = () => setCurrent((c) => Math.min(slides.length - 1, c + 1));

  const handleShare = async () => {
    const text = `🎵 My ${year} Musium Wrapped!\n${totalSongs} songs played · ${streak} day streak · ${unlockedBadges.length} badges\n\nFree forever at musium.app`;
    if (navigator.share) {
      try { await navigator.share({ text, url: window.location.origin }); return; } catch {}
    }
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-sp-black">
      {/* Story-style progress bars */}
      <div className="absolute top-0 left-0 right-0 z-10 flex gap-1 px-4 pt-safe pt-3">
        {slides.map((s, i) => (
          <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
            <motion.div
              className="h-full bg-white"
              initial={{ width: i < current ? '100%' : '0%' }}
              animate={{ width: i < current ? '100%' : i === current ? '100%' : '0%' }}
              transition={i === current ? { duration: 5, ease: 'linear' } : { duration: 0 }}
              onAnimationComplete={() => { if (i === current && current < slides.length - 1) next(); }}
            />
          </div>
        ))}
      </div>

      {/* Slide */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slides[current].id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.3 }}
          className={`flex-1 bg-gradient-to-b ${slides[current].bg}`}
        >
          {slides[current].content}
        </motion.div>
      </AnimatePresence>

      {/* Nav hit zones */}
      <div className="absolute inset-0 flex" style={{ top: 48 }}>
        <div className="flex-1" onClick={prev} />
        <div className="flex-1" onClick={next} />
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-4 px-6">
        <button onClick={prev} disabled={current === 0}
          className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white disabled:opacity-30">
          <ChevronLeft size={20} />
        </button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleShare}
          className="flex items-center gap-2 rounded-full bg-sp-green px-6 py-3 text-sm font-black text-black shadow-lg shadow-sp-green/30"
        >
          {copied ? <Check size={16} /> : <Share2 size={16} />}
          {copied ? 'Copied!' : 'Share Wrapped'}
        </motion.button>
        <button onClick={next} disabled={current === slides.length - 1}
          className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white disabled:opacity-30">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
