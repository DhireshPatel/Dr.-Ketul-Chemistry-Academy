'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FlaskConical, Loader2, CircleAlert, Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const URL_ERRORS = {
  unauthorized: 'This account does not have admin access.',
  config: 'Supabase is not configured yet. Add your keys to .env.local and restart the server.',
};

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(URL_ERRORS[params.get('error')] || '');

  async function onSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    if (!email.trim() || !password) return setError('Please enter your email and password.');

    setBusy(true);
    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError('Incorrect email or password.');
        return;
      }

      // Only users with role = 'admin' in the profiles table may enter.
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      if (!profile || profile.role !== 'admin') {
        await supabase.auth.signOut();
        setError('This account does not have admin access.');
        return;
      }

      router.replace('/admin/dashboard');
      router.refresh();
    } catch {
      setError('Could not sign in. Please check your connection and Supabase settings.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span className="brand-mark">
            <FlaskConical size={22} />
          </span>
          <h1>Admin sign in</h1>
          <p>Authorised academy staff only.</p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <CircleAlert size={18} /> {error}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div className="field" style={{ marginBottom: 16 }}>
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
            />
          </div>
          <div className="field" style={{ marginBottom: 22 }}>
            <label htmlFor="login-password">Password</label>
            <div className="password-wrap">
              <input
                id="login-password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
              />
              <button
                type="button"
                className="icon-btn"
                aria-label={show ? 'Hide password' : 'Show password'}
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={busy}>
            {busy ? (
              <>
                <Loader2 size={18} className="spin" /> Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        <p className="login-back">
          <Link href="/">← Back to website</Link>
        </p>
      </div>
    </div>
  );
}
