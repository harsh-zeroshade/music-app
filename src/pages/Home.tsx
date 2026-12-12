import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Zap, Gift, Music2, Flame, Waves, Dumbbell, PartyPopper, Clapperboard, Mic2 } from 'lucide-react';
import type { Track } from '../lib/types';
import { CATEGORIES, searchMusic } from '../lib/itunes';
import { greeting } from '../lib/format';
import { usePlayer } from '../contexts/PlayerContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useStreak } from '../contexts/StreakContext';
import Shelf from '../components/Shelf';
import DownloadAppButton from '../components/DownloadAppButton';

const SHELVES = [
  { key: 'bollywood', title: 'Trending in Bollywood', subtitle: 'The biggest Hindi hits right now', term: 'Arijit Singh', fallback: 'bollywood hits', country: 'IN' },
  { key: 'hollywood', title: 'Hollywood Hot List', subtitle: 'Chart-toppers from around the world', term: 'The Weeknd', fallback: 'pop hits', country: 'US' },
  { key: 'pakistani', title: 'Pakistani Favourites', subtitle: 'From Coke Studio to the charts', term: 'Coke Studio', fallback: 'Atif Aslam', country: 'PK' },
  { key: 'punjabi', title: 'Punjabi Beats', subtitle: 'High-energy desi anthems', term: 'Diljit Dosanjh', fallback: 'punjabi hits', country: 'IN' },
  { key: 'global', title: 'Global Icons', subtitle: 'Songs the whole world loops', term: 'Ed Sheeran', fallback: 'global top hits', country: 'US' },
];

const QUICK_PICKS = [
  { label: 'Top Hits',    query: 'top hits',     gradient: 'from-purple-700 via-purple-600 to-purple-500',  Icon: Flame        },
  { label: 'Chill Vibes', query: 'lofi chill',   gradient: 'from-blue-700 via-blue-600 to-cyan-600',        Icon: Waves        },
  { label: 'Workout',     query: 'workout gym',  gradient: 'from-orange-700 via-orange-600 to-red-600',     Icon: Dumbbell     },
  { label: 'Party Mix',   query: 'party dance',  gradient: 'from-pink-700 via-pink-600 to-fuchsia-600',     Icon: PartyPopper  },
  { label: 'Bollywood',   query: 'bollywood',    gradient: 'from-yellow-700 via-amber-600 to-orange-600',   Icon: Clapperboard },
  { label: 'Hip-Hop',     query: 'hip hop',      gradient: 'from-green-700 via-emerald-600 to-teal-600',    Icon: Mic2         },
];

