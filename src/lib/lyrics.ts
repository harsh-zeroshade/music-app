/**
 * Lyrics API integration
 * Uses lyrics.ovh (free, no auth) with fallback to embedded search
 */

export interface LyricsLine {
  time?: number; // timestamp in seconds (for synced lyrics)
  text: string;
}

export interface Lyrics {
  plain: string;         // Full plain text
  lines: LyricsLine[];   // Parsed lines (synced or unsynced)
  synced: boolean;       // Whether timestamps are available
  source: string;        // API source
}

/**
 * Fetch lyrics for a track from lyrics.ovh
 */
export async function fetchLyrics(artist: string, title: string): Promise<Lyrics | null> {
  try {
    // Clean up artist/title for better matching
    const cleanArtist = artist.split(/[,&(]/)[0].trim();
    const cleanTitle = title
      .replace(/\(.*?\)/g, '') // Remove (feat. xyz)
      .replace(/\[.*?\]/g, '') // Remove [Explicit]
      .split('-')[0]           // Remove "- Topic" etc
      .trim();

    const url = `https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTitle)}`;
    
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (!data.lyrics) return null;

    const plain = data.lyrics.trim();
    
    // Parse into lines
    const lines: LyricsLine[] = plain
      .split('\n')
      .map((line: string) => line.trim())
      .filter(Boolean)
      .map((text: string) => ({ text }));

    return {
      plain,
      lines,
      synced: false,
      source: 'lyrics.ovh',
    };
  } catch (err) {
    console.error('Lyrics fetch failed:', err);
    return null;
  }
}

/**
 * Find the current active line index based on playback progress
 */
export function getCurrentLyricsIndex(lyrics: Lyrics, progress: number): number {
  if (!lyrics.synced) return -1; // No sync available

  let idx = -1;
  for (let i = 0; i < lyrics.lines.length; i++) {
    const line = lyrics.lines[i];
    if (line.time !== undefined && line.time <= progress) {
      idx = i;
    } else {
      break;
    }
  }
  return idx;
}

/**
 * Get a snippet of lyrics around a specific line for sharing
 */
export function getLyricsSnippet(lyrics: Lyrics, centerIndex: number, context = 2): string {
  const start = Math.max(0, centerIndex - context);
  const end = Math.min(lyrics.lines.length, centerIndex + context + 1);
  return lyrics.lines
    .slice(start, end)
    .map((l) => l.text)
    .join('\n');
}
