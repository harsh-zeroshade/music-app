import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, TrendingUp } from 'lucide-react';
import type { Track } from '../lib/types';
import { searchMusic } from '../lib/itunes';
import { usePlayer } from '../contexts/PlayerContext';
import TrackRow from '../components/TrackRow';

const CHARTS = [
  { label: '🇮🇳 India Top 20',    term: 'Arijit Singh bollywood 2024', country: 'IN' },
  { label: '🇵🇰 Pakistan Top 20', term: 'Coke Studio 2024',            country: 'PK' },
  { label: '🌍 Global Top 20',    term: 'global hits 2024',            country: 'US' },
];

export default function Trending() {
  const [activeChart, setActiveChart] = useState(0);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

  useEffect(() => {
    setLoading(true);
    const c = CHARTS[activeChart];
    searchMusic(c.term, { country: c.country, limit: 20 })
      .then((t) => { setTracks(t); setLoading(false); })
      .catch(() => setLoading(false));
  }, [activeChart]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-orange-500/15">
          <Flame size={22} className="text-orange-400" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-black text-white">Trending Now</h1>
          <p className="text-sm text-sp-sub">Updated daily · What South Asia is playing</p>
        </div>
      </div>

      {/* Chart tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-1">
        {CHARTS.map((c, i) => (
          <motion.button
            key={c.label}
            whileTap={{ scale: 0.96 }}
            onClick={() => setActiveChart(i)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
              activeChart === i ? 'bg-white text-sp-black' : 'bg-sp-700 text-sp-sub hover:text-white'
            }`}
          >
            {c.label}
          </motion.button>
        ))}
      </div>

      {/* Track list */}
      <div className="space-y-1">
        {loading
          ? Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg p-2">
                <div className="h-5 w-5 animate-pulse rounded bg-sp-700" />
                <div className="h-12 w-12 animate-pulse rounded bg-sp-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 animate-pulse rounded bg-sp-700" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-sp-700" />
                </div>
              </div>
            ))
          : tracks.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3"
              >
                {/* Rank number */}
                <span className={`w-7 shrink-0 text-center text-sm font-black tabular-nums ${
                  i === 0 ? 'text-yellow-400' : i === 1 ? 'text-zinc-300' : i === 2 ? 'text-orange-400' : 'text-sp-muted'
                }`}>
                  {i + 1}
                </span>
                <div className="flex-1">
                  <TrackRow track={t} queue={tracks} />
                </div>
                {i < 3 && (
                  <TrendingUp size={14} className={i === 0 ? 'text-yellow-400' : 'text-sp-green'} />
                )}
              </motion.div>
            ))
        }
      </div>
    </div>
  );
}
