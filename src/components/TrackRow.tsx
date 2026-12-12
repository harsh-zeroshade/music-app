import { Play, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Track } from '../lib/types';
import { usePlayer } from '../contexts/PlayerContext';
import { fmtTime } from '../lib/format';
import EqBars from './EqBars';

interface Props {
  track: Track;
  queue?: Track[];
  subtitle?: string;
  onRemove?: () => void;
  trailing?: ReactNode;
}

export default function TrackRow({ track, queue, subtitle, onRemove, trailing }: Props) {
  const { current, playTrack } = usePlayer();
  const active = current?.id === track.id;

  return (
    <div
      className={`group flex items-center gap-3 rounded-lg p-2 transition ${
        active ? 'bg-sp-700/60' : 'hover:bg-sp-700/40'
      }`}
    >
      <button
        onClick={() => playTrack(track, queue)}
        className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-sp-700"
        aria-label={`Play ${track.title}`}
      >
        <img src={track.artwork} alt="" loading="lazy" className="h-full w-full object-cover" />
        {active ? (
          <div className="absolute inset-0 grid place-items-center bg-black/50">
            <EqBars />
          </div>
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-black/50 opacity-0 transition group-hover:opacity-100">
            <Play size={16} fill="white" className="text-white" />
          </div>
        )}
      </button>

      <button onClick={() => playTrack(track, queue)} className="min-w-0 flex-1 text-left">
        <p className={`truncate text-sm font-bold ${active ? 'text-sp-green' : 'text-white'}`}>
          {track.title}
        </p>
        <p className="truncate text-xs text-sp-sub">{subtitle ?? track.artist}</p>
      </button>

      <span className="hidden text-xs tabular-nums text-sp-muted sm:block">
        {fmtTime((track.durationMs || 0) / 1000)}
      </span>

      {trailing}

      {onRemove && (
        <button
          onClick={onRemove}
          className="rounded-full p-2 text-sp-muted transition hover:bg-sp-600 hover:text-white"
          aria-label="Remove"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