export default function Home() {
  const [shelves, setShelves] = useState<Record<string, Track[]>>({});
  const [loading, setLoading] = useState(true);
  const [recentTracks, setRecentTracks] = useState<Track[]>([]);
  const { playTrack } = usePlayer();
  const { user } = useAuth();
  const { toast } = useToast();
  const { streak, badges } = useStreak();

  const unlockedBadges = badges.filter((b) => b.unlocked);

  useEffect(() => {
    let alive = true;
    (async () => {
      const results = await Promise.allSettled(
        SHELVES.map((s) => searchMusic(s.term, { country: s.country, limit: 18, fallback: s.fallback }))
      );
      if (!alive) return;
      const next: Record<string, Track[]> = {};
      results.forEach((r, i) => { next[SHELVES[i].key] = r.status === 'fulfilled' ? r.value : []; });
      setShelves(next);
      const all = Object.values(next).flat();
      setRecentTracks([...all].sort(() => Math.random() - 0.5).slice(0, 6));
      setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const firstName = user?.user_metadata?.full_name ? String(user.user_metadata.full_name).split(' ')[0] : null;

  return (
    <div>
      {/* ── Greeting ───────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="font-display text-3xl font-black text-white">
          {greeting()}{firstName ? `, ${firstName}` : ''}
        </h1>
      </motion.div>

      {/* ── Free / No-ads banner ───────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.07 }}
        className="mt-4 flex items-center justify-between gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-sp-green/20 via-emerald-500/10 to-sp-green/5 px-5 py-4 ring-1 ring-sp-green/20"
      >
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-sp-green/15 shrink-0">
            <Music2 size={18} className="text-sp-green" />
          </div>
          <div>
            <p className="font-display text-sm font-black text-white">Free forever · No ads · Ever</p>
            <p className="text-xs text-sp-sub">Built for South Asia. Stream unlimited music at no cost.</p>
          </div>
        </div>
        <Gift size={20} className="shrink-0 text-sp-green" />
      </motion.div>

      {/* ── Download App banner ────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.09 }}
        className="mt-3"
      >
        <DownloadAppButton variant="banner" />
      </motion.div>

      {/* ── Streak & badges mini-section ──────────────── */}
      {(streak > 0 || unlockedBadges.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.12 }}
          className="mt-3 flex items-center gap-3 overflow-hidden rounded-2xl bg-sp-800/70 px-5 py-3.5 ring-1 ring-sp-700"
        >
          {/* Streak */}
          {streak > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <Zap size={16} className="text-sp-green" />
              <span className="text-sm font-black text-white">{streak}d streak</span>
            </div>
          )}

          {/* Divider */}
          {streak > 0 && unlockedBadges.length > 0 && (
            <div className="h-5 w-px bg-sp-600 shrink-0" />
          )}

          {/* Badge chips — icon only, no emoji */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {unlockedBadges.slice(0, 5).map((b) => (
              <span
                key={b.id}
                title={b.desc}
                className="shrink-0 rounded-full bg-sp-700 px-2.5 py-1 text-xs font-bold text-white"
              >
                {b.label}
              </span>
            ))}
            {unlockedBadges.length > 5 && (
              <Link to="/profile" className="shrink-0 text-xs text-sp-sub hover:text-white transition">
                +{unlockedBadges.length - 5} more
              </Link>
            )}
          </div>

          <Link to="/profile" className="ml-auto shrink-0 text-xs font-bold text-sp-green hover:text-sp-green-h transition">
            View all →
          </Link>
        </motion.div>
      )}

      {/* ── Jump back in ───────────────────────────────── */}
      {!loading && recentTracks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }} className="mt-6"
        >
          <h2 className="mb-4 font-display text-xl font-bold text-white">Jump back in</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {recentTracks.map((track, idx) => (
              <motion.button
                key={track.id}
                onClick={() => playTrack(track, recentTracks)}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.05 * idx }}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="group flex items-center gap-3 overflow-hidden rounded-md bg-sp-700/50 transition-all duration-200 hover:bg-sp-600"
              >
                <img src={track.artwork} alt={track.title} className="h-20 w-20 shrink-0 object-cover" draggable={false} />
                <p className="min-w-0 flex-1 truncate text-left text-sm font-bold text-white">{track.title}</p>
                <motion.span
                  initial={{ opacity: 0 }} whileHover={{ opacity: 1 }}
                  className="mr-3 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sp-green shadow-lg opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <Play size={16} fill="currentColor" className="ml-0.5 text-black" />
                </motion.span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* ── Quick picks (mood tiles) ───────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }} className="mt-10"
      >
        <h2 className="mb-4 font-display text-xl font-bold text-white">Your top mixes</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {QUICK_PICKS.map((p, idx) => (
            <Link key={p.label} to={`/search?q=${encodeURIComponent(p.query)}`}>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.05 * idx }}
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className={`group relative aspect-square overflow-hidden rounded-lg bg-gradient-to-br ${p.gradient} p-4 shadow-xl`}
              >
                {/* Noise texture overlay */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
                  style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")' }}
                />

                {/* Large Lucide icon bg decoration */}
                <p.Icon
                  size={72}
                  className="pointer-events-none absolute -bottom-3 -right-3 opacity-20 transition-transform group-hover:scale-110 text-white"
                  strokeWidth={1.5}
                />

                {/* Wave decoration */}
                <svg
                  className="pointer-events-none absolute -bottom-4 left-0 w-full opacity-30"
                  viewBox="0 0 200 40"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,20 Q25,10 50,20 T100,20 T150,20 T200,20 L200,40 L0,40 Z"
                    fill="currentColor"
                    className="text-white"
                  />
                </svg>

                {/* Label */}
                <p className="relative z-10 font-display text-base font-black leading-tight text-white drop-shadow-lg sm:text-lg">
                  {p.label}
                </p>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* ── Genre tiles ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }} className="mt-10"
      >
        <h2 className="mb-4 font-display text-xl font-bold text-white">Browse all</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {(Object.entries(CATEGORIES) as [string, (typeof CATEGORIES)[keyof typeof CATEGORIES]][]).map(
            ([key, c], idx) => (
              <Link key={key} to={`/search?cat=${key}`}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.03 * idx }}
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  className={`group relative aspect-square overflow-hidden rounded-lg ${c.tone} p-4 shadow-xl`}
                >
                  {/* Noise texture */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")' }}
                  />

                  {/* Geometric pattern */}
                  <svg
                    className="pointer-events-none absolute right-0 top-0 h-full w-full opacity-10"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="xMidYMid slice"
                  >
                    <circle cx="80" cy="20" r="40" fill="currentColor" className="text-white" />
                    <circle cx="20" cy="80" r="30" fill="currentColor" className="text-white" />
                  </svg>

                  {/* Country code badge */}
                  <span className="absolute right-3 top-3 rounded bg-black/30 px-2 py-1 text-[10px] font-black tracking-wider text-white/80 backdrop-blur-sm">
                    {c.code}
                  </span>

                  {/* Label */}
                  <p className="relative z-10 font-display text-base font-black leading-tight text-white drop-shadow-lg sm:text-lg">
                    {c.label}
                  </p>

                  {/* Bottom fade */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                </motion.div>
              </Link>
            )
          )}
        </div>
      </motion.div>

      {/* ── Shelves ─────────────────────────────────────── */}
      {SHELVES.map((s) => (
        <Shelf
          key={s.key}
          title={s.title}
          subtitle={s.subtitle}
          tracks={shelves[s.key] ?? []}
          loading={loading}
          seeAllTo={`/search?q=${encodeURIComponent(s.term)}&cat=${
            s.country === 'IN' ? 'bollywood' : s.country === 'PK' ? 'pakistani' : 'hollywood'
          }`}
        />
      ))}
    </div>
  );
}
