/**
 * LyricsShareCard — Spotify "Share lyrics" style visual card.
 * Shows the highlighted lyric line(s) over a blurred album art background,
 * with the song title, artist, and Musium branding — ready to screenshot + share.
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Share2, Copy, Check } from 'lucide-react';
import type { Track } from '../lib/types';
import type { Lyrics } from '../lib/lyrics';
import { getLyricsSnippet } from '../lib/lyrics';

interface Props {
  track: Track;
  lyrics: Lyrics;
  highlightIndex: number;
  onClose: () => void;
}

/** Pastel gradient palettes — rotated by highlightIndex for variety */
const PALETTES = [
  { bg: 'from-violet-900 via-purple-800 to-indigo-900',  accent: '#a78bfa' },
  { bg: 'from-rose-900 via-pink-800 to-fuchsia-900',     accent: '#f472b6' },
  { bg: 'from-cyan-900 via-sky-800 to-blue-900',         accent: '#38bdf8' },
  { bg: 'from-emerald-900 via-teal-800 to-green-900',    accent: '#34d399' },
  { bg: 'from-orange-900 via-amber-800 to-yellow-900',   accent: '#fbbf24' },
];

export default function LyricsShareCard({ track, lyrics, highlightIndex, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const palette = PALETTES[highlightIndex % PALETTES.length];
  const highlightLine = lyrics.lines[highlightIndex]?.text ?? '';
  // Show 1 line before and 1 line after for context (dimmed)
  const prevLine = highlightIndex > 0 ? lyrics.lines[highlightIndex - 1]?.text : '';
  const nextLine = highlightIndex < lyrics.lines.length - 1 ? lyrics.lines[highlightIndex + 1]?.text : '';

  const shareText = `"${highlightLine}"\n\n— ${track.artist}, ${track.title}\n\n🎵 Listening on Musium`;
  const shareUrl = window.location.origin;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${track.title} lyrics`, text: shareText, url: shareUrl });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
        return;
      } catch { /* user cancelled */ }
    }
    // Fallback: copy to clipboard
    await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  /* ── WhatsApp / Twitter quick share ──────────────────── */
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText + '\n' + shareUrl)}`;
  const twUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 px-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.88, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.88, y: 24 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm"
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute -right-2 -top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-sp-800 text-sp-sub shadow-lg transition hover:text-white"
        >
          <X size={16} />
        </button>

        {/* ── The card itself ─────────────────────────── */}
        <div
          id="lyrics-share-card"
          className={`relative overflow-hidden rounded-3xl shadow-2xl shadow-black/70 bg-gradient-to-br ${palette.bg}`}
          style={{ aspectRatio: '4/5' }}
        >
          {/* Blurred album art bg */}
          <img
            src={track.artwork}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-20"
            style={{ filter: 'blur(32px) saturate(1.6)' }}
          />

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/20 to-black/70" />

          {/* Decorative quote marks */}
          <div
            className="pointer-events-none absolute -left-4 top-10 font-serif text-[180px] font-black leading-none opacity-5 select-none"
            style={{ color: palette.accent }}
          >
            "
          </div>

          {/* Content */}
          <div className="relative flex h-full flex-col px-7 py-8">
            {/* Top: Album art + track info */}
            <div className="flex items-center gap-3">
              <img
                src={track.artwork}
                alt=""
                className="h-12 w-12 rounded-xl object-cover shadow-lg ring-1 ring-white/10"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-black text-white">{track.title}</p>
                <p className="truncate text-xs text-white/60">{track.artist}</p>
              </div>
            </div>

            {/* Centre: Lyrics */}
            <div className="flex flex-1 flex-col justify-center gap-2 py-6">
              {/* Previous line (dim) */}
              {prevLine && (
                <p className="font-display text-lg font-black leading-snug text-white/30">
                  {prevLine}
                </p>
              )}

              {/* Highlighted line */}
              <div className="relative">
                {/* Accent bar */}
                <div
                  className="absolute -left-4 top-1 h-full w-1 rounded-full"
                  style={{ backgroundColor: palette.accent }}
                />
                <p
                  className="font-display text-2xl font-black leading-snug text-white drop-shadow-lg"
                  style={{ textShadow: `0 0 24px ${palette.accent}60` }}
                >
                  {highlightLine}
                </p>
              </div>

              {/* Next line (dim) */}
              {nextLine && (
                <p className="font-display text-lg font-black leading-snug text-white/30">
                  {nextLine}
                </p>
              )}
            </div>

            {/* Bottom: Musium branding */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="16" fill="#CF0F47" />
                  <path d="M22.5 20.5c-3.5-2.1-8.5-2.3-11.5-1.3-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.4-1.1 9-.8 12.9 1.5.4.2.5.7.3 1.1-.2.4-.9.3-1.3.1zm1-3.2C20 15 14 14.7 10.3 15.9c-.5.1-1-.1-1.1-.6-.1-.5.1-1 .6-1.1C14 12.9 20.6 13.3 24 15.6c.4.3.6.8.3 1.3-.3.4-.8.6-1.3.3-.2 0-.3-.2-.5-.4v.5zm.1-3.4C19.4 11.4 12 11 7.5 12.4c-.6.2-1.2-.2-1.4-.8-.2-.6.2-1.2.8-1.4C11.6 8.6 19.8 9 25 11.5c.5.3.7.9.5 1.4-.3.5-.9.7-1.4.5l-.5-.5v.4z" fill="#000" />
                </svg>
                <span className="text-xs font-black text-white/70">Musium</span>
              </div>
              <p className="text-[10px] text-white/40">Free forever · No ads</p>
            </div>
          </div>
        </div>

        {/* ── Action buttons ──────────────────────────── */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {/* Share / native */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleShare}
            className="flex items-center justify-center gap-2 rounded-2xl bg-sp-green py-3.5 text-sm font-black text-black shadow-lg shadow-sp-green/30"
          >
            {shared ? <Check size={16} /> : <Share2 size={16} />}
            {shared ? 'Shared!' : 'Share'}
          </motion.button>

          {/* Copy text */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 rounded-2xl bg-sp-700 py-3.5 text-sm font-black text-white transition hover:bg-sp-600"
          >
            {copied ? <Check size={16} className="text-sp-green" /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy text'}
          </motion.button>
        </div>

        {/* Quick share: WhatsApp + Twitter */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366]/15 py-2.5 text-xs font-black text-[#25D366] ring-1 ring-[#25D366]/30 transition hover:bg-[#25D366]/25"
          >
            {/* WhatsApp icon */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            WhatsApp
          </a>
          <a
            href={twUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl bg-black py-2.5 text-xs font-black text-white ring-1 ring-white/10 transition hover:bg-sp-800"
          >
            {/* X (Twitter) icon */}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
            </svg>
            Post on X
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}
