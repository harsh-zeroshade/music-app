/**
 * StreakContext — tracks daily listening streaks and badges locally.
 * Data is stored in localStorage so it works without a backend.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface Badge {
  id: string;
  iconId: string;  // maps to a Lucide icon name
  label: string;
  desc: string;
  unlocked: boolean;
}

interface StreakValue {
  streak: number;
  totalDays: number;
  badges: Badge[];
  totalSongs: number;
  recordPlay: () => void;
}

const Ctx = createContext<StreakValue>({
  streak: 0, totalDays: 0, badges: [], totalSongs: 0,
  recordPlay: () => {},
});

export const useStreak = () => useContext(Ctx);

const BADGE_DEFS: Omit<Badge, 'unlocked'>[] = [
  { id: 'first_play',  iconId: 'Music2',      label: 'First Beat',      desc: 'Played your first song'      },
  { id: 'streak_3',    iconId: 'Flame',        label: 'On Fire',         desc: '3 day listening streak'      },
  { id: 'streak_7',    iconId: 'Zap',          label: 'Week Warrior',    desc: '7 day listening streak'      },
  { id: 'streak_30',   iconId: 'Crown',        label: 'Legend',          desc: '30 day listening streak'     },
  { id: 'songs_10',    iconId: 'Headphones',   label: 'Getting Started', desc: 'Played 10 songs'             },
  { id: 'songs_100',   iconId: 'Star',         label: 'Music Addict',    desc: 'Played 100 songs'            },
  { id: 'night_owl',   iconId: 'Moon',         label: 'Night Owl',       desc: 'Listened after midnight'     },
  { id: 'early_bird',  iconId: 'Sunrise',      label: 'Early Bird',      desc: 'Listened before 7am'         },
];

function getTodayKey() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export function StreakProvider({ children }: { children: ReactNode }) {
  const [streak, setStreak] = useState(0);
  const [totalDays, setTotalDays] = useState(0);
  const [totalSongs, setTotalSongs] = useState(0);
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const raw = localStorage.getItem('musium_streak');
    if (raw) {
      try {
        const data = JSON.parse(raw);
        setStreak(data.streak ?? 0);
        setTotalDays(data.totalDays ?? 0);
        setTotalSongs(data.totalSongs ?? 0);
        setUnlockedIds(new Set(data.badges ?? []));
      } catch {}
    }
  }, []);

  const save = (s: number, td: number, ts: number, ids: Set<string>) => {
    localStorage.setItem('musium_streak', JSON.stringify({
      streak: s, totalDays: td, totalSongs: ts,
      badges: [...ids],
      lastDay: getTodayKey(),
    }));
  };

  const recordPlay = () => {
    const raw = localStorage.getItem('musium_streak');
    let data: any = { streak: 0, totalDays: 0, totalSongs: 0, badges: [], lastDay: '' };
    try { if (raw) data = JSON.parse(raw); } catch {}

    const today = getTodayKey();
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    let newStreak = data.streak ?? 0;
    let newTotalDays = data.totalDays ?? 0;

    if (data.lastDay !== today) {
      if (data.lastDay === yesterday) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
      newTotalDays += 1;
    }

    const newTotalSongs = (data.totalSongs ?? 0) + 1;
    const hour = new Date().getHours();
    const newBadges = new Set<string>(data.badges ?? []);

    // Check badge conditions
    if (newTotalSongs >= 1) newBadges.add('first_play');
    if (newStreak >= 3)     newBadges.add('streak_3');
    if (newStreak >= 7)     newBadges.add('streak_7');
    if (newStreak >= 30)    newBadges.add('streak_30');
    if (newTotalSongs >= 10)  newBadges.add('songs_10');
    if (newTotalSongs >= 100) newBadges.add('songs_100');
    if (hour >= 0 && hour < 5)  newBadges.add('night_owl');
    if (hour >= 5 && hour < 7)  newBadges.add('early_bird');

    setStreak(newStreak);
    setTotalDays(newTotalDays);
    setTotalSongs(newTotalSongs);
    setUnlockedIds(newBadges);
    save(newStreak, newTotalDays, newTotalSongs, newBadges);
  };

  const badges: Badge[] = BADGE_DEFS.map((b) => ({
    ...b, unlocked: unlockedIds.has(b.id),
  }));

  return (
    <Ctx.Provider value={{ streak, totalDays, totalSongs, badges, recordPlay }}>
      {children}
    </Ctx.Provider>
  );
}
