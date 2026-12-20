'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function logIn(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.replace('/admin');
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data.error ?? 'Something went wrong');
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-midnight flex items-center justify-center px-4">
      <div className="bg-grape border-2 border-royal rounded-2xl p-8 w-full max-w-sm text-center">
        <p className="font-pixel text-butter text-sm mb-2">STANILLION</p>
        <p className="font-pixel text-lavender text-[10px] mb-8">ADMIN</p>

        <form onSubmit={logIn} className="flex flex-col gap-4">
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Admin password"
            autoComplete="current-password"
            autoFocus
            required
            className="w-full bg-midnight border-2 border-royal text-star px-4 py-3 rounded-lg focus:outline-none focus:border-butter transition-colors"
            style={{ fontFamily: 'var(--font-vt323), monospace' }}
          />
          {error && (
            <p className="text-wrong text-sm" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-butter text-midnight font-pixel text-xs py-3 rounded-lg hover:bg-cream transition-colors disabled:opacity-50"
          >
            {loading ? 'CHECKING…' : 'LOG IN'}
          </button>
        </form>
      </div>
    </main>
  );
}
