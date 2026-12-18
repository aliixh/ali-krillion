'use client';

import { createBrowserClient } from '@supabase/ssr';
import { useState } from 'react';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (err) {
      setError(err.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-midnight flex items-center justify-center px-4">
      <div className="bg-grape border-2 border-royal rounded-2xl p-8 w-full max-w-sm text-center">
        <p className="font-pixel text-butter text-sm mb-2">STANILLION</p>
        <p className="font-pixel text-lavender text-[10px] mb-8">ADMIN</p>

        {sent ? (
          <div className="space-y-3">
            <p className="text-star" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
              Check your email for a magic link.
            </p>
            <p className="text-lavender/60 text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
              Sent to {email}
            </p>
          </div>
        ) : (
          <form onSubmit={sendLink} className="flex flex-col gap-4">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="w-full bg-midnight border-2 border-royal text-star px-4 py-3 rounded-lg focus:outline-none focus:border-butter transition-colors"
              style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}
            />
            {error && (
              <p className="text-wrong text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-butter text-midnight font-pixel text-xs py-3 rounded-lg hover:bg-cream transition-colors disabled:opacity-50"
            >
              {loading ? 'SENDING…' : 'SEND MAGIC LINK'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
