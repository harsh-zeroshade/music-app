/**
 * StoryStudio — Professional Instagram Story templates
 * 4 templates, Lucide icons, glassmorphism cards, person photo fully visible
 */
import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ImagePlus, Share2, Check, Download,
  SkipBack, SkipForward, Pause, Play,
  Volume2, VolumeX, Music2, Layers, List, Maximize2,
} from 'lucide-react';
import type { Track } from '../lib/types';
import { fmtTime } from '../lib/format';

export type TemplateId = 'iphone' | 'cards' | 'queue' | 'giant';

interface Props {
  track: Track;
  queue?: Track[];
  progress?: number;
  duration?: number;
  onClose: () => void;
}

/* ── Shared sub-components ───────────────────────────── */

function Scrubber({ pct, accent = '#CF0F47' }: { pct: number; accent?: string }) {
  return (
    <div style={{ position: 'relative', height: 3, borderRadius: 99, background: 'rgba(255,255,255,0.18)', overflow: 'visible' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', borderRadius: 99, width: `${pct}%`, background: accent }} />
      <div style={{
        position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)',
        left: `${pct}%`, width: 10, height: 10, borderRadius: '50%',
        background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.5)',
      }} />
    </div>
  );
}

function ScrubberDark({ pct }: { pct: number }) {
  return (
    <div style={{ position: 'relative', height: 3, borderRadius: 99, background: 'rgba(0,0,0,0.15)', overflow: 'visible' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', borderRadius: 99, width: `${pct}%`, background: '#CF0F47' }} />
      <div style={{
        position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)',
        left: `${pct}%`, width: 10, height: 10, borderRadius: '50%',
        background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
      }} />
    </div>
  );
}

/* ── Template 1: iPhone Player ───────────────────────── */
function IphoneTemplate({ track, bgUrl, pct, progress, duration }: {
  track: Track; bgUrl: string | null; pct: number; progress: number; duration: number;
}) {
  const elapsed = fmtTime(progress);
  const remain  = '-' + fmtTime(Math.max(0, duration - progress));

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#000', borderRadius: 24, overflow: 'hidden' }}>

      {/* ── Full background: person photo (full brightness) or dark art ── */}
      {bgUrl ? (
        <img src={bgUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <img src={track.artwork} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(30px) brightness(0.25) saturate(1.6)' }} />
      )}

      {/* ── Gradient scrim — only bottom half so person stays visible ── */}
      <div style={{
        position: 'absolute', inset: 0,
        background: bgUrl
          ? 'linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.6) 70%, rgba(0,0,0,0.75) 100%)'
          : 'rgba(0,0,0,0.35)',
      }} />

      {/* ── Floating music card — glassmorphism ── */}
      <div style={{
        position: 'absolute',
        left: '5%', right: '5%',
        top: '50%', transform: 'translateY(-50%)',
        borderRadius: 20,
        overflow: 'hidden',
        background: 'rgba(18,18,20,0.70)',
        backdropFilter: 'blur(28px) saturate(1.8)',
        WebkitBackdropFilter: 'blur(28px) saturate(1.8)',
        border: '1px solid rgba(255,255,255,0.09)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.55)',
      }}>
        {/* Album art */}
        <div style={{ position: 'relative', aspectRatio: '1/0.9', overflow: 'hidden' }}>
          <img src={track.artwork} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          {/* fade to card body */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to bottom, transparent, rgba(18,18,20,0.95))' }} />
        </div>

        {/* Body */}
        <div style={{ padding: '10px 16px 16px' }}>
          <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.08em', marginBottom: 4 }}>iPhone</p>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#fff', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</p>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', margin: '2px 0 10px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.artist}</p>

          <Scrubber pct={pct} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'rgba(255,255,255,0.35)', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
            <span>{elapsed}</span><span>{remain}</span>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginTop: 14 }}>
            <SkipBack size={22} color="rgba(255,255,255,0.75)" fill="rgba(255,255,255,0.75)" />
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.4)' }}>
              <Pause size={20} color="#000" fill="#000" />
            </div>
            <SkipForward size={22} color="rgba(255,255,255,0.75)" fill="rgba(255,255,255,0.75)" />
          </div>

          {/* Volume */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14 }}>
            <VolumeX size={12} color="rgba(255,255,255,0.3)" />
            <div style={{ flex: 1, height: 3, borderRadius: 99, background: 'rgba(255,255,255,0.18)', position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: '68%', borderRadius: 99, background: 'rgba(255,255,255,0.55)' }} />
            </div>
            <Volume2 size={12} color="rgba(255,255,255,0.3)" />
          </div>
        </div>
      </div>

      {/* Musium watermark */}
      <div style={{ position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 5 }}>
        <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#CF0F47', display: 'grid', placeItems: 'center' }}>
          <Music2 size={8} color="#fff" />
        </div>
        <span style={{ fontSize: 9, fontWeight: 800, color: 'rgba(255,255,255,0.45)', letterSpacing: '0.05em' }}>MUSIUM</span>
      </div>
    </div>
  );
}

