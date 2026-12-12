export interface Track {
  id: number;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  preview: string;
  durationMs: number;
  genre: string;
  explicit: boolean;
  country: string;
}

export interface LibRow {
  id: number;
  user_id: string;
  kind: 'like' | 'download' | 'recent';
  track_id: number;
  track: Track;
  created_at: string;
}
