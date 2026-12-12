/**
 * NowPlayingCard — a shareable Instagram-Stories-style card.
 * Renders an off-screen div, uses html2canvas to snapshot it,
 * then offers the image for download/share.
 */
import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Share2 } from 'lucide-react';
import type { Track } from '../lib/types';

interface Props {
  track: Track;
  onClose: () => void;
}

export default function NowPlayingCard({ track, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  const shareText = `🎵 "${track.title}" by ${track.artist} — listening on Musium`;
  const shareUrl = `${window.location.origin}${window.location.pathname}`;

  const handleShare = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: track.title, text: shareText, url: shareUrl }); return; }
      catch {}
    }
    await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-md px-4"
      >
        <motion.div
          initial={{ scale: 0.85, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.85, y: 30 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xs"
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute -right-3 -top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-sp-800 text-sp-sub hover:text-white"
          >
            <X size={16} />
          </button>

          {/* The card itself — improved layout & spacing */}
          <div
            id="now-playing-card"
            className="relative overflow-hidden rounded-3xl shadow-2xl shadow-black/70"
            style={{
              background: 'linear-gradient(145deg, #1a0a1f 0%, #2d1535 50%, #1a0a1f 100%)',
              aspectRatio: '9/16',
            }}
          >
            {/* Blurred bg art — softer, better positioned */}
            <img
              src={track.artwork}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-25"
              style={{ filter: 'blur(32px) saturate(1.6)' }}
            />
            {/* Stronger gradient for better text legibility */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90" />

            {/* Content with better vertical spacing */}
            <div className="relative flex h-full flex-col px-6 py-8 safe-area-inset">
              {/* Musium logo — smaller, top-left */}
              <div className="flex items-center gap-2 self-start">
                <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="16" fill="#CF0F47" />
                  <path d="M22.5 20.5c-3.5-2.1-8.5-2.3-11.5-1.3-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.4-1.1 9-.8 12.9 1.5.4.2.5.7.3 1.1-.2.4-.9.3-1.3.1zm1-3.2C20 15 14 14.7 10.3 15.9c-.5.1-1-.1-1.1-.6-.1-.5.1-1 .6-1.1C14 12.9 20.6 13.3 24 15.6c.4.3.6.8.3 1.3-.3.4-.8.6-1.3.3-.2 0-.3-.2-.5-.4v.5zm.1-3.4C19.4 11.4 12 11 7.5 12.4c-.6.2-1.2-.2-1.4-.8-.2-.6.2-1.2.8-1.4C11.6 8.6 19.8 9 25 11.5c.5.3.7.9.5 1.4-.3.5-.9.7-1.4.5l-.5-.5v.4z" fill="#000" />
                </svg>
                <span className="text-xs font-black text-white/80">Musium</span>
              </div>

              {/* Centre: Album art + text — better vertical centering */}
              <div className="flex flex-1 flex-col items-center justify-center gap-6">
                {/* Album art — slightly larger, better ring */}
                <div className="relative">
                  <div className="h-56 w-56 overflow-hidden rounded-3xl shadow-2xl shadow-black/70 ring-2 ring-white/20">
                    <img src={track.artwork} alt="" className="h-full w-full object-cover" />
                  </div>
                  {/* Animated ring */}
                  <motion.div
                    className="absolute inset-0 rounded-3xl"
                    animate={{
                      boxShadow: [
                        '0 0 0 0px rgba(207,15,71,0.6)',
                        '0 0 0 16px rgba(207,15,71,0)',
                        '0 0 0 0px rgba(207,15,71,0.6)',
                      ],
                    }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  />
                </div>

                {/* Now Playing badge */}
                <p className="text-center text-[11px] font-black uppercase tracking-[0.2em] text-sp-green">
                  Now Playing
                </p>

                {/* Title + Artist — better line clamp, improved spacing */}
                <div className="w-full space-y-2 px-4 text-center">
                  <h2
                    className="font-display text-2xl font-black leading-tight text-white"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textShadow: '0 2px 12px rgba(0,0,0,0.6)',
                    }}
                  >
                    {track.title}
                  </h2>
                  <p
                    className="text-base font-semibold text-white/80"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 1,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {track.artist}
                  </p>
                </div>

                {/* Mini waveform — slightly larger bars */}
                <div className="flex items-end gap-1">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 rounded-full bg-sp-green shadow-[0_0_6px_rgba(207,15,71,0.6)]"
                      animate={{ scaleY: [0.3, 1, 0.4, 0.8, 0.3] }}
                      transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.08 }}
                      style={{ height: 24, transformOrigin: 'bottom' }}
                    />
                  ))}
                </div>
              </div>

              {/* Footer — cleaner, bottom-aligned */}
              <div className="flex items-center justify-between pt-4">
                <p className="text-[10px] font-bold text-white/40">Free forever · No ads</p>
                <p className="text-[10px] font-bold text-white/40">musium.app</p>
              </div>
            </div>
          </div>

          {/* Share button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleShare}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-sp-green py-3.5 text-sm font-black text-black shadow-lg shadow-sp-green/30"
          >
            <Share2 size={16} />
            {copied ? 'Link copied!' : 'Share this vibe'}
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