/* ── Template 2: Floating Cards ─────────────────────── */
function CardsTemplate({ track, bgUrl, pct }: { track: Track; bgUrl: string | null; pct: number }) {
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', background: '#111' }}>
      {bgUrl ? (
        <img src={bgUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <img src={track.artwork} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(22px) brightness(0.3) saturate(1.5)' }} />
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.18)' }} />

      {/* Left card */}
      <div style={{
        position: 'absolute', left: 10, top: 50, width: '52%',
        borderRadius: 16, overflow: 'hidden',
        background: 'rgba(16,16,18,0.68)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
        transform: 'rotate(-3deg)',
      }}>
        <img src={track.artwork} alt="" style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block' }} />
        <div style={{ padding: '8px 10px 10px' }}>
          <p style={{ fontSize: 11, fontWeight: 800, color: '#fff', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</p>
          <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', margin: '2px 0 0' }}>{track.artist}</p>
        </div>
      </div>

      {/* Right card — full player */}
      <div style={{
        position: 'absolute', right: 10, top: 90, width: '50%',
        borderRadius: 16, overflow: 'hidden',
        background: 'rgba(12,12,14,0.72)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 16px 50px rgba(0,0,0,0.6)',
        transform: 'rotate(3.5deg)',
      }}>
        <img src={track.artwork} alt="" style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', display: 'block', filter: 'saturate(1.3)' }} />
        <div style={{ padding: '8px 10px 12px', background: 'rgba(0,0,0,0.5)' }}>
          <p style={{ fontSize: 11, fontWeight: 800, color: '#fff', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</p>
          <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.45)', margin: '2px 0 8px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.artist}</p>
          <Scrubber pct={pct} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginTop: 10 }}>
            <SkipBack size={14} color="rgba(255,255,255,0.7)" fill="rgba(255,255,255,0.7)" />
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center' }}>
              <Pause size={11} color="#000" fill="#000" />
            </div>
            <SkipForward size={14} color="rgba(255,255,255,0.7)" fill="rgba(255,255,255,0.7)" />
          </div>
        </div>
      </div>

      {/* Musium watermark */}
      <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(0,0,0,0.5)', borderRadius: 99, padding: '4px 10px', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' }}>
        <Music2 size={10} color="#CF0F47" />
        <span style={{ fontSize: 9, fontWeight: 800, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.06em' }}>MUSIUM</span>
      </div>
    </div>
  );
}

/* ── Template 3: Queue List ──────────────────────────── */
function QueueTemplate({ track, queue, bgUrl }: { track: Track; queue: Track[]; bgUrl: string | null }) {
  const songs = queue.length > 1 ? queue.slice(0, 5) : Array(5).fill(track);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', background: '#000' }}>
      {/* Background */}
      <img src={track.artwork} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.1)', filter: 'blur(26px) brightness(0.35) saturate(1.4)' }} />
      {bgUrl && (
        <img src={bgUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.65 }} />
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.65) 100%)' }} />

      {/* Song rows */}
      <div style={{ position: 'absolute', inset: '10% 5% 15%', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {songs.map((s, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '8px 10px',
            borderRadius: 12,
            background: i === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.25)',
            border: i === 0 ? '1px solid rgba(255,255,255,0.14)' : '1px solid rgba(255,255,255,0.03)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}>
            <img src={s.artwork} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.5)' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 11, fontWeight: 800, color: i === 0 ? '#fff' : 'rgba(255,255,255,0.75)', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</p>
              <p style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', margin: '2px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.artist}</p>
            </div>
            {i === 0
              ? <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                  {[0, 0.15, 0.3].map((d, j) => (
                    <motion.div key={j} style={{ width: 3, height: 10, borderRadius: 2, background: '#CF0F47', transformOrigin: 'bottom' }}
                      animate={{ scaleY: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: d }} />
                  ))}
                </div>
              : <List size={12} color="rgba(255,255,255,0.25)" />
            }
          </div>
        ))}
      </div>

      {/* Watermark */}
      <div style={{ position: 'absolute', bottom: 10, right: 14 }}>
        <span style={{ fontSize: 9, fontWeight: 800, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.06em' }}>MUSIUM</span>
      </div>
    </div>
  );
}

