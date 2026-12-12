import type { Track } from './types';

/**
 * Attempts a real file download of the song's audio clip.
 * Returns false if the browser/CDN blocks the fetch (CORS),
 * in which case the caller keeps the song in the in-app
 * Downloads shelf instead.
 */
export async function downloadAudioFile(track: Track): Promise<boolean> {
  try {
    const res = await fetch(track.preview);
    if (!res.ok) throw new Error('fetch failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${track.title} - ${track.artist} (preview).m4a`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  } catch {
    return false;
  }
}
