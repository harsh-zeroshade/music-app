import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown, ChevronUp, Download, Heart, ListMusic,
  Pause, Play, Repeat, Share2, Shuffle, SkipBack, SkipForward,
  Volume2, VolumeX, Mic2, Camera, Moon, Zap,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { useState, useEffect } from 'react';
import { usePlayer } from '../contexts/PlayerContext';
import { useLibrary } from '../contexts/LibraryContext';
import { useToast } from '../contexts/ToastContext';
import { useTheme } from '../contexts/ThemeContext';
import { fmtTime } from '../lib/format';
import Spinner from './Spinner';
import ShareModal from './ShareModal';
import NowPlayingCard from './NowPlayingCard';
import LyricsView from './LyricsView';
import EQPanel from './EQPanel';
import SleepTimerPanel from './SleepTimerPanel';

/* ── Animated waveform bars (CSS-only, always looks good) ── */
function WaveBars({ playing }: { playing: boolean }) {
  const heights = [14, 22, 32, 26, 18, 30, 24, 16, 28, 20, 34, 22, 16, 26, 20];
  const delays  = [0, 0.1, 0.2, 0.05, 0.15, 0.25, 0.08, 0.18, 0.28, 0.12, 0.22, 0.03, 0.17, 0.27, 0.07];
  return (
    <div className="flex items-end justify-center gap-[3px]" style={{ height: 36 }}>
      {heights.map((h, i) => (
        <motion.div
          key={i}
          className="w-[3px] rounded-full"
          style={{ background: 'rgba(255,255,255,0.55)', transformOrigin: 'bottom', height: h }}
          animate={playing ? { scaleY: [0.2, 1, 0.3, 0.9, 0.2] } : { scaleY: 0.25 }}
          transition={playing
            ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut', delay: delays[i] }
            : { duration: 0.4 }
          }
        />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────── */

export default function PlayerDock() {
  const player = usePlayer();
  const { current, expanded, playing, buffering, previewMode, progress, duration, volume, queue, index } = player;
  const { likedIds, toggleLike, downloadedIds, saveDownload } = useLibrary();
  const { toast } = useToast();
  const { palette, setAutoTheme } = useTheme();

  const [showQueue,  setShowQueue]  = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [showShare,  setShowShare]  = useState(false);
  const [showCard,   setShowCard]   = useState(false);
  const [showEq,     setShowEq]     = useState(false);
  const [showSleep,  setShowSleep]  = useState(false);

  const openQueue  = () => { setShowQueue(true);  setShowLyrics(false); };
  const openLyrics = () => { setShowLyrics(true); setShowQueue(false);  };
  const closePanel = () => { setShowQueue(false); setShowLyrics(false); };

  useEffect(() => {
    if (current) setAutoTheme(current.artwork).catch(() => {});
  }, [current?.id, setAutoTheme]);

  if (!current) return null;

  const liked      = likedIds.has(current.id);
  const downloaded = downloadedIds.has(current.id);
  const pct        = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;
  const upNext     = queue.slice(index + 1, index + 6);
  const muted      = volume === 0;

  const onHeart = async () => {
    const ok = await toggleLike(current);
    if (!ok) toast('Sign in to save songs to your library', 'info');
    else toast(liked ? 'Removed from Liked Songs' : 'Saved to Liked Songs', 'success');
  };

  const onDownload = async () => {
    const ok = await saveDownload(current);
    if (!ok) toast('Sign in to download songs', 'info');
  };

  const BigBtn = buffering
    ? <Spinner className="h-7 w-7" ring="border-black/20 border-t-black" />
    : playing
      ? <Pause  size={26} fill="currentColor" className="text-black" />
      : <Play   size={26} fill="currentColor" className="ml-0.5 text-black" />;

  const SmBtn = buffering
    ? <Spinner className="h-4 w-4" ring="border-black/20 border-t-black" />
    : playing
      ? <Pause size={15} fill="currentColor" />
      : <Play  size={15} fill="currentColor" className="ml-0.5" />;

  /* ─────────────────────── Full-screen player ─────────── */
  return (
    <>
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="fullscreen"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            className="fixed inset-0 z-50 overflow-hidden"
          >
            {/* ── Deep blurred background ── */}
            <div className="absolute inset-0">
              <img
                src={current.artwork}
                alt=""
                className="h-full w-full object-cover"
                style={{ filter: 'blur(90px) brightness(0.28) saturate(1.6)', transform: 'scale(1.15)' }}
              />
              {/* dual gradient — rich depth */}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.75) 100%)' }} />
            </div>

            {/* ── Hidden YouTube stage ── */}
            <div aria-hidden style={{ position: 'fixed', left: -9999, top: -9999, width: 1, height: 1, pointerEvents: 'none' }}>
              <div id="yt-stage" style={{ width: 1, height: 1 }} />
            </div>

            {/* ── Scrollable content ── */}
            <div className="no-scrollbar relative mx-auto flex h-full max-w-md flex-col overflow-y-auto px-5"
              style={{ paddingTop: 'max(12px, env(safe-area-inset-top))', paddingBottom: 32 }}>

              {/* ── Top bar ── */}
              <div className="flex items-center justify-between pt-1 pb-3">
                <motion.button whileTap={{ scale: 0.88 }}
                  onClick={() => { player.setExpanded(false); closePanel(); }}
                  className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white/80 backdrop-blur-sm transition hover:bg-white/18"
                >
                  <ChevronDown size={20} />
                </motion.button>

                <div className="text-center">
                  <p className="text-[10px] font-black uppercase tracking-[0.22em] text-white/50">Now Playing</p>
                  <p className="mt-0.5 max-w-[180px] truncate text-xs font-medium text-white/70">
                    {current.album || current.genre}
                  </p>
                </div>

                <div className="flex items-center gap-0.5">
                  <motion.button whileTap={{ scale: 0.88 }} onClick={openLyrics}
                    className={`grid h-9 w-9 place-items-center rounded-full backdrop-blur-sm transition ${showLyrics ? 'bg-sp-green/20 text-sp-green' : 'bg-white/10 text-white/60 hover:bg-white/18 hover:text-white'}`}
                  >
                    <Mic2 size={17} />
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.88 }} onClick={openQueue}
                    className={`grid h-9 w-9 place-items-center rounded-full backdrop-blur-sm transition ${showQueue ? 'bg-sp-green/20 text-sp-green' : 'bg-white/10 text-white/60 hover:bg-white/18 hover:text-white'}`}
                  >
                    <ListMusic size={17} />
                  </motion.button>
                </div>
              </div>

              {/* ── Panels ── */}
              <AnimatePresence mode="wait">

                {/* Queue */}
                {showQueue && (
                  <motion.div key="queue"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.22 }}
                    className="flex-1 mt-2"
                  >
                    <p className="mb-3 text-[11px] font-black uppercase tracking-widest text-white/40">Next up</p>
                    <div className="space-y-1">
                      {upNext.map((t, i) => (
                        <motion.button key={`${t.id}-${i}`}
                          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          onClick={() => player.playAt(index + 1 + i)}
                          className="flex w-full items-center gap-3 rounded-2xl p-3 text-left transition hover:bg-white/8"
                        >
                          <span className="w-4 shrink-0 text-center text-xs tabular-nums text-white/30">{i + 1}</span>
                          <img src={t.artwork} alt="" className="h-11 w-11 rounded-xl object-cover shadow-lg" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-white">{t.title}</p>
                            <p className="truncate text-xs text-white/50">{t.artist}</p>
                          </div>
                        </motion.button>
                      ))}
                      {upNext.length === 0 && (
                        <p className="py-10 text-center text-sm text-white/30">Queue is empty</p>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Lyrics */}
                {showLyrics && (
                  <motion.div key="lyrics"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.22 }}
                    className="flex-1 mt-2"
                  >
                    <LyricsView track={current} progress={progress} playing={playing && !buffering} />
                  </motion.div>
                )}

                {/* Main player */}
                {!showQueue && !showLyrics && (
                  <motion.div key="player"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                    className="flex flex-1 flex-col"
                  >

                    {/* ── Album art — large square card ── */}
                    <motion.div
                      initial={{ scale: 0.88, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 240, damping: 24, delay: 0.05 }}
                      className="relative mt-2 mx-auto w-full"
                      style={{ maxWidth: 320 }}
                    >
                      {/* Glow behind art */}
                      <div className="absolute inset-4 rounded-3xl blur-2xl opacity-60"
                        style={{ background: palette.primary }} />

                      {/* Art card */}
                      <div className="relative overflow-hidden rounded-3xl shadow-2xl" style={{ aspectRatio: '1/1' }}>
                        <img
                          src={current.artwork}
                          alt={current.title}
                          draggable={false}
                          className="h-full w-full object-cover"
                        />
                        {/* Subtle inner shadow */}
                        <div className="absolute inset-0 rounded-3xl shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
                        {/* Spinning ring when playing */}
                        {playing && !buffering && (
                          <motion.div
                            className="absolute inset-0 rounded-3xl"
                            animate={{ boxShadow: [`0 0 0 3px ${palette.primary}60`, `0 0 0 6px ${palette.primary}00`, `0 0 0 3px ${palette.primary}60`] }}
                            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                          />
                        )}
                        {buffering && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-3xl">
                            <Spinner className="h-10 w-10" />
                          </div>
                        )}
                      </div>
                    </motion.div>

                    {/* ── Title + action icons ── */}
                    <motion.div
                      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 }}
                      className="mt-6 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-2xl font-black leading-tight text-white"
                          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {current.title}
                        </h2>
                        <div className="mt-1.5 flex items-center gap-2">
                          <p className="truncate text-sm font-medium text-white/60">{current.artist}</p>
                          {previewMode && (
                            <span className="shrink-0 rounded-full bg-sp-green/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-sp-green ring-1 ring-sp-green/30">
                              30s
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action row */}
                      <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
                        {[
                          { icon: <Heart size={19} fill={liked ? 'currentColor' : 'none'} strokeWidth={liked ? 0 : 2} />, active: liked,      fn: onHeart,                   label: 'Like'       },
                          { icon: <Download size={18} />,                                                                   active: downloaded,  fn: onDownload,                label: 'Download'   },
                          { icon: <Camera size={18} />,                                                                     active: false,       fn: () => setShowCard(true),   label: 'Share card' },
                          { icon: <Share2 size={18} />,                                                                     active: false,       fn: () => setShowShare(true),  label: 'Share'      },
                        ].map(({ icon, active, fn, label }) => (
                          <motion.button key={label} whileTap={{ scale: 0.84 }} onClick={fn}
                            className={`grid h-9 w-9 place-items-center rounded-full transition ${active ? 'text-sp-green' : 'text-white/50 hover:text-white'}`}
                            aria-label={label}
                          >
                            {icon}
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>

                    {/* ── Seek bar ── */}
                    <motion.div
                      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.18 }}
                      className="mt-5"
                    >
                      <input
                        type="range" min={0} max={Math.max(1, duration)}
                        value={Math.min(progress, Math.max(1, duration))}
                        onChange={e => player.seek(Number(e.target.value))}
                        className="slider w-full"
                        style={{ '--fill': `${pct}%` } as CSSProperties}
                        aria-label="Seek"
                      />
                      <div className="mt-2 flex justify-between text-[11px] font-medium tabular-nums text-white/40">
                        <span>{fmtTime(progress)}</span>
                        <span>{fmtTime(duration)}</span>
                      </div>
                    </motion.div>

                    {/* ── Waveform bars ── */}
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: 0.22 }}
                      className="mt-4 flex justify-center"
                    >
                      <WaveBars playing={playing && !buffering} />
                    </motion.div>

                    {/* ── Transport ── */}
                    <motion.div
                      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.24 }}
                      className="mt-5 flex items-center justify-between px-1"
                    >
                      <motion.button whileTap={{ scale: 0.88 }} className="grid h-10 w-10 place-items-center text-white/40 transition hover:text-white/80" aria-label="Shuffle">
                        <Shuffle size={20} />
                      </motion.button>

                      <motion.button whileTap={{ scale: 0.88 }} onClick={player.prev}
                        className="grid h-11 w-11 place-items-center text-white/80 transition hover:text-white" aria-label="Previous">
                        <SkipBack size={30} fill="currentColor" />
                      </motion.button>

                      {/* Play / Pause — big glowing button */}
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.93 }}
                        onClick={player.togglePlay}
                        className="play-glow grid h-[68px] w-[68px] place-items-center rounded-full bg-white shadow-2xl"
                        aria-label={playing ? 'Pause' : 'Play'}
                      >
                        {BigBtn}
                      </motion.button>

                      <motion.button whileTap={{ scale: 0.88 }} onClick={player.next}
                        className="grid h-11 w-11 place-items-center text-white/80 transition hover:text-white" aria-label="Next">
                        <SkipForward size={30} fill="currentColor" />
                      </motion.button>

                      <motion.button whileTap={{ scale: 0.88 }} className="grid h-10 w-10 place-items-center text-white/40 transition hover:text-white/80" aria-label="Repeat">
                        <Repeat size={20} />
                      </motion.button>
                    </motion.div>

                    {/* ── Volume ── */}
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: 0.28 }}
                      className="mt-5 flex items-center gap-3"
                    >
                      <button onClick={() => player.changeVolume(muted ? 70 : 0)}
                        className="text-white/40 transition hover:text-white/80">
                        {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                      </button>
                      <input type="range" min={0} max={100} value={volume}
                        onChange={e => player.changeVolume(Number(e.target.value))}
                        className="slider flex-1"
                        style={{ '--fill': `${volume}%` } as CSSProperties}
                        aria-label="Volume"
                      />
                      <Mic2 size={17} className="text-white/40" />
                    </motion.div>

                    {/* ── EQ / Sleep pills ── */}
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="mt-4 flex justify-center gap-2.5"
                    >
                      {[
                        { label: 'EQ',    icon: <Zap size={12} />,  active: showEq,    toggle: () => { setShowEq(!showEq); setShowSleep(false); } },
                        { label: 'Sleep', icon: <Moon size={12} />, active: showSleep, toggle: () => { setShowSleep(!showSleep); setShowEq(false); } },
                      ].map(({ label, icon, active, toggle }) => (
                        <button key={label} onClick={toggle}
                          className={`flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-black tracking-wide transition ${
                            active
                              ? 'bg-sp-green text-black shadow-lg shadow-sp-green/30'
                              : 'bg-white/8 text-white/50 hover:bg-white/12 hover:text-white'
                          }`}
                        >
                          {icon}{label}
                        </button>
                      ))}
                    </motion.div>

                    {/* EQ Panel */}
                    <AnimatePresence>
                      {showEq && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="mt-3">
                          <EQPanel />
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Sleep Panel */}
                    <AnimatePresence>
                      {showSleep && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="mt-3">
                          <SleepTimerPanel onPause={player.togglePlay} />
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────────────── Mini pill (mobile) ──────── */}
      <AnimatePresence>
        {!expanded && (
          <motion.div
            initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }} transition={{ duration: 0.2 }}
          >
            {/* Mobile */}
            <div className="fixed inset-x-3 bottom-[74px] z-40 md:hidden">
              <motion.div
                onClick={() => player.setExpanded(true)}
                whileHover={{ scale: 1.01 }}
                className="relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-2xl p-2 pr-3 shadow-2xl"
                style={{ background: 'rgba(24,24,27,0.96)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                {/* Progress line at very top */}
                <div className="absolute inset-x-0 top-0 h-[2px] rounded-full bg-white/8">
                  <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, background: palette.primary }} />
                </div>

                {/* Artwork */}
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl shadow-lg">
                  <img src={current.artwork} alt="" className="h-full w-full object-cover" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold leading-tight text-white">{current.title}</p>
                  <p className="truncate text-xs text-white/50">{current.artist}</p>
                </div>

                <button onClick={e => { e.stopPropagation(); onHeart(); }}
                  className={`p-1.5 transition ${liked ? 'text-sp-green' : 'text-white/40 hover:text-white'}`} aria-label="Like">
                  <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
                </button>

                <motion.button whileTap={{ scale: 0.9 }}
                  onClick={e => { e.stopPropagation(); player.togglePlay(); }}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-black shadow-lg"
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {SmBtn}
                </motion.button>
              </motion.div>
            </div>

            {/* Desktop bar */}
            <div className="fixed bottom-0 left-0 right-0 z-40 hidden md:left-64 md:block"
              style={{ background: 'rgba(10,10,10,0.95)', backdropFilter: 'blur(20px)', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 px-6 py-3">

                {/* Left — art + info + like/download */}
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl shadow-lg">
                    <img src={current.artwork} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{current.title}</p>
                    <p className="truncate text-xs text-white/50">{current.artist}</p>
                  </div>
                  <motion.button whileTap={{ scale: 0.85 }} onClick={onHeart}
                    className={`ml-1 shrink-0 p-1.5 transition ${liked ? 'text-sp-green' : 'text-white/40 hover:text-white'}`}>
                    <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                  </motion.button>
                  <button onClick={onDownload}
                    className={`shrink-0 p-1.5 transition ${downloaded ? 'text-sp-green' : 'text-white/40 hover:text-white'}`}>
                    <Download size={16} />
                  </button>
                </div>

                {/* Centre */}
                <div className="w-[32rem] max-w-[42vw]">
                  <div className="flex items-center justify-center gap-5">
                    <button className="text-white/40 transition hover:text-white"><Shuffle size={15} /></button>
                    <button onClick={player.prev} className="text-white/70 transition hover:text-white"><SkipBack size={20} fill="currentColor" /></button>
                    <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
                      onClick={player.togglePlay}
                      className="grid h-9 w-9 place-items-center rounded-full bg-white text-black shadow-lg">
                      {SmBtn}
                    </motion.button>
                    <button onClick={player.next} className="text-white/70 transition hover:text-white"><SkipForward size={20} fill="currentColor" /></button>
                    <button className="text-white/40 transition hover:text-white"><Repeat size={15} /></button>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="w-9 text-right text-[10px] tabular-nums text-white/35">{fmtTime(progress)}</span>
                    <input type="range" min={0} max={Math.max(1, duration)}
                      value={Math.min(progress, Math.max(1, duration))}
                      onChange={e => player.seek(Number(e.target.value))}
                      className="slider flex-1"
                      style={{ '--fill': `${pct}%` } as CSSProperties} aria-label="Seek" />
                    <span className="w-9 text-[10px] tabular-nums text-white/35">{fmtTime(duration)}</span>
                  </div>
                </div>

                {/* Right — volume + expand */}
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => player.changeVolume(muted ? 70 : 0)} className="text-white/40 transition hover:text-white">
                    {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                  <input type="range" min={0} max={100} value={volume}
                    onChange={e => player.changeVolume(Number(e.target.value))}
                    className="slider w-24"
                    style={{ '--fill': `${volume}%` } as CSSProperties} aria-label="Volume" />
                  <button onClick={() => player.setExpanded(true)}
                    className="ml-1 p-1.5 text-white/40 transition hover:text-white">
                    <ChevronUp size={17} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showShare && current && <ShareModal track={current} onClose={() => setShowShare(false)} />}
      {showCard  && current && <NowPlayingCard track={current} onClose={() => setShowCard(false)} />}
    </>
  );
}
