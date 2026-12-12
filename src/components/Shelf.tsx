import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Track } from '../lib/types';
import TrackCard from './TrackCard';

interface Props {
  title: string;
  subtitle?: string;
  tracks: Track[];
  loading: boolean;
  seeAllTo?: string;
}

export default function Shelf({ title, subtitle, tracks, loading, seeAllTo }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="mt-10"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="truncate font-display text-xl font-bold text-white">{title}</h2>
          {subtitle && <p className="mt-0.5 truncate text-sm text-sp-sub">{subtitle}</p>}
        </div>
        {seeAllTo && !loading && tracks.length > 0 && (
          <Link
            to={seeAllTo}
            className="shrink-0 text-xs font-bold uppercase tracking-widest text-sp-sub transition-colors hover:text-white"
          >
            Show all
          </Link>
        )}
      </div>

      {loading ? (
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-44 shrink-0 rounded-lg bg-sp-800 p-3">
              <div className="aspect-square animate-pulse rounded-md bg-sp-700" />
              <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-sp-700" />
              <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-sp-700" />
            </div>
          ))}
        </div>
      ) : tracks.length === 0 ? (
        <p className="rounded-lg bg-sp-800 p-4 text-sm text-sp-sub">
          Couldn't load these songs right now. Try again in a moment.
        </p>
      ) : (
        <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2">
          {tracks.map((t) => (
            <TrackCard key={t.id} track={t} queue={tracks} />
          ))}
        </div>
      )}
    </motion.section>
  );
}
