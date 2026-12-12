/**
 * Settings page — theme presets, dynamic color mode, audio preferences
 */
import { motion } from 'framer-motion';
import { Check, Palette, RotateCcw, Sparkles } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { PRESET_THEMES, type ThemePreset } from '../lib/colorExtractor';
import { EQ_PRESETS, audioEngine } from '../lib/audioEngine';
import { useState } from 'react';

export default function Settings() {
  const { preset, mode, setPreset, resetToDefault } = useTheme();
  const [activeEq, setActiveEq] = useState('Flat');

  const applyEq = (name: string) => {
    audioEngine.applyPreset(name);
    setActiveEq(name);
  };

  return (
    <div className="mx-auto max-w-2xl pb-10 space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-black text-white">Settings</h1>
        <p className="mt-1 text-sm text-sp-sub">Personalise your Musium experience</p>
      </motion.div>

      {/* Theme Presets */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl bg-sp-800 p-6"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-sp-green/15">
            <Palette size={18} className="text-sp-green" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">Theme</h2>
            <p className="text-xs text-sp-sub">
              {mode === 'auto' ? '✦ Matching album art' : 'Manual preset'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(Object.entries(PRESET_THEMES) as [ThemePreset, typeof PRESET_THEMES[ThemePreset]][]).map(([key, theme]) => (
            <motion.button
              key={key}
              onClick={() => setPreset(key)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`relative overflow-hidden rounded-2xl p-4 text-left transition ${
                preset === key && mode === 'preset'
                  ? 'ring-2 ring-white/60'
                  : 'ring-1 ring-white/5 hover:ring-white/20'
              }`}
              style={{ background: `linear-gradient(135deg, ${theme.primary}40, ${theme.accent}20)` }}
            >
              {/* Color swatch */}
              <div className="mb-3 flex gap-1.5">
                <div className="h-5 w-5 rounded-full shadow-lg" style={{ background: theme.primary }} />
                <div className="h-5 w-5 rounded-full shadow-lg" style={{ background: theme.accent }} />
              </div>

              <p className="text-xs font-black text-white">{theme.emoji} {theme.name}</p>

              {preset === key && mode === 'preset' && (
                <div className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-white">
                  <Check size={12} className="text-black" />
                </div>
              )}
            </motion.button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-xl bg-sp-700/60 px-4 py-3">
            <Sparkles size={15} className="text-sp-green shrink-0" />
            <div>
              <p className="text-xs font-black text-white">Dynamic Color</p>
              <p className="text-[11px] text-sp-sub">Auto-matches album art of the playing song</p>
            </div>
          </div>
          {mode === 'auto' && (
            <button
              onClick={resetToDefault}
              className="flex items-center gap-1.5 rounded-xl bg-sp-700 px-3 py-3 text-xs font-bold text-sp-sub transition hover:text-white"
            >
              <RotateCcw size={12} /> Reset
            </button>
          )}
          {mode === 'preset' && (
            <span className="rounded-xl bg-sp-green/15 px-3 py-3 text-xs font-black text-sp-green">
              Active when playing
            </span>
          )}
        </div>
      </motion.div>

      {/* EQ Presets */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl bg-sp-800 p-6"
      >
        <h2 className="font-display text-lg font-bold text-white mb-1">Equalizer Presets</h2>
        <p className="text-xs text-sp-sub mb-5">Fine-tune audio. Full EQ available in the player.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.keys(EQ_PRESETS).map((name) => (
            <button
              key={name}
              onClick={() => applyEq(name)}
              className={`rounded-xl py-3 text-sm font-black transition ${
                activeEq === name
                  ? 'bg-sp-green text-black'
                  : 'bg-sp-700 text-sp-sub hover:bg-sp-600 hover:text-white'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </motion.div>

      {/* About */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-2xl bg-sp-800 p-6"
      >
        <h2 className="font-display text-lg font-bold text-white mb-4">About Musium</h2>
        <div className="space-y-3 text-sm">
          {[
            ['Version', '2.0.0'],
            ['Platform', 'Web PWA'],
            ['Music Source', 'iTunes API + YouTube'],
            ['Lyrics', 'lyrics.ovh'],
            ['Region', 'South Asia 🌏'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-sp-sub">{k}</span>
              <span className="font-medium text-white">{v}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl bg-sp-green/10 px-4 py-3 ring-1 ring-sp-green/20">
          <p className="text-xs font-black text-sp-green">🎵 Free forever · No ads · No premium required</p>
          <p className="mt-0.5 text-[11px] text-sp-sub">Built for South Asia. Stream unlimited music at no cost.</p>
        </div>
      </motion.div>
    </div>
  );
}
