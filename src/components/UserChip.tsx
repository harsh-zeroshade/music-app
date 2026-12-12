import { Link, useNavigate } from 'react-router-dom';
import { LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import supabase from '../lib/supabase';

export default function UserChip({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  if (!user) {
    return (
      <Link
        to="/login"
        className="flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-black text-black transition hover:scale-105"
      >
        <UserRound size={16} />
        Log in
      </Link>
    );
  }

  const name = (user.user_metadata?.full_name as string | undefined) || user.email?.split('@')[0] || 'Listener';
  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const initial = name.charAt(0).toUpperCase();

  const signOut = async () => {
    await supabase.auth.signOut();
    toast('Signed out', 'info');
    navigate('/');
  };

  return (
    <div className="flex min-w-0 items-center gap-2">
      <Link
        to="/profile"
        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg p-1 transition hover:bg-sp-700"
      >
        {/* Avatar: photo if set, else initial */}
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={name}
            className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-sp-green/40"
          />
        ) : (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sp-green text-sm font-black text-black">
            {initial}
          </span>
        )}
        {!compact && (
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">{name}</span>
        )}
      </Link>
      <button
        onClick={signOut}
        title="Sign out"
        className="rounded-full p-1.5 text-sp-sub transition hover:bg-sp-700 hover:text-white"
      >
        <LogOut size={16} />
      </button>
    </div>
  );
}
