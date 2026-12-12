import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { LibRow, Track } from '../lib/types';
import { apiFetch } from '../lib/api';
import { downloadAudioFile } from '../lib/download';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface LibraryValue {
  likes: Track[];
  downloads: Track[];
  likedIds: Set<number>;
  downloadedIds: Set<number>;
  loading: boolean;
  toggleLike: (track: Track) => Promise<boolean>;
  saveDownload: (track: Track) => Promise<boolean>;
  removeDownload: (trackId: number) => Promise<void>;
}

const LibraryContext = createContext<LibraryValue | null>(null);

export function useLibrary(): LibraryValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [likes, setLikes] = useState<Track[]>([]);
  const [downloads, setDownloads] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLikes = useCallback(async () => {
    try {
      const rows = await apiFetch<LibRow[]>('/api/library?type=likes');
      setLikes(rows.map((r) => r.track));
    } catch {
      /* ignore */
    }
  }, []);

  const fetchDownloads = useCallback(async () => {
    try {
      const rows = await apiFetch<LibRow[]>('/api/library?type=downloads');
      setDownloads(rows.map((r) => r.track));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (user) {
      setLoading(true);
      Promise.all([fetchLikes(), fetchDownloads()]).finally(() => setLoading(false));
    } else {
      setLikes([]);
      setDownloads([]);
    }
  }, [user, fetchLikes, fetchDownloads]);

  const likedIds = useMemo(() => new Set(likes.map((t) => t.id)), [likes]);
  const downloadedIds = useMemo(() => new Set(downloads.map((t) => t.id)), [downloads]);

  const toggleLike = useCallback(
    async (track: Track): Promise<boolean> => {
      if (!user) return false;
      try {
        if (likedIds.has(track.id)) {
          await apiFetch(`/api/library?kind=like&trackId=${track.id}`, { method: 'DELETE' });
        } else {
          await apiFetch('/api/library', { method: 'POST', body: { kind: 'like', track } });
        }
        await fetchLikes();
        return true;
      } catch {
        toast('Could not update your library', 'error');
        return true;
      }
    },
    [user, likedIds, fetchLikes, toast]
  );

  const saveDownload = useCallback(
    async (track: Track): Promise<boolean> => {
      if (!user) return false;
      try {
        if (!downloadedIds.has(track.id)) {
          await apiFetch('/api/library', { method: 'POST', body: { kind: 'download', track } });
        }
        const fileOk = await downloadAudioFile(track);
        toast(
          fileOk ? 'Downloading audio file…' : 'Saved to your Downloads shelf',
          'success'
        );
        await fetchDownloads();
        return true;
      } catch {
        toast('Could not save this song', 'error');
        return true;
      }
    },
    [user, downloadedIds, fetchDownloads, toast]
  );

  const removeDownload = useCallback(
    async (trackId: number) => {
      try {
        await apiFetch(`/api/library?kind=download&trackId=${trackId}`, { method: 'DELETE' });
        await fetchDownloads();
      } catch {
        toast('Could not remove this song', 'error');
      }
    },
    [fetchDownloads, toast]
  );

  return (
    <LibraryContext.Provider
      value={{ likes, downloads, likedIds, downloadedIds, loading, toggleLike, saveDownload, removeDownload }}
    >
      {children}
    </LibraryContext.Provider>
  );
}
