import { Link, NavLink } from 'react-router-dom';
import { Compass, Flame, Home, Library, Settings, Sparkles, TrendingUp, UserRound } from 'lucide-react';
import { CATEGORIES } from '../lib/itunes';
import UserChip from './UserChip';
import DownloadAppButton from './DownloadAppButton';
import { useAuth } from '../contexts/AuthContext';
import { useStreak } from '../contexts/StreakContext';

const NAV = [
  { to: '/',         icon: Home,       label: 'Home'      },
  { to: '/search',   icon: Compass,    label: 'Search'    },
  { to: '/for-you',  icon: Sparkles,   label: 'For You'   },
  { to: '/trending', icon: TrendingUp, label: 'Trending'  },
  { to: '/library',  icon: Library,    label: 'Library'   },
];

export default function Sidebar() {
  const { user } = useAuth();
  const { streak } = useStreak();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-sp-black md:flex">
      {/* Logo */}
      <div className="px-6 pt-6 pb-2">
        <Link to="/" className="flex items-center gap-2">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
            <circle cx="16" cy="16" r="16" fill="#CF0F47" />
            <path d="M22.5 20.5c-3.5-2.1-8.5-2.3-11.5-1.3-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.4-1.1 9-.8 12.9 1.5.4.2.5.7.3 1.1-.2.4-.9.3-1.3.1zm1-3.2C20 15 14 14.7 10.3 15.9c-.5.1-1-.1-1.1-.6-.1-.5.1-1 .6-1.1C14 12.9 20.6 13.3 24 15.6c.4.3.6.8.3 1.3-.3.4-.8.6-1.3.3-.2 0-.3-.2-.5-.4v.5zm.1-3.4C19.4 11.4 12 11 7.5 12.4c-.6.2-1.2-.2-1.4-.8-.2-.6.2-1.2.8-1.4C11.6 8.6 19.8 9 25 11.5c.5.3.7.9.5 1.4-.3.5-.9.7-1.4.5l-.5-.5v.4z" fill="#000" />
          </svg>
          <span className="font-display text-xl font-bold tracking-tight text-white">Musium</span>
        </Link>
        {/* Gen Z tagline */}
        <p className="mt-1 px-1 text-[10px] font-bold text-sp-green">Free forever · No ads · Built for South Asia</p>
      </div>

      {/* Streak badge */}
      {streak > 0 && (
        <div className="mx-5 mt-3 flex items-center gap-2 rounded-xl bg-orange-500/10 px-3 py-2 ring-1 ring-orange-500/20">
          <Flame size={16} className="text-orange-400" />
          <span className="text-sm font-black text-orange-300">{streak} day streak</span>
        </div>
      )}

      {/* Nav */}
      <nav className="mt-4 px-3">
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-4 rounded-md px-3 py-2.5 text-sm font-bold transition-colors ${
                isActive ? 'text-white' : 'text-sp-sub hover:text-white'
              }`
            }
          >
            <Icon size={20} strokeWidth={2.5} />
            {label}
          </NavLink>
        ))}
        {user && (
          <NavLink to="/profile"
            className={({ isActive }) =>
              `flex items-center gap-4 rounded-md px-3 py-2.5 text-sm font-bold transition-colors ${
                isActive ? 'text-white' : 'text-sp-sub hover:text-white'
              }`
            }
          >
            <UserRound size={20} strokeWidth={2.5} />
            Profile
          </NavLink>
        )}
        <NavLink to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-4 rounded-md px-3 py-2.5 text-sm font-bold transition-colors ${
              isActive ? 'text-white' : 'text-sp-sub hover:text-white'
            }`
          }
        >
          <Settings size={20} strokeWidth={2.5} />
          Settings
        </NavLink>
      </nav>

      <div className="mx-3 mt-3 h-px bg-sp-700" />

      {/* Browse */}
      <div className="mt-3 flex-1 overflow-y-auto px-3">
        <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-widest text-sp-muted">Browse</p>
        {(Object.entries(CATEGORIES) as [string, (typeof CATEGORIES)[keyof typeof CATEGORIES]][]).map(([key, c]) => (
          <Link key={key} to={`/search?cat=${key}`}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sp-sub transition-colors hover:text-white"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded text-[10px] font-bold tracking-wider text-white"
              style={{ background: c.tone.replace('bg-[', '').replace(']', '') }}>
              {c.code}
            </span>
            {c.label}
          </Link>
        ))}
      </div>

      {/* Download app + User */}
      <div className="border-t border-sp-700 p-4 space-y-3">
        <DownloadAppButton variant="sidebar" />
        <UserChip />
      </div>
    </aside>
  );
}
