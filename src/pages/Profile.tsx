import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Crown, Download, Edit2, Flame, Headphones, Heart, Loader2, LogOut, Moon, Music2, Save, Star, Sunrise, X, Zap } from 'lucide-react';
import type { LucideProps } from 'lucide-react';

/* Map iconId strings from StreakContext to actual Lucide components */
const BADGE_ICONS: Record<string, React.FC<LucideProps>> = {
  Music2, Flame, Zap, Crown, Headphones, Star, Moon, Sunrise,
};
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLibrary } from '../contexts/LibraryContext';
import { useToast } from '../contexts/ToastContext';
import { useStreak } from '../contexts/StreakContext';
import supabase from '../lib/supabase';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { likes, downloads } = useLibrary();
  const { toast } = useToast();
  const { streak, totalDays, totalSongs, badges } = useStreak();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] || 'Listener'
  );
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>(
    (user?.user_metadata?.avatar_url as string | undefined) || ''
  );
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) {
    navigate('/login', { replace: true });
    return null;
  }

  const displayName =
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split('@')[0] || 'Listener';
  const initial = displayName.charAt(0).toUpperCase();
  const memberSince = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long',
  });

  /* ── Avatar upload ──────────────────────────────────── */
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side validation
    if (!file.type.startsWith('image/')) {
      toast('Please choose an image file', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('Image must be under 5 MB', 'error');
      return;
    }

    setUploading(true);

    try {
      // Show instant local preview
      const localUrl = URL.createObjectURL(file);
      setAvatarUrl(localUrl);

      // Upload to Supabase Storage → avatars bucket
      const ext = file.name.split('.').pop();
      const path = `${user.id}/avatar.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadErr) {
        // Bucket might not exist — save as base64 in user metadata instead
        const reader = new FileReader();
        reader.onload = async () => {
          const base64 = reader.result as string;
          await supabase.auth.updateUser({ data: { avatar_url: base64 } });
          await refreshUser();
          setAvatarUrl(base64);
          toast('Profile photo updated!', 'success');
          setUploading(false);
        };
        reader.readAsDataURL(file);
        return;
      }

      // Get public URL
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      const publicUrl = `${data.publicUrl}?t=${Date.now()}`;

      // Save URL to user metadata
      await supabase.auth.updateUser({ data: { avatar_url: publicUrl } });
      await refreshUser();
      setAvatarUrl(publicUrl);
      toast('Profile photo updated!', 'success');
    } catch {
      toast('Upload failed — try again', 'error');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  /* ── Save display name ──────────────────────────────── */
  const saveName = async () => {
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
    setSaving(false);
    if (error) { toast('Failed to update name', 'error'); return; }
    await refreshUser();
    toast('Display name updated!', 'success');
    setEditing(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    toast('Signed out', 'info');
    navigate('/');
  };

  const stats = [
    { icon: Heart,    label: 'Liked Songs',   value: likes.length,     color: 'text-pink-400',   bg: 'bg-pink-500/10'   },
    { icon: Download, label: 'Downloads',      value: downloads.length, color: 'text-blue-400',   bg: 'bg-blue-500/10'   },
    { icon: Zap,      label: 'Day Streak',     value: streak,           color: 'text-sp-green',   bg: 'bg-sp-green/10'   },
  ];

  return (
    <div className="mx-auto max-w-2xl pb-10">

      {/* ── Header card ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sp-green/25 via-sp-800 to-sp-700 p-8"
      >
        {/* Glow blobs */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sp-green/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative flex items-center gap-6">
          {/* Avatar + upload button */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
            className="relative shrink-0"
          >
            <div className="relative h-24 w-24">
              {/* Avatar image or initial */}
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="h-24 w-24 rounded-full object-cover shadow-2xl shadow-black/50 ring-4 ring-sp-green/30"
                />
              ) : (
                <div className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-sp-green to-emerald-400 shadow-2xl shadow-sp-green/30 text-4xl font-black text-black ring-4 ring-sp-green/30">
                  {initial}
                </div>
              )}

              {/* Upload overlay */}
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-full bg-black/50 opacity-0 backdrop-blur-sm transition-opacity hover:opacity-100"
                aria-label="Change photo"
              >
                {uploading
                  ? <Loader2 size={22} className="animate-spin text-white" />
                  : <Camera size={22} className="text-white" />
                }
                <span className="text-[9px] font-bold text-white">
                  {uploading ? 'Saving…' : 'Change'}
                </span>
              </button>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
            />

            {/* Upload progress pulse */}
            <AnimatePresence>
              {uploading && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1.15, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="absolute inset-0 rounded-full border-2 border-sp-green"
                  style={{ animation: 'ping 1s cubic-bezier(0,0,0.2,1) infinite' }}
                />
              )}
            </AnimatePresence>
          </motion.div>

          {/* Name & info */}
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-widest text-sp-sub">Your Profile</p>
            <h1 className="mt-1 truncate font-display text-2xl font-black text-white">{displayName}</h1>
            <p className="truncate text-sm text-sp-sub">{user.email}</p>
            <p className="mt-1 text-xs text-sp-muted">Member since {memberSince}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="relative mt-6 grid grid-cols-3 gap-3">
          {stats.map(({ icon: Icon, label, value, color, bg }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              className={`flex items-center gap-3 rounded-xl ${bg} p-4 backdrop-blur-sm`}
            >
              <Icon size={22} className={color} />
              <div>
                <p className="text-xl font-black text-white">{value}</p>
                <p className="text-xs text-sp-sub">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Wrapped / Year in Review ─────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="mt-4"
      >
        <Link
          to="/wrapped"
          className="flex items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-sp-green/30 via-purple-500/20 to-pink-500/20 px-6 py-5 ring-1 ring-sp-green/20 transition hover:ring-sp-green/40"
        >
          <div>
            <p className="font-display text-lg font-black text-white">🎊 Your {new Date().getFullYear()} Wrapped</p>
            <p className="mt-0.5 text-sm text-sp-sub">{totalSongs} songs · {streak} day streak · {badges.filter(b => b.unlocked).length} badges</p>
          </div>
          <span className="text-2xl">→</span>
        </Link>
      </motion.div>

      {/* ── Photo tip ───────────────────────────────────── */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-3 text-center text-xs text-sp-muted"
      >
        Tap your photo to change it · PNG, JPG, WEBP · max 5 MB
      </motion.p>

      {/* ── Display name ────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-4 rounded-2xl bg-sp-800 p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Display Name</h2>
          {!editing ? (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 rounded-full bg-sp-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-sp-600"
            >
              <Edit2 size={14} /> Edit
            </button>
          ) : (
            <button onClick={() => setEditing(false)} className="rounded-full p-2 text-sp-sub hover:text-white">
              <X size={18} />
            </button>
          )}
        </div>
        {editing ? (
          <div className="flex gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveName()}
              className="flex-1 rounded-lg bg-sp-700 px-4 py-3 text-sm font-medium text-white outline-none ring-1 ring-sp-500 transition focus:ring-sp-green"
              placeholder="Your display name"
              autoFocus
            />
            <button
              onClick={saveName}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-sp-green px-5 py-3 text-sm font-black text-black transition hover:bg-sp-green-h disabled:opacity-60"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save
            </button>
          </div>
        ) : (
          <p className="text-sm text-sp-sub">{displayName}</p>
        )}
      </motion.div>

      {/* ── Badges ──────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.28 }}
        className="mt-4 rounded-2xl bg-sp-800 p-6"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">Badges</h2>
          <div className="flex items-center gap-1.5 rounded-full bg-sp-700 px-3 py-1 text-xs font-bold text-sp-sub">
            <Zap size={12} className="text-sp-green" />
            {streak} day streak · {totalSongs} songs
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {badges.map((b, i) => (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 * i, type: 'spring', stiffness: 260, damping: 22 }}
              className={`relative flex flex-col items-center gap-1.5 rounded-xl p-3 text-center transition ${
                b.unlocked
                  ? 'bg-sp-700 ring-1 ring-sp-green/30'
                  : 'bg-sp-900/60 opacity-45'
              }`}
            >
              {/* Unlocked glow pulse */}
              {b.unlocked && (
                <motion.div
                  className="absolute inset-0 rounded-xl"
                  animate={{ opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ boxShadow: '0 0 14px 2px rgba(207,15,71,0.25)' }}
                />
              )}
              {/* Lucide icon instead of emoji */}
              {(() => {
                const Icon = BADGE_ICONS[b.iconId] ?? Music2;
                return (
                  <div className={`relative grid h-9 w-9 place-items-center rounded-xl ${b.unlocked ? 'bg-sp-green/15' : 'bg-sp-800'}`}>
                    <Icon size={18} className={b.unlocked ? 'text-sp-green' : 'text-sp-muted'} />
                  </div>
                );
              })()}
              <p className="relative text-xs font-black text-white leading-tight">{b.label}</p>
              <p className="relative text-[10px] text-sp-sub leading-tight">{b.desc}</p>
              {b.unlocked && (
                <span className="relative mt-0.5 rounded-full bg-sp-green/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-sp-green">
                  Unlocked
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Account info ────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-4 rounded-2xl bg-sp-800 p-6"
      >
        <h2 className="font-display text-lg font-bold text-white mb-4">Account</h2>
        <div className="space-y-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-sp-sub">Email</span>
            <span className="ml-4 truncate font-medium text-white">{user.email}</span>
          </div>
          <div className="h-px bg-sp-700" />
          <div className="flex items-center justify-between">
            <span className="text-sp-sub">Plan</span>
            <span className="rounded-full bg-sp-green/15 px-3 py-0.5 text-xs font-black text-sp-green ring-1 ring-sp-green/20">
              Free
            </span>
          </div>
          <div className="h-px bg-sp-700" />
          <div className="flex items-center justify-between">
            <span className="text-sp-sub">Member since</span>
            <span className="font-medium text-white">{memberSince}</span>
          </div>
        </div>
      </motion.div>

      {/* ── Danger zone ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-4 rounded-2xl bg-sp-800 p-6"
      >
        <h2 className="font-display text-lg font-bold text-white mb-4">Danger Zone</h2>
        <button
          onClick={signOut}
          className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-3 text-sm font-bold text-rose-400 transition hover:bg-rose-500/20"
        >
          <LogOut size={18} /> Sign out of Musium
        </button>
      </motion.div>
    </div>
  );
}
