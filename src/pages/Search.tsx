import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Dumbbell, Flame, Flower2, Heart, Mic2, Music4, Radio,
  Search as SearchIcon, Sparkles, X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { Track } from '../lib/types';
import { CATEGORIES, searchMusic, type CategoryKey } from '../lib/itunes';
import TrackCard from '../components/TrackCard';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import VoiceSearchButton from '../components/VoiceSearchButton';
import { useToast } from '../contexts/ToastContext';

type Cat = 'all' | CategoryKey;

const MOODS = [
  { q: 'romantic love songs', label: 'Romantic', icon: Heart,    gradient: 'from-rose-700 via-rose-600 to-pink-600' },
  { q: 'party dance hits',    label: 'Party',    icon: Flame,    gradient: 'from-red-700 via-orange-600 to-yellow-600' },
  { q: 'workout gym songs',   label: 'Workout',  icon: Dumbbell, gradient: 'from-orange-700 via-red-600 to-rose-600' },
  { q: 'lofi chill beats',    label: 'Chill',    icon: Flower2,  gradient: 'from-teal-700 via-emerald-600 to-green-600' },
  { q: 'sufi qawwali songs',  label: 'Sufi',     icon: Sparkles, gradient: 'from-cyan-700 via-blue-600 to-indigo-600' },
  { q: '90s retro hits',      label: 'Retro',    icon: Radio,    gradient: 'from-violet-700 via-purple-600 to-fuchsia-600' },
  { q: 'hip hop rap hits',    label: 'Hip-Hop',  icon: Mic2,     gradient: 'from-slate-700 via-zinc-600 to-neutral-600' },
  { q: 'pop hits',            label: 'Pop',      icon: Music4,   gradient: 'from-sky-700 via-blue-600 to-cyan-600' },
];

export default function Search() {
  const [params] = useSearchParams();
  const [term, setTerm] = useState(params.get('q') ?? '');
  const [cat, setCat] = useState<Cat>((params.get('cat') as Cat) || 'all');
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const q = params.get('q');
    const c = params.get('cat') as Cat | null;
    if (q != null) setTerm(q);
    if (c) setCat(c);
  }, [params]);

  useEffect(() => {
    const t = term.trim();
    if (!t) { setResults([]); setSearched(false); setError(null); return; }
    setLoading(true); setError(null);
    const h = window.setTimeout(async () => {
      try {
        const country = cat === 'all' ? 'US' : CATEGORIES[cat].country;
        const tracks = await searchMusic(t, { country, limit: 40 });
        setResults(tracks);
        setSearched(true);
      } catch {
        setError('Could not load songs. Check your connection and try again.');
        setSearched(true);
      } finally {
        setLoading(false);
      }
    }, 450);
    return () => window.clearTimeout(h);
  }, [term, cat]);

  const chips: { key: Cat; label: string }[] = [
    { key: 'all', label: 'All' },
    ...(Object.entries(CATEGORIES) as [CategoryKey, (typeof CATEGORIES)[CategoryKey]][]).map(
      ([k, c]) => ({ key: k as Cat, label: c.label })
    ),
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-black text-white">Search</h1>
      <p className="mt-1 text-sm text-sp-sub">
        Any song ever made — Bollywood, Hollywood, Pakistani & more.
      </p>

      {/* Search bar */}
      <div className="relative mt-5 flex items-center gap-3">
        <div className="relative flex-1">
          <SearchIcon
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sp-muted"
          />
          <input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="What do you want to listen to?"
            className="w-full rounded-full bg-white py-3.5 pl-11 pr-11 text-sm font-medium text-sp-black placeholder-sp-400 outline-none transition focus:ring-2 focus:ring-white"
          />
          {term && (
            <button
              onClick={() => setTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sp-400 hover:text-sp-black"
              aria-label="Clear"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <VoiceSearchButton
          onResult={(text) => setTerm(text)}
          onError={(msg) => toast(msg, 'error')}
          language="en-IN"
        />
      </div>

      {/* Category chips */}
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
        {chips.map((c) => (
          <motion.button
            key={c.key}
            onClick={() => setCat(c.key)}
            whileTap={{ scale: 0.95 }}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              cat === c.key
                ? 'bg-white text-sp-black'
                : 'bg-sp-700 text-sp-sub hover:bg-sp-600 hover:text-white'
            }`}
          >
            {c.label}
          </motion.button>
        ))}
      </div>

      {/* Results */}
      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="rounded-lg bg-sp-800 p-3">
                <div className="aspect-square animate-pulse rounded-md bg-sp-700" />
                <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-sp-700" />
                <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-sp-700" />
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Radio} title="Something went wrong" body={error} />
        ) : !term.trim() ? (
          <>
            <h2 className="mb-4 font-display text-xl font-bold text-white">Browse all</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {MOODS.map((m) => (
                <motion.button
                  key={m.label}
                  onClick={() => setTerm(m.q)}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`group relative flex aspect-[2/1] items-end overflow-hidden rounded-lg bg-gradient-to-br ${m.gradient} p-4 text-left shadow-xl`}
                >
                  {/* Noise texture */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\'/%3E%3C/svg%3E")' }}
                  />
                  {/* Large bg icon */}
                  <m.icon
                    size={64}
                    className="absolute -right-3 -top-3 rotate-12 text-black/20 transition-transform group-hover:scale-110"
                    strokeWidth={1.5}
                  />
                  {/* Wave bottom */}
                  <svg className="pointer-events-none absolute -bottom-4 left-0 w-full opacity-20" viewBox="0 0 200 40" preserveAspectRatio="none">
                    <path d="M0,20 Q50,0 100,20 T200,20 L200,40 L0,40 Z" fill="white" />
                  </svg>
                  <span className="relative z-10 font-display text-base font-black text-white drop-shadow">
                    {m.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </>
        ) : searched && results.length === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title={`No results for "${term.trim()}"`}
            body="Try a different spelling or search for the artist."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {results.map((t) => (
              <TrackCard key={t.id} track={t} queue={results} variant="grid" />
            ))}
          </div>
        )}

        {loading && (
          <div className="mt-8 flex justify-center">
            <Spinner />
          </div>
        )}
      </div>
    </div>
  );
}
