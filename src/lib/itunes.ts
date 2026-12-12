import type { Track } from './types';

export interface SearchOpts {
  country?: string;
  limit?: number;
  /** Term retried against the global (US) catalog when too few results come back. */
  fallback?: string;
}

interface RawTrack {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  primaryGenreName?: string;
  trackExplicitness?: string;
}

async function fetchItunes(term: string, country: string, limit: number): Promise<Track[]> {
  const params = new URLSearchParams({
    term,
    media: 'music',
    entity: 'song',
    limit: String(limit),
    country,
  });
  const res = await fetch(`https://itunes.apple.com/search?${params.toString()}`);
  if (!res.ok) throw new Error(`Music search failed (${res.status})`);
  const json = await res.json();
  const seen = new Set<number>();
  const seenName = new Set<string>();
  const out: Track[] = [];
  for (const r of (json.results ?? []) as RawTrack[]) {
    if (!r.trackId || !r.previewUrl || seen.has(r.trackId)) continue;
    const nameKey = `${(r.trackName ?? '').toLowerCase()}|${(r.artistName ?? '').toLowerCase()}`;
    if (seenName.has(nameKey)) continue;
    seen.add(r.trackId);
    seenName.add(nameKey);
    out.push({
      id: r.trackId,
      title: r.trackName ?? 'Unknown',
      artist: r.artistName ?? 'Unknown artist',
      album: r.collectionName ?? '',
      artwork: (r.artworkUrl100 ?? '').replace('100x100', '400x400'),
      preview: r.previewUrl,
      durationMs: r.trackTimeMillis ?? 0,
      genre: r.primaryGenreName ?? '',
      explicit: r.trackExplicitness === 'explicit',
      country,
    });
  }
  return out;
}

/**
 * Search the iTunes catalog (free, no key). Covers Bollywood (IN),
 * Hollywood/Global (US) and Pakistani (PK) storefronts. If the PK
 * storefront returns nothing we retry against the global catalog.
 */
export async function searchMusic(term: string, opts: SearchOpts = {}): Promise<Track[]> {
  const country = opts.country ?? 'US';
  const limit = opts.limit ?? 30;
  let rows = await fetchItunes(term, country, limit);
  // Small storefronts (e.g. Pakistan) have thin catalogs — fall back gracefully.
  if (rows.length < 4) {
    const fb = opts.fallback ?? (country === 'PK' ? `${term} pakistani` : undefined);
    if (fb) {
      const alt = await fetchItunes(fb, 'US', limit);
      if (alt.length > rows.length) rows = alt;
    }
  }
  return rows;
}

export const CATEGORIES = {
  bollywood: {
    label: 'Bollywood',
    code: 'IN',
    country: 'IN',
    tone: 'bg-[#a34a2a]',
    tagline: 'Hindi hits & classics',
  },
  hollywood: {
    label: 'Hollywood',
    code: 'US',
    country: 'US',
    tone: 'bg-[#5c4930]',
    tagline: 'Global pop & charts',
  },
  pakistani: {
    label: 'Pakistani',
    code: 'PK',
    country: 'PK',
    tone: 'bg-[#2f5d50]',
    tagline: 'Coke Studio & more',
  },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
