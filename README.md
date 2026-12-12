# Musium 🎵

**Free music streaming for South Asia. No ads. No premium. Ever.**

Stream Bollywood, Hollywood, Pakistani and global hits via YouTube. Built with React + TypeScript + Vite + Tailwind CSS v4.

---

## Features

- Full song playback via YouTube (falls back to 30s iTunes preview)
- Lyrics with line-by-line share cards
- Dynamic color themes extracted from album art
- 8-band equalizer + playback speed control
- Sleep timer
- TikTok-style For You feed
- Trending charts — India, Pakistan, Global
- Listening streaks + badges
- Profile with avatar upload
- Voice search
- PWA — installable on mobile

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + TypeScript |
| Build | Vite 7 |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion |
| Auth + DB | Supabase |
| Music data | iTunes Search API |
| Playback | YouTube IFrame API |
| Lyrics | lyrics.ovh |
| Icons | Lucide React |

## Getting Started

```bash
git clone https://github.com/harsh-zeroshade/music-app.git
cd music-app
npm install
cp .env.example .env
# Fill in your Supabase keys in .env
npm run dev
```

## Environment Variables

Create a `.env` file (see `.env.example`):

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GOOGLE_CLIENT_ID=your-google-client-id      # optional
VITE_GOOGLE_AUTH_PROXY=https://your-proxy.app    # optional
```

## Deploy to Vercel

1. Push to GitHub
2. Import repo in [Vercel](https://vercel.com)
3. Add environment variables from `.env.example`
4. Deploy — `vercel.json` handles SPA routing automatically

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/       # React contexts (Auth, Player, Library, Streak, Theme)
├── lib/            # Utilities (iTunes API, YouTube search, lyrics, audio engine)
├── pages/          # Route pages
└── index.css       # Global styles + fluid responsive system
```

## License

MIT
