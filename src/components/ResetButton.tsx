'use client';

import { useState } from 'react';
import { getOrCreatePlayerId } from '@/lib/storage';

// Bottom-right reset icon. Asks for the admin password, then resets both of today's games
// for this browser so they can be played again.
export default function ResetButton() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'wrong' | 'error'>('idle');

  async function reset() {
    if (!password) return;
    setState('sending');
    const res = await fetch('/api/reset-my-games', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId: getOrCreatePlayerId(), password }),
    }).catch(() => null);
    if (!res) { setState('error'); return; }
    if (res.status === 401) { setState('wrong'); setPassword(''); return; }
    if (!res.ok) { setState('error'); return; }
    // Forget today's saved progress and leaderboard choices in this browser, then start over.
    Object.keys(localStorage)
      .filter(k => k.startsWith('stanillion_v1_') || k.startsWith('stanillion_lb_declined_'))
      .forEach(k => localStorage.removeItem(k));
    window.location.reload();
  }

  return (
    <>
      <button
        onClick={() => { setOpen(true); setState('idle'); setPassword(''); }}
        aria-label="Reset today's games"
        title="Reset"
        className="fixed bottom-4 right-4 z-40 w-11 h-11 flex items-center justify-center border-2 border-lavender/50 text-lavender/70 hover:text-butter hover:border-butter transition-colors"
        style={{ background: 'rgba(46, 18, 87, 0.6)', backdropFilter: 'blur(8px)' }}
      >
        {/* Pixel circular arrow */}
        <svg viewBox="0 0 12 12" width="20" height="20" style={{ imageRendering: 'pixelated' }} fill="currentColor" aria-hidden="true">
          <rect x="3" y="1" width="6" height="2" />
          <rect x="1" y="3" width="2" height="6" />
          <rect x="3" y="9" width="6" height="2" />
          <rect x="9" y="6" width="2" height="3" />
          <rect x="9" y="0" width="2" height="5" />
          <rect x="6" y="3" width="5" height="2" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-28"
          style={{ background: 'rgba(20,10,38,0.8)', backdropFilter: 'blur(6px)' }}
          onClick={() => setOpen(false)}
        >
          <form
            className="w-full max-w-sm p-6 border-2 border-lavender animate-suggestion-in flex flex-col gap-3"
            style={{ background: 'rgba(46, 18, 87, 0.92)' }}
            onClick={e => e.stopPropagation()}
            onSubmit={e => { e.preventDefault(); reset(); }}
          >
            <div className="flex justify-between items-center">
              <p className="font-pixel text-sm text-lavender uppercase tracking-widest">Reset today</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="font-pixel text-lg text-lavender hover:text-butter">×</button>
            </div>
            <input
              autoFocus
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setState('idle'); }}
              placeholder="admin password"
              className="w-full bg-midnight/80 border-2 border-royal focus:border-butter text-star text-xl px-4 py-3 focus:outline-none placeholder:text-lavender/60"
              style={{ fontFamily: 'var(--font-vt323), monospace' }}
            />
            <button
              type="submit"
              disabled={!password || state === 'sending'}
              className="bg-butter text-midnight font-pixel text-sm py-3 hover:bg-cream transition-colors btn-3d-butter disabled:opacity-50"
            >
              {state === 'sending' ? '...' : 'RESET BOTH GAMES'}
            </button>
            {state === 'wrong' && <p className="text-wrong text-lg text-center" style={{ fontFamily: 'var(--font-vt323), monospace' }}>Wrong password.</p>}
            {state === 'error' && <p className="text-wrong text-lg text-center" style={{ fontFamily: 'var(--font-vt323), monospace' }}>Something went wrong. Try again.</p>}
          </form>
        </div>
      )}
    </>
  );
}
