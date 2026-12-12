/**
 * AudioVisualizer — real-time canvas-based visualizer using Web Audio API.
 * Four modes: bars, wave, circle, particles
 */
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { audioEngine } from '../lib/audioEngine';

export type VisualMode = 'bars' | 'wave' | 'circle' | 'particles';

interface Props {
  playing: boolean;
  primaryColor?: string;
  accentColor?: string;
  mode?: VisualMode;
  className?: string;
  height?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
}

export default function AudioVisualizer({
  playing,
  primaryColor = '#CF0F47',
  accentColor = '#FF0B55',
  mode = 'bars',
  className = '',
  height = 120,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const [currentMode, setCurrentMode] = useState<VisualMode>(mode);

  useEffect(() => {
    setCurrentMode(mode);
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Parse colors to rgb
    const hexToRgb = (hex: string) => {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return { r, g, b };
    };

    const primary = hexToRgb(primaryColor);
    const accent = hexToRgb(accentColor);

    const draw = () => {
      rafRef.current = requestAnimationFrame(draw);

      const W = canvas.width;
      const H = canvas.height;

      ctx.clearRect(0, 0, W, H);

      const freqData = audioEngine.getFrequencyData();
      const timeData = audioEngine.getTimeDomainData();

      if (currentMode === 'bars') {
        drawBars(ctx, freqData, W, H, primary, accent);
      } else if (currentMode === 'wave') {
        drawWave(ctx, timeData, W, H, primary, accent);
      } else if (currentMode === 'circle') {
        drawCircle(ctx, freqData, W, H, primary, accent);
      } else if (currentMode === 'particles') {
        drawParticles(ctx, freqData, W, H, primary, accent);
      }
    };

    // Resize observer
    const ro = new ResizeObserver(() => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    });
    ro.observe(canvas);
    canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
    };
  }, [currentMode, primaryColor, accentColor]);

  /* ── Bar visualizer ─────────────────────────────────── */
  function drawBars(
    ctx: CanvasRenderingContext2D,
    data: Uint8Array,
    W: number,
    H: number,
    primary: { r: number; g: number; b: number },
    accent: { r: number; g: number; b: number }
  ) {
    const dpr = window.devicePixelRatio || 1;
    const w = W / dpr;
    const h = H / dpr;

    const count = 64;
    const step = Math.floor(data.length / count);
    const barW = (w / count) * 0.7;
    const gap = (w / count) * 0.3;

    for (let i = 0; i < count; i++) {
      const value = data[i * step] / 255;
      const barH = Math.max(2, value * h * 0.9);
      const x = i * (barW + gap);
      const y = h - barH;

      // Gradient per bar
      const t = i / count;
      const r = Math.round(primary.r + (accent.r - primary.r) * t);
      const g = Math.round(primary.g + (accent.g - primary.g) * t);
      const b = Math.round(primary.b + (accent.b - primary.b) * t);

      const gradient = ctx.createLinearGradient(x, y, x, h);
      gradient.addColorStop(0, `rgba(${r},${g},${b},0.9)`);
      gradient.addColorStop(1, `rgba(${r},${g},${b},0.2)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 2);
      ctx.fill();

      // Glow
      ctx.shadowBlur = value * 12;
      ctx.shadowColor = `rgba(${r},${g},${b},0.6)`;
    }
    ctx.shadowBlur = 0;
  }

  /* ── Waveform visualizer ────────────────────────────── */
  function drawWave(
    ctx: CanvasRenderingContext2D,
    data: Uint8Array,
    W: number,
    H: number,
    primary: { r: number; g: number; b: number },
    _accent: { r: number; g: number; b: number }
  ) {
    const dpr = window.devicePixelRatio || 1;
    const w = W / dpr;
    const h = H / dpr;

    const sliceWidth = w / data.length;
    let x = 0;

    // Gradient along width
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, `rgba(${primary.r},${primary.g},${primary.b},0.4)`);
    gradient.addColorStop(0.5, `rgba(${primary.r},${primary.g},${primary.b},1)`);
    gradient.addColorStop(1, `rgba(${primary.r},${primary.g},${primary.b},0.4)`);

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = gradient;
    ctx.shadowBlur = 10;
    ctx.shadowColor = `rgba(${primary.r},${primary.g},${primary.b},0.5)`;

    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
      const v = data[i] / 128.0;
      const y = (v * h) / 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      x += sliceWidth;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  /* ── Circle visualizer ──────────────────────────────── */
  function drawCircle(
    ctx: CanvasRenderingContext2D,
    data: Uint8Array,
    W: number,
    H: number,
    primary: { r: number; g: number; b: number },
    accent: { r: number; g: number; b: number }
  ) {
    const dpr = window.devicePixelRatio || 1;
    const w = W / dpr;
    const h = H / dpr;

    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.28;

    const count = 128;
    const step = Math.floor(data.length / count);

    for (let i = 0; i < count; i++) {
      const value = data[i * step] / 255;
      const angle = (i / count) * Math.PI * 2;
      const len = radius * 0.3 * value;

      const x1 = cx + Math.cos(angle) * radius;
      const y1 = cy + Math.sin(angle) * radius;
      const x2 = cx + Math.cos(angle) * (radius + len);
      const y2 = cy + Math.sin(angle) * (radius + len);

      const t = i / count;
      const r = Math.round(primary.r + (accent.r - primary.r) * t);
      const g = Math.round(primary.g + (accent.g - primary.g) * t);
      const b = Math.round(primary.b + (accent.b - primary.b) * t);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `rgba(${r},${g},${b},${0.4 + value * 0.6})`;
      ctx.lineWidth = 1.5 + value * 2;
      ctx.shadowBlur = value * 10;
      ctx.shadowColor = `rgba(${r},${g},${b},0.5)`;
      ctx.stroke();
    }

    // Centre circle
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${primary.r},${primary.g},${primary.b},0.2)`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  /* ── Particle visualizer ────────────────────────────── */
  function drawParticles(
    ctx: CanvasRenderingContext2D,
    data: Uint8Array,
    W: number,
    H: number,
    primary: { r: number; g: number; b: number },
    accent: { r: number; g: number; b: number }
  ) {
    const dpr = window.devicePixelRatio || 1;
    const w = W / dpr;
    const h = H / dpr;

    // Spawn particles based on bass energy
    const bass = data.slice(0, 8).reduce((s, v) => s + v, 0) / (8 * 255);
    if (bass > 0.3 && particlesRef.current.length < 120 && playing) {
      const count = Math.floor(bass * 5);
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: w / 2 + (Math.random() - 0.5) * w * 0.6,
          y: h + 5,
          vx: (Math.random() - 0.5) * 2,
          vy: -(1 + Math.random() * bass * 4),
          life: 0,
          maxLife: 40 + Math.random() * 60,
          size: 2 + Math.random() * bass * 6,
          hue: Math.random(),
        });
      }
    }

    // Update + draw particles
    particlesRef.current = particlesRef.current.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.life++;

      const lifeRatio = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - lifeRatio);
      const r = Math.round(primary.r + (accent.r - primary.r) * p.hue);
      const g = Math.round(primary.g + (accent.g - primary.g) * p.hue);
      const b = Math.round(primary.b + (accent.b - primary.b) * p.hue);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 - lifeRatio * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.shadowBlur = p.size * 3;
      ctx.shadowColor = `rgba(${r},${g},${b},${alpha * 0.6})`;
      ctx.fill();

      return p.life < p.maxLife;
    });
    ctx.shadowBlur = 0;
  }

  const modes: { key: VisualMode; label: string }[] = [
    { key: 'bars', label: '▐▐' },
    { key: 'wave', label: '〜' },
    { key: 'circle', label: '◎' },
    { key: 'particles', label: '✦' },
  ];

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full"
        style={{ height }}
      />
      {/* Mode switcher */}
      <div className="absolute bottom-1 right-2 flex gap-1">
        {modes.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setCurrentMode(key)}
            className={`rounded px-1.5 py-0.5 text-[10px] font-black transition ${
              currentMode === key
                ? 'bg-white/20 text-white'
                : 'text-white/30 hover:text-white/70'
            }`}
            title={key}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
