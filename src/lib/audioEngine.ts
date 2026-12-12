/**
 * AudioEngine — connects to any HTMLAudioElement or by tapping system audio,
 * exposes analyser data for visualizer and EQ nodes.
 *
 * We build a Web Audio API graph:
 *   Source (MediaElementSource) → EQ filters → GainNode → Analyser → Destination
 */

export interface EQBand {
  label: string;
  frequency: number;
  value: number; // -12 to +12 dB
}

export const DEFAULT_EQ_BANDS: EQBand[] = [
  { label: '60',   frequency: 60,   value: 0 },
  { label: '170',  frequency: 170,  value: 0 },
  { label: '310',  frequency: 310,  value: 0 },
  { label: '600',  frequency: 600,  value: 0 },
  { label: '1K',   frequency: 1000, value: 0 },
  { label: '3K',   frequency: 3000, value: 0 },
  { label: '6K',   frequency: 6000, value: 0 },
  { label: '12K',  frequency: 12000, value: 0 },
];

export const EQ_PRESETS: Record<string, number[]> = {
  Flat:       [ 0,  0,  0,  0,  0,  0,  0,  0],
  Bass:       [ 8,  6,  4,  0,  0, -2, -2, -2],
  Treble:     [-2, -2,  0,  0,  2,  4,  6,  8],
  Vocal:      [-2, -2,  0,  4,  6,  4,  0, -2],
  Electronic: [ 6,  4,  0, -2,  0,  4,  6,  6],
  Classical:  [ 4,  2,  0,  0,  0,  0,  2,  4],
  'Hip-Hop':  [ 8,  6,  2,  0, -2,  0,  2,  2],
  Bollywood:  [ 4,  2,  2,  0,  2,  4,  2,  0],
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private connectedElement: HTMLMediaElement | null = null;
  private animFrameId: number | null = null;

  private playbackRate = 1;
  private bands: EQBand[] = DEFAULT_EQ_BANDS.map((b) => ({ ...b }));

  /**
   * Connect to an HTMLAudioElement.
   * Safe to call multiple times with the same element.
   */
  connect(element: HTMLMediaElement) {
    if (this.connectedElement === element) return;

    // Resume or create context
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Disconnect old source
    this.disconnect();

    try {
      this.connectedElement = element;
      this.source = this.ctx.createMediaElementSource(element);

      // EQ filter chain
      this.eqFilters = this.bands.map((band) => {
        const filter = this.ctx!.createBiquadFilter();
        filter.type = 'peaking';
        filter.frequency.value = band.frequency;
        filter.gain.value = band.value;
        filter.Q.value = 1.4;
        return filter;
      });

      // Gain
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = 1;

      // Analyser
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;

      // Chain: source → eq[0] → eq[1] → … → gain → analyser → dest
      let node: AudioNode = this.source;
      for (const f of this.eqFilters) {
        node.connect(f);
        node = f;
      }
      node.connect(this.gainNode);
      this.gainNode.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    } catch (err) {
      console.warn('AudioEngine connect error:', err);
    }
  }

  disconnect() {
    try {
      this.source?.disconnect();
      for (const f of this.eqFilters) f.disconnect();
      this.gainNode?.disconnect();
      this.analyser?.disconnect();
    } catch {}
    this.source = null;
    this.eqFilters = [];
    this.gainNode = null;
    this.connectedElement = null;
  }

  /* ── Analyser data ────────────────────────────────────── */

  getFrequencyData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(128).fill(0);
    const buf = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(buf);
    return buf;
  }

  getTimeDomainData(): Uint8Array {
    if (!this.analyser) return new Uint8Array(128).fill(128);
    const buf = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(buf);
    return buf;
  }

  get fftSize(): number {
    return this.analyser?.frequencyBinCount ?? 128;
  }

  /* ── EQ ───────────────────────────────────────────────── */

  setBand(index: number, gain: number) {
    this.bands[index].value = gain;
    if (this.eqFilters[index]) {
      this.eqFilters[index].gain.value = gain;
    }
  }

  applyPreset(preset: string) {
    const values = EQ_PRESETS[preset];
    if (!values) return;
    values.forEach((v, i) => this.setBand(i, v));
  }

  getBands(): EQBand[] {
    return this.bands.map((b) => ({ ...b }));
  }

  /* ── Playback Rate ────────────────────────────────────── */

  setPlaybackRate(rate: number) {
    this.playbackRate = rate;
    if (this.connectedElement) {
      this.connectedElement.playbackRate = rate;
    }
  }

  getPlaybackRate(): number {
    return this.playbackRate;
  }

  /* ── Resume context (required by browsers) ───────────── */

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }
}

// Singleton so only one audio graph is ever created
export const audioEngine = new AudioEngine();
