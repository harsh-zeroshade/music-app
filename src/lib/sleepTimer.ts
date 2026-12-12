/**
 * Sleep timer — fade out and pause after a set duration
 */

type TimerCallback = () => void;

class SleepTimer {
  private timerId: number | null = null;
  private startedAt: number | null = null;
  private durationMs: number | null = null;
  private cb: TimerCallback | null = null;
  private fadeInterval: number | null = null;

  start(minutes: number, onStop: TimerCallback) {
    this.clear();
    this.durationMs = minutes * 60 * 1000;
    this.startedAt = Date.now();
    this.cb = onStop;

    this.timerId = window.setTimeout(() => {
      onStop();
      this.clear();
    }, this.durationMs);
  }

  clear() {
    if (this.timerId) { window.clearTimeout(this.timerId); this.timerId = null; }
    if (this.fadeInterval) { window.clearInterval(this.fadeInterval); this.fadeInterval = null; }
    this.startedAt = null;
    this.durationMs = null;
    this.cb = null;
  }

  get active() { return this.timerId !== null; }

  get remainingMs(): number {
    if (!this.startedAt || !this.durationMs) return 0;
    return Math.max(0, this.durationMs - (Date.now() - this.startedAt));
  }

  get remainingLabel(): string {
    const ms = this.remainingMs;
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${m}:${s.toString().padStart(2, '0')}`;
  }
}

export const sleepTimer = new SleepTimer();
