/**
 * DownloadAppButton — smart Android/PWA install button.
 *
 * Variants:
 *   "banner"  — full-width card (for Home page hero)
 *   "sidebar" — compact row (for Sidebar bottom)
 *   "pill"    — small pill (for BottomNav top strip)
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Smartphone, Check, X, ExternalLink } from 'lucide-react';
import { useInstallPrompt } from '../hooks/useInstallPrompt';

interface Props {
  variant?: 'banner' | 'sidebar' | 'pill';
}

/* ── Android Robot SVG icon ───────────────────────────── */
function AndroidIcon({ size = 20, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M6.18 15.64a2.18 2.18 0 0 1-2.18-2.18V9.78a2.18 2.18 0 0 1 4.36 0v3.68a2.18 2.18 0 0 1-2.18 2.18m11.64 0a2.18 2.18 0 0 1-2.18-2.18V9.78a2.18 2.18 0 0 1 4.36 0v3.68a2.18 2.18 0 0 1-2.18 2.18M3.64 7.6A6.18 6.18 0 0 1 12 1.42a6.18 6.18 0 0 1 8.36 6.18H3.64zm7.56-4.1-.82-1.49a.4.4 0 0 0-.69.4l.83 1.49A5.4 5.4 0 0 0 12 3.5a5.4 5.4 0 0 0 1.48.4l.83-1.49a.4.4 0 1 0-.69-.4L12.8 3.5A5.42 5.42 0 0 0 12 3.4a5.42 5.42 0 0 0-.8.1zM8.6 20.5a1.1 1.1 0 0 1-1.1-1.1V9.78a1.1 1.1 0 0 1 2.2 0V19.4a1.1 1.1 0 0 1-1.1 1.1m6.8 0a1.1 1.1 0 0 1-1.1-1.1V9.78a1.1 1.1 0 0 1 2.2 0V19.4a1.1 1.1 0 0 1-1.1 1.1M9 7.6h6a3 3 0 0 0-6 0z"/>
    </svg>
  );
}

/* ── APK direct download link ─────────────────────────── */
// Points to GitHub releases — update this URL after you upload an APK release
const APK_URL = 'https://github.com/harsh-zeroshade/music-app/releases/latest/download/musium.apk';
const PLAY_URL = 'https://github.com/harsh-zeroshade/music-app/releases/latest'; // fallback to releases page

export default function DownloadAppButton({ variant = 'banner' }: Props) {
  const { canInstall, isInstalled, isAndroid, isIOS, triggerInstall } = useInstallPrompt();
  const [dismissed, setDismissed] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [done, setDone] = useState(false);

  // Don't show if already installed as PWA
  if (isInstalled || done) return null;

  const handleInstall = async () => {
    if (canInstall) {
      // Native PWA prompt (Chrome on Android)
      setInstalling(true);
      const accepted = await triggerInstall();
      setInstalling(false);
      if (accepted) setDone(true);
    } else {
      // Fallback: open APK download or releases page
      window.open(isAndroid ? APK_URL : PLAY_URL, '_blank', 'noopener');
    }
  };

  /* ── Banner variant (Home page) ─────────────────────── */
  if (variant === 'banner') {
    if (dismissed) return null;
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-2xl ring-1 ring-white/8"
        style={{ background: 'linear-gradient(135deg, rgba(207,15,71,0.18) 0%, rgba(255,11,85,0.08) 100%)' }}
      >
        {/* Dismiss */}
        <button
          onClick={() => setDismissed(true)}
          className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white/8 text-white/40 transition hover:bg-white/14 hover:text-white"
          aria-label="Dismiss"
        >
          <X size={13} />
        </button>

        <div className="flex items-center gap-4 px-5 py-4 pr-10">
          {/* Icon */}
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sp-green shadow-lg shadow-sp-green/30">
            <AndroidIcon size={24} className="text-white" />
          </div>

          {/* Text */}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-black text-white">Get Musium for Android</p>
            <p className="text-xs text-white/50 mt-0.5">
              {canInstall ? 'Install directly — no app store needed' : 'Download the APK and install free'}
            </p>
          </div>

          {/* CTA */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleInstall}
            disabled={installing}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-sp-green px-4 py-2.5 text-xs font-black text-black shadow-lg shadow-sp-green/25 transition disabled:opacity-60"
          >
            {installing
              ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/20 border-t-black" />
              : <Download size={13} />
            }
            {installing ? 'Installing…' : canInstall ? 'Install' : 'Download'}
          </motion.button>
        </div>
      </motion.div>
    );
  }

  /* ── Sidebar variant ─────────────────────────────────── */
  if (variant === 'sidebar') {
    return (
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleInstall}
        disabled={installing}
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition"
        style={{ background: 'rgba(207,15,71,0.12)', border: '1px solid rgba(207,15,71,0.2)' }}
      >
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sp-green">
          <AndroidIcon size={16} className="text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black text-white">Get Android App</p>
          <p className="text-[10px] text-white/40">{canInstall ? 'Install now' : 'Download APK'}</p>
        </div>
        {installing
          ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-sp-green/30 border-t-sp-green" />
          : <Download size={14} className="text-sp-green shrink-0" />
        }
      </motion.button>
    );
  }

  /* ── Pill variant (BottomNav) ───────────────────────── */
  if (variant === 'pill') {
    if (dismissed) return null;
    return (
      <AnimatePresence>
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden border-b border-sp-700"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-1.5">
            <div className="flex items-center gap-2">
              <AndroidIcon size={13} className="text-sp-green shrink-0" />
              <span className="text-[11px] font-bold text-white/70">Get the Android app</span>
            </div>
            <div className="flex items-center gap-1.5">
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={handleInstall}
                className="rounded-full bg-sp-green px-3 py-0.5 text-[10px] font-black text-black"
              >
                {canInstall ? 'Install' : 'Download'}
              </motion.button>
              <button onClick={() => setDismissed(true)} className="p-1 text-white/30 hover:text-white">
                <X size={11} />
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return null;
}