/* ── Template 4: Giant Widget ────────────────────────── */
function GiantTemplate({ track, bgUrl, pct, progress, duration }: {
  track: Track; bgUrl: string | null; pct: number; progress: number; duration: number;
}) {
  const elapsed = fmtTime(progress);
  const remain  = '-' + fmtTime(Math.max(0, duration - progress));

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', background: '#e8e8e8' }}>
      {bgUrl ? (
        <img src={bgUrl} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(145deg,#d0d0d0,#b0b0b0)' }} />
      )}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.08)' }} />

      {/* Small top-right card */}
      <div style={{
        position: 'absolute', top: 18, right: 12, width: '48%',
        borderRadius: 14, overflow: 'hidden',
        background: 'rgba(248,248,248,0.72)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.6)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
      }}>
        <div style={{ display: 'flex', gap: 8, padding: 8, alignItems: 'center' }}>
          <img src={track.artwork} alt="" style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 10, fontWeight: 800, color: '#111', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</p>
            <p style={{ fontSize: 8, color: 'rgba(0,0,0,0.45)', margin: '1px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.artist}</p>
          </div>
        </div>
        <div style={{ padding: '0 10px 8px' }}><ScrubberDark pct={pct} /></div>
      </div>

      {/* Giant bottom card */}
      <div style={{
        position: 'absolute', bottom: 0, left: '4%', right: '4%',
        borderRadius: '20px 20px 0 0',
        overflow: 'hidden',
        background: 'rgba(246,246,246,0.76)',
        backdropFilter: 'blur(32px)',
        WebkitBackdropFilter: 'blur(32px)',
        border: '1px solid rgba(255,255,255,0.65)',
        borderBottom: 'none',
        boxShadow: '0 -8px 40px rgba(0,0,0,0.2)',
      }}>
        {/* Art banner */}
        <img src={track.artwork} alt="" style={{ width: '100%', height: 90, objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }} />

        <div style={{ padding: '10px 16px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontSize: 14, fontWeight: 800, color: '#111', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{track.title}</p>
              <p style={{ fontSize: 10, color: 'rgba(0,0,0,0.45)', margin: '2px 0 0' }}>{track.artist}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, flexShrink: 0, paddingTop: 4 }}>
              {[0, 0.15, 0.3].map((d, j) => (
                <motion.div key={j} style={{ width: 3, height: 10, borderRadius: 2, background: '#CF0F47', transformOrigin: 'bottom' }}
                  animate={{ scaleY: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: d }} />
              ))}
            </div>
          </div>

          <ScrubberDark pct={pct} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: 'rgba(0,0,0,0.4)', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
            <span>{elapsed}</span><span>{remain}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, marginTop: 14 }}>
            <SkipBack size={24} color="rgba(0,0,0,0.6)" fill="rgba(0,0,0,0.6)" />
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#111', display: 'grid', placeItems: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.25)' }}>
              <Pause size={20} color="#fff" fill="#fff" />
            </div>
            <SkipForward size={24} color="rgba(0,0,0,0.6)" fill="rgba(0,0,0,0.6)" />
          </div>

          <p style={{ textAlign: 'center', fontSize: 8, color: 'rgba(0,0,0,0.3)', marginTop: 10, letterSpacing: '0.06em' }}>MUSIUM · FREE FOREVER · NO ADS</p>
        </div>
      </div>
    </div>
  );
}

/* ── Main StoryStudio ────────────────────────────────── */

const TEMPLATES: { id: TemplateId; label: string; Icon: React.FC<any> }[] = [
  { id: 'iphone', label: 'iPhone',  Icon: Music2    },
  { id: 'cards',  label: 'Cards',   Icon: Layers    },
  { id: 'queue',  label: 'Queue',   Icon: List      },
  { id: 'giant',  label: 'Giant',   Icon: Maximize2 },
];

