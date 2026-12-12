/**
 * LyricsView — full scrolling lyrics panel for the full-screen player.
 * Renders all lines, highlights the active one (if synced),
 * and lets the user tap any line to open the share card for that line.
 */
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Mic2, Share2, AlertCircle } from 'lucide-react';
import type { Track } from '../lib/types';
import type { Lyrics } from '../lib/lyrics';
import { fetchLyrics, getCurrentLyricsIndex } from '../lib/lyrics';
import LyricsShareCard from './LyricsShareCard';

interface Props {
  track: Track;
  progress: number;
  playing: boolean;
}

type Status = 'idle' | 'loading' | 'found' | 'not_found' | 'error';

export default function LyricsView({ track, progress, playing }: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const [lyrics, setLyrics] = useState<Lyrics | null>(null);
  const [shareLineIndex, setShareLineIndex] = useState<number | null>(null);

  // Track the last loaded track to avoid re-fetching on seek
  const lastTrackIdRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  /* ── Fetch lyrics when track changes ───────────────────── */
  useEffect(() => {
    if (lastTrackIdRef.current === track.id) return;
    lastTrackIdRef.current = track.id;

    setStatus('loading');
    setLyrics(null);

    fetchLyrics(track.artist, track.title).then((result) => {
      if (result) {
        setLyrics(result);
        setStatus('found');
      } else {
        setStatus('not_found');
      }
    }).catch(() => setStatus('error'));
  }, [track.id, track.artist, track.title]);

  /* ── Auto-scroll active line into view (synced only) ───── */
  const activeIndex = lyrics ? getCurrentLyricsIndex(lyrics, progress) : -1;

  useEffect(() => {
    if (activeIndex < 0 || !containerRef.current) return;
    const el = containerRef.current.querySelector(`[data-line="${activeIndex}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeIndex]);

  /* ── Render states ──────────────────────────────────────── */
  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-sp-sub">
        <Loader2 size={28} className="animate-spin text-sp-green" />
        <p className="text-sm">Finding lyrics…</p>
      </div>
    );
  }

  if (status === 'not_found') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <Mic2 size={36} className="text-sp-muted" />
        <p className="font-display text-base font-bold text-white">No lyrics found</p>
        <p className="max-w-xs text-sm text-sp-sub">
          Lyrics for "{track.title}" by {track.artist} aren't available yet.
        </p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <AlertCircle size={32} className="text-rose-400" />
        <p className="text-sm text-sp-sub">Couldn't load lyrics right now.</p>
      </div>
    );
  }

  if (!lyrics) return null;

  return (
    <>
      <div
        ref={containerRef}
        className="no-scrollbar relative max-h-[55vh] overflow-y-auto py-4"
      >
        {/* Source badge */}
        <div className="mb-4 flex items-center justify-center">
          <span className="rounded-full bg-sp-700 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-sp-sub">
            {lyrics.synced ? '✦ Synced Lyrics' : 'Lyrics'}
          </span>
        </div>

        <div className="space-y-1 px-2">
          {lyrics.lines.map((line, i) => {
            const isActive = i === activeIndex;
            const isPast = activeIndex >= 0 && i < activeIndex;

            return (
              <motion.div
                key={i}
                data-line={i}
                initial={false}
                animate={{
                  opacity: activeIndex >= 0 ? (isActive ? 1 : isPast ? 0.35 : 0.55) : 1,
                  scale: isActive ? 1.02 : 1,
                }}
                transition={{ duration: 0.3 }}
                className="group relative flex items-start gap-2 rounded-xl px-3 py-2 transition-colors hover:bg-white/5"
              >
                {/* Active line indicator */}
                {isActive && (
                  <motion.div
                    layoutId="active-line"
                    className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-sp-green"
                  />
                )}

                {/* Lyric text */}
                <p
                  className={`flex-1 font-display text-xl font-black leading-snug transition-colors ${
                    isActive
                      ? 'text-white drop-shadow-[0_0_12px_rgba(207,15,71,0.6)]'
                      : 'text-white/70'
                  } ${line.text === '' ? 'pointer-events-none' : ''}`}
                >
                  {line.text || <span className="text-white/20">· · ·</span>}
                </p>

                {/* Share this line button */}
                {line.text && (
                  <button
                    onClick={() => setShareLineIndex(i)}
                    className="ml-1 mt-1 shrink-0 rounded-full p-1.5 text-white/0 transition-all group-hover:text-white/40 hover:!text-white"
                    aria-label="Share this line"
                  >
                    <Share2 size={14} />
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Bottom fade-out gradient */}
        <div className="pointer-events-none sticky bottom-0 h-12 bg-gradient-to-t from-black/50 to-transparent" />
      </div>

      {/* Lyrics share card overlay */}
      <AnimatePresence>
        {shareLineIndex !== null && lyrics && (
          <LyricsShareCard
            track={track}
            lyrics={lyrics}
            highlightIndex={shareLineIndex}
            onClose={() => setShareLineIndex(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
