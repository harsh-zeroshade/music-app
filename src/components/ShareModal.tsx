import { motion, AnimatePresence } from 'framer-motion';
import { Check, Copy, Share2, X } from 'lucide-react';
import { useState } from 'react';
import type { Track } from '../lib/types';

interface Props {
  track: Track;
  onClose: () => void;
}

/* ── Platform icon SVGs ───────────────────────────────── */
function WhatsAppIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

function TwitterXIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  );
}

/* ── Share button ─────────────────────────────────────── */
function ShareBtn({ icon, label, bg, onClick }: {
  icon: React.ReactNode; label: string; bg: string; onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
      onClick={onClick}
      className="flex flex-col items-center gap-2"
    >
      <div className={`grid h-14 w-14 place-items-center rounded-full text-white shadow-lg ${bg}`}>
        {icon}
      </div>
      <span className="text-xs font-semibold text-sp-sub">{label}</span>
    </motion.button>
  );
}

/* ── Main ─────────────────────────────────────────────── */
export default function ShareModal({ track, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  const shareUrl  = `${window.location.origin}${window.location.pathname}#/?share=${track.id}&title=${encodeURIComponent(track.title)}&artist=${encodeURIComponent(track.artist)}`;
  const shareText = `Listening to "${track.title}" by ${track.artist} on Musium`;

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(shareUrl); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toWhatsApp = () => window.open(`https://wa.me/?text=${encodeURIComponent(shareText + '\n' + shareUrl)}`, '_blank');
  const toTwitter  = () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  const toTelegram = () => window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, '_blank');
  const toNative   = async () => { if (navigator.share) { try { await navigator.share({ title: track.title, text: shareText, url: shareUrl }); } catch {} } };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
      >
        <motion.div
          initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-sm rounded-t-3xl bg-sp-800 p-6 sm:rounded-2xl"
        >
          {/* Handle */}
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-sp-600 sm:hidden" />

          {/* Header */}
          <div className="mb-5 flex items-start justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <img src={track.artwork} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover shadow-lg" />
              <div className="min-w-0">
                <p className="truncate font-bold text-white">{track.title}</p>
                <p className="truncate text-sm text-sp-sub">{track.artist}</p>
              </div>
            </div>
            <button onClick={onClose}
              className="ml-3 shrink-0 rounded-full p-2 text-sp-sub transition hover:bg-sp-700 hover:text-white">
              <X size={18} />
            </button>
          </div>

          <p className="mb-5 text-xs font-black uppercase tracking-widest text-sp-muted">Share via</p>

          {/* Platform buttons */}
          <div className="mb-6 flex justify-around">
            <ShareBtn icon={<WhatsAppIcon />}  label="WhatsApp" bg="bg-[#25D366]"  onClick={toWhatsApp} />
            <ShareBtn icon={<TwitterXIcon />}  label="Twitter/X" bg="bg-black ring-1 ring-white/10" onClick={toTwitter} />
            <ShareBtn icon={<TelegramIcon />}  label="Telegram"  bg="bg-[#0088cc]" onClick={toTelegram} />
            {typeof navigator.share !== 'undefined' && (
              <ShareBtn icon={<Share2 size={22} />} label="More" bg="bg-sp-700" onClick={toNative} />
            )}
          </div>

          {/* Copy link */}
          <motion.button
            whileTap={{ scale: 0.98 }} onClick={copyLink}
            className={`flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-sm font-bold transition ${
              copied ? 'bg-sp-green/20 text-sp-green' : 'bg-sp-700 text-white hover:bg-sp-600'
            }`}
          >
            <span className="truncate text-xs font-normal text-sp-sub">{shareUrl}</span>
            <span className="flex shrink-0 items-center gap-2">
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy'}
            </span>
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