export default function StoryStudio({ track, queue = [], progress = 70, duration = 210, onClose }: Props) {
  const [template, setTemplate] = useState<TemplateId>('iphone');
  const [bgUrl, setBgUrl]       = useState<string | null>(null);
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const pct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 42;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBgUrl(URL.createObjectURL(file));
    if (e.target) e.target.value = '';
  };

  const handleShare = async () => {
    setSaving(true);
    try {
      const text = `🎵 "${track.title}" by ${track.artist} — Musium`;
      if (navigator.share) {
        await navigator.share({ text, url: 'https://musium.app' });
      } else {
        await navigator.clipboard.writeText(text);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {}
    setSaving(false);
  };

  const renderCard = () => {
    switch (template) {
      case 'iphone': return <IphoneTemplate track={track} bgUrl={bgUrl} pct={pct} progress={progress} duration={duration} />;
      case 'cards':  return <CardsTemplate  track={track} bgUrl={bgUrl} pct={pct} />;
      case 'queue':  return <QueueTemplate  track={track} queue={queue} bgUrl={bgUrl} />;
      case 'giant':  return <GiantTemplate  track={track} bgUrl={bgUrl} pct={pct} progress={progress} duration={duration} />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center"
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        exit={{ y: 50 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        onClick={e => e.stopPropagation()}
        className="relative flex w-full max-w-sm flex-col overflow-hidden rounded-t-3xl bg-[#111] sm:rounded-3xl"
        style={{ maxHeight: '96dvh' }}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/5 px-5 py-4">
          <div>
            <h2 className="font-display text-base font-black tracking-tight text-white">Story Studio</h2>
            <p className="text-[11px] text-white/40">Instagram-ready music cards</p>
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full bg-white/8 text-white/60 transition hover:bg-white/12 hover:text-white">
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto">

          {/* Template tabs */}
          <div className="shrink-0 px-4 pt-4">
            <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-white/30">Template</p>
            <div className="grid grid-cols-4 gap-2">
              {TEMPLATES.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTemplate(id)}
                  className={`flex flex-col items-center gap-2 rounded-2xl py-3 transition ${
                    template === id
                      ? 'bg-sp-green/15 ring-1 ring-sp-green'
                      : 'bg-white/5 ring-1 ring-white/5 hover:bg-white/8'
                  }`}
                >
                  <Icon size={18} className={template === id ? 'text-sp-green' : 'text-white/40'} />
                  <span className={`text-[10px] font-bold ${template === id ? 'text-sp-green' : 'text-white/40'}`}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="px-4 pt-4">
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/30">Preview</p>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1.5 text-[11px] font-bold text-white/70 transition hover:bg-white/12 hover:text-white"
              >
                <ImagePlus size={12} />
                {bgUrl ? 'Change photo' : 'Add your photo'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
            </div>

            {/* 9:16 card */}
            <div className="mx-auto overflow-hidden rounded-2xl ring-1 ring-white/8 shadow-2xl"
              style={{ aspectRatio: '9/16', maxHeight: 400 }}>
              <AnimatePresence mode="wait">
                <motion.div key={template}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ width: '100%', height: '100%' }}>
                  {renderCard()}
                </motion.div>
              </AnimatePresence>
            </div>

            <p className="mt-2 text-center text-[10px] text-white/25">
              {bgUrl ? 'Your photo is set as background' : 'Add your photo to appear behind the card'}
            </p>
          </div>

          {/* Track strip */}
          <div className="mx-4 mt-3 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <img src={track.artwork} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">{track.title}</p>
              <p className="truncate text-[11px] text-white/40">{track.artist}</p>
            </div>
            <div className="flex items-end gap-[3px]">
              {[0, 0.15, 0.3].map((d, i) => (
                <motion.div key={i} style={{ width: 3, height: 10, borderRadius: 2, background: '#CF0F47', transformOrigin: 'bottom' }}
                  animate={{ scaleY: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: d }} />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2.5 px-4 pb-6 pt-3">
            <button
              onClick={handleShare}
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-2xl bg-sp-green py-3.5 text-sm font-black text-black shadow-lg shadow-sp-green/20 disabled:opacity-60 transition hover:bg-sp-green-h"
            >
              {saved ? <Check size={15} /> : saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black" /> : <Share2 size={15} />}
              {saved ? 'Shared!' : 'Share Story'}
            </button>
            <button
              onClick={() => { const a = document.createElement('a'); a.href = track.artwork; a.download = `musium-${track.id}.jpg`; a.click(); }}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white/8 py-3.5 text-sm font-bold text-white transition hover:bg-white/12"
            >
              <Download size={15} />
              Save Art
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
