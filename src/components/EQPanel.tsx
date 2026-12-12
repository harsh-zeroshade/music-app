/**
 * EQPanel — 8-band equalizer with presets + playback speed
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Zap } from 'lucide-react';
import { audioEngine, EQ_PRESETS, DEFAULT_EQ_BANDS } from '../lib/audioEngine';

interface Props {
  onClose?: () => void;
}

export default function EQPanel({ onClose }: Props) {
  const [bands, setBands] = useState(() => audioEngine.getBands());
  const [activePreset, setActivePreset] = useState<string>('Flat');
  const [speed, setSpeed] = useState(1);

  const presets = Object.keys(EQ_PRESETS);
  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  const applyPreset = (name: string) => {
    audioEngine.applyPreset(name);
    setBands(audioEngine.getBands());
    setActivePreset(name);
  };

  const handleBand = (i: number, value: number) => {
    audioEngine.setBand(i, value);
    setBands((prev) => prev.map((b, idx) => idx === i ? { ...b, value } : b));
    setActivePreset('Custom');
  };

  const handleReset = () => applyPreset('Flat');

  const handleSpeed = (rate: number) => {
    setSpeed(rate);
    audioEngine.setPlaybackRate(rate);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      className="rounded-2xl bg-sp-800/95 p-5 backdrop-blur-xl ring-1 ring-white/5"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-sm font-black uppercase tracking-widest text-white">Equalizer</h3>
        <button onClick={handleReset} className="flex items-center gap-1 rounded-full bg-sp-700 px-3 py-1 text-xs font-bold text-sp-sub transition hover:text-white">
          <RotateCcw size={11} /> Reset
        </button>
      </div>

      {/* Preset chips */}
      <div className="mb-5 flex flex-wrap gap-1.5">
        {presets.map((name) => (
          <button
            key={name}
            onClick={() => applyPreset(name)}
            className={`rounded-full px-3 py-1 text-xs font-black transition ${
              activePreset === name
                ? 'bg-sp-green text-black'
                : 'bg-sp-700 text-sp-sub hover:bg-sp-600 hover:text-white'
            }`}
          >
            {name}
          </button>
        ))}
        {activePreset === 'Custom' && (
          <span className="rounded-full bg-sp-green/20 px-3 py-1 text-xs font-black text-sp-green ring-1 ring-sp-green/30">
            Custom
          </span>
        )}
      </div>

      {/* Band sliders */}
      <div className="flex items-end justify-between gap-1">
        {bands.map((band, i) => (
          <div key={band.frequency} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[9px] font-bold tabular-nums text-sp-sub">
              {band.value > 0 ? '+' : ''}{band.value}
            </span>
            <div className="relative flex h-24 items-center justify-center">
              <input
                type="range"
                min={-12}
                max={12}
                step={1}
                value={band.value}
                onChange={(e) => handleBand(i, Number(e.target.value))}
                className="h-24 w-3 cursor-pointer appearance-none"
                style={{
                  writingMode: 'vertical-lr',
                  direction: 'rtl',
                  accentColor: '#CF0F47',
                }}
                aria-label={`${band.label}Hz`}
              />
            </div>
            <span className="text-[9px] font-bold text-sp-muted">{band.label}</span>
          </div>
        ))}
      </div>

      {/* Speed control */}
      <div className="mt-5 border-t border-sp-700 pt-4">
        <div className="mb-2.5 flex items-center gap-2">
          <Zap size={13} className="text-sp-green" />
          <span className="text-xs font-black text-white">Playback Speed</span>
        </div>
        <div className="flex gap-2">
          {speeds.map((s) => (
            <button
              key={s}
              onClick={() => handleSpeed(s)}
              className={`flex-1 rounded-full py-1.5 text-xs font-black transition ${
                speed === s
                  ? 'bg-sp-green text-black'
                  : 'bg-sp-700 text-sp-sub hover:bg-sp-600 hover:text-white'
              }`}
            >
              {s}×
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
