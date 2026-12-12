import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, Compass, Download, FileDown, Heart, Play } from 'lucide-react';
import type { LibRow, Track } from '../lib/types';
import { apiFetch } from '../lib/api';
import { downloadAudioFile } from '../lib/download';
import { useAuth } from '../contexts/AuthContext';
import { useLibrary } from '../contexts/LibraryContext';
import { usePlayer } from '../contexts/PlayerContext';
import { useToast } from '../contexts/ToastContext';
import TrackRow from '../components/TrackRow';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';

type Tab = 'liked' | 'downloads' | 'recent';

const TABS: { key: Tab; label: string; icon: typeof Heart }[] = [
  { key: 'liked', label: 'Liked', icon: Heart },
  { key: 'downloads', label: 'Downloads', icon: Download },
  { key: 'recent', label: 'Recent', icon: Clock3 },
];

export default function Library() {
  const [tab, setTab] = useState<Tab>('liked');
  const { user } = useAuth();
  const { likes, downloads, loading, toggleLike, removeDownload, saveDownload } = useLibrary();
  const { playTrack } = usePlayer();
  const { toast } = useToast();

  const [recent, setRecent] = useState<Track[]>([]);
  const [recentLoading, setRecentLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setRecentLoading(true);
    apiFetch<LibRow[]>('/api/library?type=recent')
      .then((rows) => {
        if (alive) setRecent(rows.map((r) => r.track));
      })
      .catch(() => {
        if (alive) setRecent([]);
      })
      .finally(() => {
        if (alive) setRecentLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [user]);

  const list = tab === 'liked' ? likes : tab === 'downloads' ? downloads : recent;
  const busy = tab === 'recent' ? recentLoading : loading;

  const playAll = () => {
    if (!list.length) return;
    playTrack(list[0], list);
  };

  const downloadFileAgain = async (track: Track) => {
    const ok = await downloadAudioFile(track);
    toast(
      ok ? 'Downloading audio file…' : 'File download was blocked — the song stays in your shelf',
      ok ? 'success' : 'info'
    );
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-white">Your Library</h1>
          <p className="mt-1 text-sm text-sp-sub">
            {likes.length} liked · {downloads.length} downloaded
          </p>
        </div>
        {list.length > 0 && !busy && (
          <button
            onClick={playAll}
            className="flex shrink-0 items-center gap-2 rounded-full bg-sp-green px-5 py-2.5 text-sm font-black text-black transition hover:bg-sp-green-h active:scale-95"
          >
            <Play size={15} fill="currentColor" /> Play all
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="mt-5 flex gap-2 rounded-xl bg-sp-800 p-1.5">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
              tab === key
                ? 'bg-sp-green text-black'
                : 'text-sp-sub hover:text-white'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="mt-5">
        {busy ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-7 w-7" />
          </div>
        ) : list.length === 0 ? (
          tab === 'liked' ? (
            <EmptyState
              icon={Heart}
              title="Songs you like will appear here"
              body="Tap the heart on any song to save it to your Liked collection."
              action={
                <Link
                  to="/search"
                  className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
                >
                  <Compass size={15} /> Find music
                </Link>
              }
            />
          ) : tab === 'downloads' ? (
            <EmptyState
              icon={Download}
              title="No downloads yet"
              body="Tap the download icon on any song to keep it in your offline shelf."
              action={
                <Link
                  to="/search"
                  className="flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/15"
                >
                  <Compass size={15} /> Find music
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={Clock3}
              title="Nothing played yet"
              body="Songs you play will show up here so you can jump back in."
            />
          )
        ) : (
          <div className="space-y-1">
            {list.map((t, i) => (
              <TrackRow
                key={`${tab}-${t.id}-${i}`}
                track={t}
                queue={list}
                onRemove={
                  tab === 'liked'
                    ? async () => {
                        await toggleLike(t);
                        toast('Removed from Liked Songs', 'success');
                      }
                    : tab === 'downloads'
                      ? () => removeDownload(t.id)
                      : undefined
                }
                trailing={
                  tab === 'downloads' ? (
                    <button
                      onClick={() => downloadFileAgain(t)}
                      className="rounded-full p-2 text-sp-muted transition hover:bg-sp-700 hover:text-white"
                      aria-label="Download file"
                      title="Download audio file"
                    >
                      <FileDown size={16} />
                    </button>
                  ) : undefined
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
