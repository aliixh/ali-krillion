'use client';

import { useCallback, useEffect, useState } from 'react';
import { getOrCreatePlayerId } from '@/lib/storage';

interface Entry { rank: number; nickname: string; score: number; isMe: boolean }
interface Board { entries: Entry[]; me: { nickname: string; score: number; rank: number } | null; total: number }

// Top-left trophy button (left of the suggest bubble). Opens today's BTS and K-pop leaderboards.
export default function LeaderboardButton() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'bts' | 'kpop'>('bts');
  const [board, setBoard] = useState<Board | null>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/leaderboard?mode=${mode}&playerId=${getOrCreatePlayerId()}`, { cache: 'no-store' });
    if (res.ok) setBoard(await res.json());
  }, [mode]);

  // Load right away (and when switching BTS/K-pop) so the board is ready the moment it opens.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching the board, which then sets state
    load();
  }, [load]);

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- refresh the board when the pop-up opens
    load();
    const id = setInterval(load, 15_000); // keep it fresh while the pop-up is open
    return () => clearInterval(id);
  }, [open, load]);

  const meInTop10 = !!board?.me && board.me.rank <= 10;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="See today's leaderboard"
        title="Leaderboard"
        className="fixed top-4 left-4 z-40 w-14 h-14 flex items-center justify-center border-2 border-lavender/70 text-lavender hover:text-butter hover:border-butter transition-colors btn-3d"
        style={{ background: 'rgba(46, 18, 87, 0.7)', backdropFilter: 'blur(8px)' }}
      >
        {/* Pixel trophy */}
        <svg width="30" height="28" viewBox="0 0 15 14" style={{ imageRendering: 'pixelated' }} fill="currentColor" aria-hidden="true">
          <rect x="3" y="0" width="9" height="1" />
          <rect x="3" y="1" width="9" height="5" />
          <rect x="0" y="1" width="3" height="1" /><rect x="0" y="2" width="1" height="2" /><rect x="1" y="4" width="2" height="1" />
          <rect x="12" y="1" width="3" height="1" /><rect x="14" y="2" width="1" height="2" /><rect x="12" y="4" width="2" height="1" />
          <rect x="4" y="6" width="7" height="1" /><rect x="5" y="7" width="5" height="1" />
          <rect x="6" y="8" width="3" height="2" />
          <rect x="4" y="10" width="7" height="1" /><rect x="3" y="11" width="9" height="2" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20"
          style={{ background: 'rgba(20,10,38,0.8)', backdropFilter: 'blur(6px)' }}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md p-6 border-2 border-lavender animate-suggestion-in"
            style={{ background: 'rgba(46, 18, 87, 0.92)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <p className="font-pixel text-base text-lavender uppercase tracking-widest">Leaderboard</p>
              <button onClick={() => setOpen(false)} aria-label="Close" className="font-pixel text-lg text-lavender hover:text-butter">×</button>
            </div>

            <div className="flex gap-2 mb-3">
              {(['bts', 'kpop'] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 font-pixel text-sm py-2 border-2 transition-colors ${
                    mode === m ? 'bg-butter text-midnight border-butter' : 'border-royal text-lavender hover:border-lavender'
                  }`}
                >
                  {m === 'bts' ? 'BTS' : 'K-POP'}
                </button>
              ))}
            </div>

            {board && (
              <p className="text-center text-lavender/80 text-lg mb-3" style={{ fontFamily: 'var(--font-vt323)' }}>
                {board.total} {board.total === 1 ? 'stan' : 'stans'} today · resets at midnight
              </p>
            )}

            {board && board.entries.length > 0 ? (
              <ol className="flex flex-col overflow-y-auto" style={{ maxHeight: '50vh', overscrollBehavior: 'contain' }}>
                {board.entries.map((e, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 py-2 px-2 border-b border-royal/40"
                    style={{ fontFamily: 'var(--font-vt323)', background: e.isMe ? 'rgba(255, 212, 71, 0.12)' : 'transparent' }}
                  >
                    <span className={`font-pixel text-sm w-8 text-right ${e.rank <= 3 ? 'text-butter' : 'text-lavender/80'}`}>{e.rank}</span>
                    <span className={`flex-1 text-xl truncate ${e.isMe ? 'text-butter' : 'text-star'}`}>{e.nickname}{e.isMe && ' (you)'}</span>
                    <span className="font-pixel text-sm text-butter tabular-nums">{e.score}</span>
                  </li>
                ))}
              </ol>
            ) : board ? (
              <p className="text-center text-lavender/80 text-xl py-4" style={{ fontFamily: 'var(--font-vt323)' }}>
                No one yet. Finish today&apos;s game and join!
              </p>
            ) : null}

            {board?.me && !meInTop10 && (
              <div
                className="flex items-center gap-3 py-2 px-2 mt-2 border-2 border-butter/70"
                style={{ fontFamily: 'var(--font-vt323)', background: 'rgba(255, 212, 71, 0.12)' }}
              >
                <span className="font-pixel text-sm w-8 text-right text-butter">{board.me.rank}</span>
                <span className="flex-1 text-xl truncate text-butter">{board.me.nickname} (you)</span>
                <span className="font-pixel text-sm text-butter tabular-nums">{board.me.score}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
