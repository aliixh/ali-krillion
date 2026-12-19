'use client';

import { useCallback, useEffect, useState } from 'react';
import { getOrCreatePlayerId } from '@/lib/storage';

interface Entry {
  rank: number;
  nickname: string;
  score: number;
  isMe: boolean;
}

interface BoardData {
  entries: Entry[];
  me: { nickname: string; score: number; rank: number } | null;
  total: number;
}

// Today's leaderboard for one mode. After a game it asks the player if they want to join.
export default function Leaderboard({ mode, dayNumber }: { mode: 'bts' | 'kpop'; dayNumber: number | null }) {
  const [board, setBoard] = useState<BoardData | null>(null);
  const [nickname, setNickname] = useState('');
  const [state, setState] = useState<'ask' | 'typing' | 'sending' | 'declined'>('ask');
  const [error, setError] = useState('');
  const declineKey = `stanillion_lb_declined_${mode}_${dayNumber ?? 0}`;

  const load = useCallback(async () => {
    const pid = getOrCreatePlayerId();
    const res = await fetch(`/api/leaderboard?mode=${mode}&playerId=${pid}`, { cache: 'no-store' });
    if (res.ok) setBoard(await res.json());
  }, [mode]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reading saved choices from localStorage on mount */
    load();
    if (localStorage.getItem(declineKey)) setState('declined');
    const saved = localStorage.getItem('stanillion_nickname');
    if (saved) setNickname(saved);
    /* eslint-enable react-hooks/set-state-in-effect */
    const id = setInterval(load, 30_000); // keep the board fresh while the page is open
    return () => clearInterval(id);
  }, [load, declineKey]);

  async function join() {
    setError('');
    setState('sending');
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, playerId: getOrCreatePlayerId(), nickname }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error ?? 'Could not join. Try again.');
      setState('typing');
      return;
    }
    localStorage.setItem('stanillion_nickname', json.nickname ?? nickname);
    await load();
  }

  const joined = !!board?.me;
  const meInTop = board?.entries.some(e => e.isMe);

  return (
    <div
      className="px-4 py-5 mb-6 border-t-2 border-b-2 border-lavender/60"
      style={{ background: 'rgba(46, 18, 87, 0.3)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
    >
      <p className="font-pixel text-sm text-lavender uppercase tracking-widest mb-1 text-center">
        Today&apos;s {mode === 'bts' ? 'BTS' : 'K-pop'} leaderboard
      </p>
      <p className="text-center text-lavender/80 text-base mb-4" style={{ fontFamily: 'var(--font-pixelify)' }}>
        {board ? `${board.total} ${board.total === 1 ? 'stan' : 'stans'} joined` : '...'} · resets at midnight
      </p>

      {/* Join prompt */}
      {board && !joined && state !== 'declined' && (
        <div className="mb-5 text-center">
          {state === 'ask' ? (
            <>
              <p className="text-star text-xl mb-3" style={{ fontFamily: 'var(--font-pixelify)' }}>
                Want to join today&apos;s leaderboard?
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setState('typing')}
                  className="bg-butter text-midnight font-pixel text-sm px-6 py-3 hover:bg-cream transition-colors btn-3d-butter"
                >
                  YES!
                </button>
                <button
                  onClick={() => { localStorage.setItem(declineKey, '1'); setState('declined'); }}
                  className="font-pixel text-sm px-6 py-3 border border-lavender/60 text-lavender hover:bg-lavender/10 transition-colors"
                >
                  NO THANKS
                </button>
              </div>
            </>
          ) : (
            <form
              className="flex flex-col gap-3"
              onSubmit={e => { e.preventDefault(); if (nickname.trim().length >= 2) join(); }}
            >
              <input
                autoFocus
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                maxLength={20}
                placeholder="your nickname"
                className="w-full bg-grape/80 border-2 border-royal focus:border-butter text-star text-xl px-4 py-3 focus:outline-none placeholder:text-lavender/60"
                style={{ fontFamily: 'var(--font-pixelify)' }}
              />
              <button
                type="submit"
                disabled={nickname.trim().length < 2 || state === 'sending'}
                className="bg-butter text-midnight font-pixel text-sm py-3 hover:bg-cream transition-colors btn-3d-butter disabled:opacity-50"
              >
                {state === 'sending' ? '...' : 'JOIN'}
              </button>
              {error && <p className="text-wrong text-base" style={{ fontFamily: 'var(--font-pixelify)' }}>{error}</p>}
            </form>
          )}
        </div>
      )}

      {/* The board */}
      {board && board.entries.length > 0 ? (
        <ol className="flex flex-col">
          {board.entries.map((e, i) => (
            <li
              key={i}
              className="flex items-center gap-3 py-2 px-2 border-b border-royal/40"
              style={{
                fontFamily: 'var(--font-pixelify)',
                background: e.isMe ? 'rgba(255, 212, 71, 0.12)' : 'transparent',
              }}
            >
              <span className={`font-pixel text-sm w-8 text-right ${e.rank <= 3 ? 'text-butter' : 'text-lavender/80'}`}>
                {e.rank}
              </span>
              <span className={`flex-1 text-lg truncate ${e.isMe ? 'text-butter' : 'text-star'}`}>
                {e.nickname}{e.isMe && ' (you)'}
              </span>
              <span className="font-pixel text-sm text-butter tabular-nums">{e.score}</span>
            </li>
          ))}
        </ol>
      ) : board ? (
        <p className="text-center text-lavender/80 text-lg" style={{ fontFamily: 'var(--font-pixelify)' }}>
          No one yet. Be the first!
        </p>
      ) : null}

      {board?.me && !meInTop && (
        <p className="text-center text-butter text-lg mt-3" style={{ fontFamily: 'var(--font-pixelify)' }}>
          You: #{board.me.rank} · {board.me.nickname} · {board.me.score}
        </p>
      )}
    </div>
  );
}
