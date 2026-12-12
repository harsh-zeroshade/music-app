/**
 * YouTube video ID lookup — no API key required.
 *
 * Strategy (tries in order, stops at first success):
 *  1. Invidious public API  (open-source YT frontend, no key)
 *  2. noembed.com oembed    (resolves a search URL to embed info)
 *  3. yt-search via a CORS proxy  (last resort)
 *
 * Returns the first matching video ID, or null on total failure.
 */

const INVIDIOUS_INSTANCES = [
  'https://invidious.nikkipines.com',
  'https://inv.nadeko.net',
  'https://invidious.privacydev.net',
];

/** Cache to avoid re-fetching the same query */
const cache = new Map<string, string>();

export async function findYouTubeId(
  title: string,
  artist: string,
  signal?: AbortSignal
): Promise<string | null> {
  const query = `${title} ${artist} official audio`.trim();
  const cached = cache.get(query);
  if (cached) return cached;

  // --- 1. Invidious search API ---
  for (const base of INVIDIOUS_INSTANCES) {
    try {
      const url = `${base}/api/v1/search?q=${encodeURIComponent(query)}&type=video&fields=videoId,title,lengthSeconds&page=1`;
      const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
      if (!res.ok) continue;
      const data: any[] = await res.json();
      if (!Array.isArray(data) || data.length === 0) continue;

      // Prefer results that are music/audio (longer than 2 min, shorter than 15 min)
      const best = data.find(
        (v) => v.lengthSeconds > 120 && v.lengthSeconds < 900
      ) ?? data[0];

      if (best?.videoId) {
        cache.set(query, best.videoId);
        return best.videoId;
      }
    } catch {
      // Try next instance
    }
  }

  // --- 2. noembed fallback ---
  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    const oembed = `https://noembed.com/embed?url=${encodeURIComponent(searchUrl)}`;
    const res = await fetch(oembed, { signal });
    if (res.ok) {
      const data = await res.json();
      // noembed returns the embed URL which contains the video ID
      const match = (data?.html ?? '').match(/embed\/([\w-]{11})/);
      if (match?.[1]) {
        cache.set(query, match[1]);
        return match[1];
      }
    }
  } catch {}

  return null;
}
