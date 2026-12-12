import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, Flame, Home, Library, Settings, Sparkles, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStreak } from '../contexts/StreakContext';
import DownloadAppButton from './DownloadAppButton';

export default function BottomNav() {
  const { user } = useAuth();
  const { streak } = useStreak();

  const items = [
    { to: '/',         icon: Home,     label: 'Home'     },
    { to: '/search',   icon: Compass,  label: 'Search'   },
    { to: '/for-you',  icon: Sparkles, label: 'For You'  },
    { to: '/trending', icon: Flame,    label: 'Trending' },
    user
      ? { to: '/profile',  icon: UserRound, label: 'Profile'  }
      : { to: '/settings', icon: Settings,  label: 'Settings' },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-sp-700 bg-sp-black/97 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Download app pill */}
      <DownloadAppButton variant="pill" />

      {/* Streak bar */}
      {streak > 0 && (
        <div className="flex items-center justify-center gap-1.5 border-b border-sp-700 py-1">
          <Flame size={12} className="text-orange-400" />
          <span className="text-[11px] font-black text-orange-300">{streak} day streak</span>
        </div>
      )}
      <div className="flex h-14 items-stretch justify-around">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'} className="flex flex-1 flex-col items-center justify-center gap-0.5">
            {({ isActive }) => (
              <>
                <motion.span
                  animate={isActive ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className={`transition-colors ${isActive ? 'text-white' : 'text-sp-sub'}`}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                </motion.span>
                <span className={`text-[9px] font-bold ${isActive ? 'text-white' : 'text-sp-sub'}`}>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
