import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import supabase from '../lib/supabase';
import { signInWithGoogle } from '../lib/googleAuth';
import { useAuth } from '../contexts/AuthContext';
import Spinner from '../components/Spinner';

export default function Login() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setNotice('');
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Enter a valid email address'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setBusy(true);
    try {
      if (mode === 'signin') {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        navigate('/', { replace: true });
      } else {
        const { data, error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
        if (!data.session) {
          setNotice('Account created! Check your inbox to confirm your email, then sign in.');
          setMode('signin');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-sp-black px-4 py-10">
      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-sp-green/10 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-sp-sub transition hover:text-white">
          <ArrowLeft size={16} /> Back
        </Link>

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center text-center">
          <svg width="48" height="48" viewBox="0 0 32 32" fill="none" aria-hidden>
            <circle cx="16" cy="16" r="16" fill="#CF0F47" />
            <path d="M22.5 20.5c-3.5-2.1-8.5-2.3-11.5-1.3-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.4-1.1 9-.8 12.9 1.5.4.2.5.7.3 1.1-.2.4-.9.3-1.3.1zm1-3.2C20 15 14 14.7 10.3 15.9c-.5.1-1-.1-1.1-.6-.1-.5.1-1 .6-1.1C14 12.9 20.6 13.3 24 15.6c.4.3.6.8.3 1.3-.3.4-.8.6-1.3.3-.2 0-.3-.2-.5-.4v.5zm.1-3.4C19.4 11.4 12 11 7.5 12.4c-.6.2-1.2-.2-1.4-.8-.2-.6.2-1.2.8-1.4C11.6 8.6 19.8 9 25 11.5c.5.3.7.9.5 1.4-.3.5-.9.7-1.4.5l-.5-.5v.4z" fill="#000" />
          </svg>
          <h1 className="mt-4 font-display text-2xl font-black text-white">
            {mode === 'signin' ? 'Log in to Musium' : 'Sign up for free'}
          </h1>
        </div>

        {/* Google */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => signInWithGoogle('Musium')}
          className="flex w-full items-center justify-center gap-3 rounded-full border border-sp-500 bg-transparent py-3 text-sm font-bold text-white transition hover:border-white"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
            <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.7l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
          </svg>
          Continue with Google
        </motion.button>

        <div className="my-6 flex items-center gap-3 text-xs text-sp-muted">
          <span className="h-px flex-1 bg-sp-600" /> or <span className="h-px flex-1 bg-sp-600" />
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-sp-sub">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
              autoComplete="email"
              className="w-full rounded-md bg-sp-700 px-4 py-3 text-sm text-white placeholder-sp-muted outline-none ring-1 ring-sp-500 transition focus:ring-2 focus:ring-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-sp-sub">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters)"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              className="w-full rounded-md bg-sp-700 px-4 py-3 text-sm text-white placeholder-sp-muted outline-none ring-1 ring-sp-500 transition focus:ring-2 focus:ring-white"
            />
          </div>

          {error && (
            <p className="rounded-md bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300 ring-1 ring-rose-500/30">
              {error}
            </p>
          )}
          {notice && (
            <p className="rounded-md bg-sp-green/10 px-4 py-2.5 text-sm text-sp-green ring-1 ring-sp-green/30">
              {notice}
            </p>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-sp-green py-3.5 text-sm font-black text-black transition hover:bg-sp-green-h disabled:opacity-60"
          >
            {busy ? <Spinner className="h-4 w-4" ring="border-black/20 border-t-black" /> : mode === 'signin' ? 'Log In' : 'Create account'}
          </motion.button>
        </form>

        <p className="mt-8 text-center text-sm text-sp-sub">
          {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setNotice(''); }}
            className="font-bold text-white underline underline-offset-2 hover:text-sp-green"
          >
            {mode === 'signin' ? 'Sign up for Musium' : 'Log in'}
          </button>
        </p>

        <p className="mt-6 text-center text-xs text-sp-muted">
          Demo: <span className="text-sp-sub">demo@musium.app</span> · <span className="text-sp-sub">music123</span>
        </p>
      </div>
    </div>
  );
}
