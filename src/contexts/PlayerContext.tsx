import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Track } from '../lib/types';
import { loadYouTubeAPI } from '../lib/youtube';
import { findYouTubeId } from '../lib/ytSearch';
import { apiFetch } from '../lib/api';
import { useToast } from './ToastContext';
import { useStreak } from './StreakContext';

interface PlayerContextValue {
  current: Track | null;
  queue: Track[];
  index: number;
  playing: boolean;
  buffering: boolean;
  previewMode: boolean;
  progress: number;
  duration: number;
  volume: number;
  expanded: boolean;
  playTrack: (track: Track, queue?: Track[]) => void;
  playAt: (i: number) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  changeVolume: (v: number) => void;
  setExpanded: (v: boolean) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function usePlayer(): PlayerContextValue {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}

/** Waits until the persistent #yt-stage element is mounted before YT replaces it. */
function waitForElement(id: string, timeout = 4000): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const found = document.getElementById(id);
    if (found) return resolve(found);
    const start = Date.now();
    const timer = window.setInterval(() => {
      const el = document.getElementById(id);
      if (el) {
        window.clearInterval(timer);
        resolve(el);
      } else if (Date.now() - start > timeout) {
        window.clearInterval(timer);
        resolve(null);
      }
    }, 60);
  });
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const { recordPlay } = useStreak();
  const [current, setCurrent] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [expanded, setExpanded] = useState(false);

  const playerRef = useRef<any>(null);
  const creatingRef = useRef<Promise<any> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const modeRef = useRef<'yt' | 'preview'>('yt');
  const watchdogRef = useRef<number | null>(null);
  const confirmedRef = useRef(false);

  const stateRef = useRef({
    queue: [] as Track[],
    index: 0,
    playing: false,
    volume: 80,
    current: null as Track | null,
  });
  stateRef.current.queue = queue;
  stateRef.current.index = index;
  stateRef.current.playing = playing;
  stateRef.current.volume = volume;
  stateRef.current.current = current;

  const stateChangeRef = useRef<(e: any) => void>(() => {});
  const errorRef = useRef<(e: any) => void>(() => {});
  const nextRef = useRef<() => void>(() => {});

  const clearWatchdog = () => {
    if (watchdogRef.current) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  };

  const stopPreviewAudio = () => {
    const a = audioRef.current;
    if (a) {
      try {
        a.pause();
        a.removeAttribute('src');
        a.load();
      } catch {
        /* noop */
      }
    }
  };

  /** Guaranteed-audio fallback: plays the iTunes 30s clip through HTML5 audio. */
  const startPreview = useCallback((track: Track, notify = false) => {
    try {
      playerRef.current?.stopVideo?.();
    } catch {
      /* noop */
    }
    clearWatchdog();
    if (!audioRef.current) {
      const a = new Audio();
      a.preload = 'auto';
      a.onended = () => nextRef.current();
      audioRef.current = a;
    }
    const a = audioRef.current;
    modeRef.current = 'preview';
    setPreviewMode(true);
    setBuffering(true);
    setDuration(30);
    setProgress(0);
    a.src = track.preview;
    a.volume = stateRef.current.volume / 100;
    a.play()
      .then(() => {
        setPlaying(true);
        setBuffering(false);
        if (notify) toast('Playing a 30-second preview', 'info');
      })
      .catch(() => {
        setPlaying(false);
        setBuffering(false);
      });
  }, [toast]);

  const ensurePlayer = useCallback(async () => {
    if (playerRef.current) return playerRef.current;
    if (creatingRef.current) return creatingRef.current;
    creatingRef.current = (async () => {
      try {
        const YT = await loadYouTubeAPI();
        const el = await waitForElement('yt-stage');
        if (!el) throw new Error('Player stage not mounted');
        await new Promise<void>((resolve) => {
          playerRef.current = new YT.Player('yt-stage', {
            width: '100%',
            height: '100%',
            playerVars: {
              autoplay: 1,
              controls: 0,
              rel: 0,
              playsinline: 1,
              modestbranding: 1,
              iv_load_policy: 3,
              fs: 0,
              disablekb: 1,
            },
            events: {
              onReady: () => resolve(),
              onStateChange: (e: any) => stateChangeRef.current(e),
              onError: (e: any) => errorRef.current(e),
            },
          });
        });
        try {
          playerRef.current.setVolume(stateRef.current.volume);
        } catch {
          /* noop */
        }
        return playerRef.current;
      } catch (err) {
        creatingRef.current = null; // allow a retry on the next play
        throw err;
      }
    })();
    return creatingRef.current;
  }, []);

  const startTrack = useCallback(
    async (track: Track, i: number) => {
      setCurrent(track);
      setIndex(i);
      setBuffering(true);
      setPlaying(true);
      setProgress(0);
      setDuration(Math.max(1, Math.round((track.durationMs || 0) / 1000)));
      // Record streak/badge progress every time a new track starts
      recordPlay();
      stopPreviewAudio();
      setPreviewMode(false);
      modeRef.current = 'yt';
      confirmedRef.current = false;
      try {
        const p = await ensurePlayer();
        // Full-song playback: search YouTube for the video ID, then load it.
        // This replaces the old `loadPlaylist` search method which no longer works.
        const videoId = await findYouTubeId(track.title, track.artist);
        if (videoId) {
          p.loadVideoById(videoId);
          clearWatchdog();
          // Shorter watchdog since we now have a direct video ID
          watchdogRef.current = window.setTimeout(() => {
            if (
              modeRef.current === 'yt' &&
              !confirmedRef.current &&
              stateRef.current.current?.id === track.id
            ) {
              startPreview(track, true);
            }
          }, 8000);
        } else {
          // No video ID found — straight to preview
          throw new Error('No YouTube video found');
        }
      } catch {
        startPreview(track, true);
      }
      // Record recently played (silently ignored when signed out).
      apiFetch('/api/library', { method: 'POST', body: { kind: 'recent', track } }).catch(() => {});
    },
    [ensurePlayer, startPreview, recordPlay]
  );

  const playTrack = useCallback(
    (track: Track, q?: Track[]) => {
      const list = q && q.length ? q : [track];
      const i = Math.max(0, list.findIndex((t) => t.id === track.id));
      setQueue(list);
      startTrack(track, i);
    },
    [startTrack]
  );

  const next = useCallback(() => {
    const { queue: q, index: i } = stateRef.current;
    if (!q.length) return;
    if (i + 1 >= q.length) {
      setPlaying(false);
      return;
    }
    startTrack(q[i + 1], i + 1);
  }, [startTrack]);
  nextRef.current = next;

  const prev = useCallback(() => {
    const { queue: q, index: i } = stateRef.current;
    if (!q.length) return;

    const gt = (): number => {
      try {
        if (modeRef.current === 'preview') return audioRef.current?.currentTime ?? 0;
        return playerRef.current?.getCurrentTime?.() ?? 0;
      } catch {
        return 0;
      }
    };
    const restart = () => {
      try {
        if (modeRef.current === 'preview' && audioRef.current) audioRef.current.currentTime = 0;
        else playerRef.current?.seekTo?.(0, true);
      } catch {
        /* noop */
      }
      setProgress(0);
    };

    if (gt() > 4) {
      restart();
      return;
    }
    if (i - 1 < 0) {
      restart();
      return;
    }
    startTrack(q[i - 1], i - 1);
  }, [startTrack]);

  const playAt = useCallback(
    (i: number) => {
      const q = stateRef.current.queue;
      if (i < 0 || i >= q.length) return;
      startTrack(q[i], i);
    },
    [startTrack]
  );

  const togglePlay = useCallback(() => {
    if (modeRef.current === 'preview') {
      const a = audioRef.current;
      if (!a) return;
      if (a.paused) {
        a.play().catch(() => {});
        setPlaying(true);
      } else {
        a.pause();
        setPlaying(false);
      }
      return;
    }
    const p = playerRef.current;
    if (!p) return;
    try {
      if (stateRef.current.playing) p.pauseVideo();
      else p.playVideo();
    } catch {
      /* noop */
    }
  }, []);

  const seek = useCallback((t: number) => {
    setProgress(t);
    try {
      if (modeRef.current === 'preview' && audioRef.current) audioRef.current.currentTime = t;
      else playerRef.current?.seekTo?.(t, true);
    } catch {
      /* noop */
    }
  }, []);

  const changeVolume = useCallback((v: number) => {
    setVolume(v);
    try {
      if (audioRef.current) audioRef.current.volume = v / 100;
      playerRef.current?.setVolume?.(v);
    } catch {
      /* noop */
    }
  }, []);

  stateChangeRef.current = (e: any) => {
    const p = playerRef.current;
    if (e.data === 1) {
      confirmedRef.current = true;
      clearWatchdog();
      stopPreviewAudio();
      setPreviewMode(false);
      setPlaying(true);
      setBuffering(false);
      try {
        const d = p?.getDuration?.();
        if (d && d > 0) setDuration(d);
      } catch {
        /* noop */
      }
    } else if (e.data === 2) {
      setPlaying(false);
    } else if (e.data === 3) {
      setBuffering(true);
    } else if (e.data === 0) {
      nextRef.current();
    }
  };

  errorRef.current = (e: any) => {
    const code = e?.data;
    setBuffering(false);
    const track = stateRef.current.current;
    if (!track) return;
    if (code === 100 || code === 101 || code === 150) {
      toast('Full video is restricted — playing a preview', 'info');
      startPreview(track);
    } else if (code === 5 || code === 2) {
      startPreview(track);
    }
  };

  // Progress polling (handles both YouTube and preview modes)
  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      if (modeRef.current === 'preview') {
        const a = audioRef.current;
        if (a) {
          setProgress(a.currentTime || 0);
          if (a.duration && Number.isFinite(a.duration)) setDuration(a.duration);
        }
        return;
      }
      const p = playerRef.current;
      try {
        if (p && typeof p.getCurrentTime === 'function') {
          setProgress(p.getCurrentTime() || 0);
          const d = p.getDuration?.();
          if (d && d > 0) setDuration(d);
        }
      } catch {
        /* noop */
      }
    }, 500);
    return () => window.clearInterval(t);
  }, [playing]);

  // Media Session (lock-screen controls on mobile)
  useEffect(() => {
    if (!current || typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current.title,
        artist: current.artist,
        album: current.album,
        artwork: current.artwork
          ? [{ src: current.artwork, sizes: '400x400', type: 'image/jpeg' }]
          : [],
      });
      navigator.mediaSession.setActionHandler('play', () => togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => togglePlay());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextRef.current());
      navigator.mediaSession.setActionHandler('previoustrack', () => prev());
    } catch {
      /* noop */
    }
  }, [current, prev, togglePlay]);

  return (
    <PlayerContext.Provider
      value={{
        current,
        queue,
        index,
        playing,
        buffering,
        previewMode,
        progress,
        duration,
        volume,
        expanded,
        playTrack,
        playAt,
        togglePlay,
        next,
        prev,
        seek,
        changeVolume,
        setExpanded,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
