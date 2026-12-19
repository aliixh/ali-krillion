'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getOrCreatePlayerId } from '@/lib/storage';

function getTimeUntilMidnightPT(): number {
  const ptNow = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })
  );
  const next = new Date(ptNow);
  next.setDate(next.getDate() + 1);
  next.setHours(0, 0, 0, 0);
  return next.getTime() - ptNow.getTime();
}

function formatCountdown(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export default function Home() {
  const [countdown, setCountdown] = useState('--:--:--');
  const [playedBts, setPlayedBts] = useState(false);
  const [playedKpop, setPlayedKpop] = useState(false);
  const [dayNumber, setDayNumber] = useState<number | null>(null);
  const [showHowTo, setShowHowTo] = useState(false);
  const [buttonsReady, setButtonsReady] = useState(false);
  // Is a "ready" day set for today? (false = on hiatus for that mode)
  const [availBts, setAvailBts] = useState(true);
  const [availKpop, setAvailKpop] = useState(true);
  // Only show the countdown once every mode that is open today has been played.
  const showCountdown = buttonsReady && (playedBts || playedKpop) && (playedBts || !availBts) && (playedKpop || !availKpop);
  const [suggestMode, setSuggestMode] = useState<'bts' | 'kpop'>('bts');
  const [suggestText, setSuggestText] = useState('');
  const [suggestState, setSuggestState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  useEffect(() => {
    getOrCreatePlayerId();

    async function checkPlayed() {
      const playerId = getOrCreatePlayerId();
      await Promise.allSettled([
        fetch(`/api/results?mode=bts&playerId=${playerId}`).then(async res => {
          if (!res.ok) return;
          const data = await res.json();
          if (data.finished) { setPlayedBts(true); if (data.dayNumber) setDayNumber(data.dayNumber); }
          if (data.dayNumber) setDayNumber(dn => dn ?? data.dayNumber);
        }),
        fetch(`/api/results?mode=kpop&playerId=${playerId}`).then(async res => {
          if (!res.ok) return;
          const data = await res.json();
          if (data.finished) setPlayedKpop(true);
        }),
        fetch('/api/today?mode=bts').then(async res => {
          if (!res.ok) { setAvailBts(false); return; }
          const data = await res.json();
          setDayNumber(dn => dn ?? (data.dayNumber ?? 1));
        }).catch(() => setAvailBts(false)),
        fetch('/api/today?mode=kpop').then(res => {
          if (!res.ok) setAvailKpop(false);
        }).catch(() => setAvailKpop(false)),
      ]);
      setButtonsReady(true);
    }
    checkPlayed();

    const neverVisited = !localStorage.getItem('stanillion_visited');
    if (neverVisited) { setShowHowTo(true); localStorage.setItem('stanillion_visited', '1'); }

    const tick = () => setCountdown(formatCountdown(getTimeUntilMidnightPT()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md flex flex-col items-center gap-8">

        {/* Title */}
        <div className="text-center">
          <h1 className="font-pixel text-butter leading-relaxed tracking-tight" style={{ fontSize: 'clamp(32px, 10vw, 52px)' }}>
            STANILLION
          </h1>
          <p className="text-lavender text-2xl mt-2" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
            K-pop daily trivia
          </p>
        </div>

        {/* Day number, plus the countdown once both modes are played */}
        <div
          className="text-center px-6 py-6 w-full"
          style={{
            background: 'rgba(46, 18, 87, 0.35)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            borderTop: '1px solid rgba(91, 42, 158, 0.6)',
            borderBottom: '1px solid rgba(91, 42, 158, 0.6)',
          }}
        >
          <p className="font-pixel text-sm text-lavender uppercase tracking-widest">
            Stanillion #{dayNumber ?? 1}
          </p>
          {showCountdown && (
            <>
              <p className="font-pixel text-butter tabular-nums mt-3" style={{ fontSize: 'clamp(26px, 8vw, 38px)' }}>
                {countdown}
              </p>
              <p className="font-pixel text-sm text-lavender/80 mt-2">until next day</p>
            </>
          )}
        </div>

        {/* Mode buttons: wait for the play-status check before rendering */}
        <div className="w-full flex flex-col gap-4">
          {!buttonsReady ? (
            <>
              <div className="w-full py-7 border-t border-b border-butter/20 animate-pulse" />
              <div className="w-full py-7 border-t border-b border-lavender/20 animate-pulse" />
            </>
          ) : (
            <>
              {(!availBts || !availKpop) && (
                <p
                  className="text-center text-cream text-xl leading-snug px-2"
                  style={{ fontFamily: 'var(--font-vt323), monospace' }}
                >
                  hi friends! i am on hiatus rn :( keep checking back, i&apos;ll be back soon!
                </p>
              )}

              {!availBts ? (
                <div
                  aria-disabled="true"
                  className="w-full border-2 border-royal/40 text-lavender/40 font-pixel text-base py-6 text-center cursor-not-allowed select-none"
                >
                  STANILLION: BTS
                </div>
              ) : playedBts ? (
                <Link
                  href="/bts/results"
                  className="w-full border-2 border-butter text-butter font-pixel text-base py-6 text-center hover:bg-butter/10 transition-colors block btn-3d"
                >
                  BTS: SEE RESULTS
                </Link>
              ) : (
                <Link
                  href="/bts/play"
                  className="w-full bg-butter text-midnight font-pixel text-base py-6 text-center hover:bg-cream transition-colors block btn-3d-butter"
                >
                  STANILLION: BTS
                </Link>
              )}

              {!availKpop ? (
                <div
                  aria-disabled="true"
                  className="w-full border-2 border-royal/40 text-lavender/40 font-pixel text-base py-6 text-center cursor-not-allowed select-none"
                >
                  STANILLION: K-POP
                </div>
              ) : playedKpop ? (
                <Link
                  href="/kpop/results"
                  className="w-full border-2 border-lavender text-lavender font-pixel text-base py-6 text-center hover:bg-lavender/10 transition-colors block btn-3d"
                >
                  K-POP: SEE RESULTS
                </Link>
              ) : (
                <Link
                  href="/kpop/play"
                  className="w-full bg-royal text-star font-pixel text-base py-6 text-center hover:bg-lavender hover:text-midnight transition-colors block border-2 border-lavender/40 btn-3d-royal"
                >
                  STANILLION: K-POP
                </Link>
              )}
            </>
          )}
        </div>

        <button
          onClick={() => setShowHowTo(true)}
          className="font-pixel text-sm text-lavender/80 hover:text-lavender transition-colors"
        >
          HOW TO PLAY
        </button>

        {/* Suggest a question */}
        <div
          className="w-full px-4 py-4 border-t border-b border-royal/40"
          style={{
            background: 'rgba(46, 18, 87, 0.2)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <p className="font-pixel text-sm text-lavender/90 uppercase tracking-widest mb-3 text-center">
            Suggest a question
          </p>
          {suggestState === 'done' ? (
            <p className="text-butter text-lg text-center" style={{ fontFamily: 'var(--font-vt323)' }}>
              Thanks! We&apos;ll consider it 💜
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2 justify-center">
                {(['bts', 'kpop'] as const).map(m => (
                  <button
                    key={m}
                    onClick={() => setSuggestMode(m)}
                    className="font-pixel text-sm px-4 py-2 border transition-colors"
                    style={{
                      borderColor: suggestMode === m ? '#B79CFF' : 'rgba(183,156,255,0.45)',
                      color: suggestMode === m ? '#FBF7FF' : 'rgba(183,156,255,0.85)',
                      background: suggestMode === m ? 'rgba(183,156,255,0.12)' : 'transparent',
                    }}
                  >
                    {m === 'bts' ? 'BTS' : 'K-POP'}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={suggestText}
                  onChange={e => { setSuggestText(e.target.value); setSuggestState('idle'); }}
                  onKeyDown={e => { if (e.key === 'Enter') { if (!suggestText.trim()) return; setSuggestState('sending'); fetch('/api/suggest-prompt', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: suggestMode, text: suggestText.trim() }) }).then(r => setSuggestState(r.ok ? 'done' : 'error')).catch(() => setSuggestState('error')); } }}
                  placeholder="Name a BTS song from…"
                  maxLength={300}
                  className="flex-1 border-b border-lavender/60 bg-transparent text-star text-lg px-2 py-2 placeholder:text-lavender/70 focus:outline-none focus:border-lavender transition-colors"
                  style={{ fontFamily: 'var(--font-vt323)' }}
                />
                <button
                  onClick={() => {
                    if (!suggestText.trim()) return;
                    setSuggestState('sending');
                    fetch('/api/suggest-prompt', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ mode: suggestMode, text: suggestText.trim() }),
                    }).then(r => setSuggestState(r.ok ? 'done' : 'error')).catch(() => setSuggestState('error'));
                  }}
                  disabled={!suggestText.trim() || suggestState === 'sending'}
                  className="font-pixel text-sm px-4 py-2 border border-lavender/60 text-star hover:bg-lavender/10 disabled:opacity-30 transition-colors shrink-0"
                >
                  {suggestState === 'sending' ? '…' : 'SEND'}
                </button>
              </div>
              {suggestState === 'error' && (
                <p className="font-pixel text-sm text-wrong text-center">Couldn&apos;t send. Try again.</p>
              )}
            </div>
          )}
        </div>

        {/* TODO: REMOVE BEFORE PUBLISHING: debug reset */}
        <div className="flex gap-2 mt-2">
          {(['bts', 'kpop'] as const).map(mode => (
            <button
              key={mode}
              onClick={async () => {
                const pid = localStorage.getItem('stanillion_player_id');
                if (!pid) { alert('No player ID found'); return; }
                const res = await fetch('/api/admin/reset-play', {
                  method: 'DELETE',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ mode, playerId: pid }),
                });
                if (res.ok) {
                  if (mode === 'bts') setPlayedBts(false);
                  else setPlayedKpop(false);
                  alert(`Reset ${mode.toUpperCase()}. Ready to replay`);
                } else {
                  alert('Reset failed: ' + (await res.text()));
                }
              }}
              className="font-pixel text-[9px] border border-wrong/30 text-wrong/40 px-2 py-1 hover:border-wrong/60 hover:text-wrong/60 transition-colors"
            >
              ↺ {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <footer className="mt-12 text-center text-base text-lavender/80" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
        © 2026 Ali. All rights reserved.
      </footer>

      {/* How to play modal */}
      {showHowTo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: 'rgba(20,10,38,0.85)', backdropFilter: 'blur(8px)' }}
          onClick={() => setShowHowTo(false)}
        >
          <div
            className="p-8 max-w-sm w-full text-center border-2 border-butter"
            style={{
              background: 'rgba(46, 18, 87, 0.45)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
            }}
            onClick={e => e.stopPropagation()}
          >
            <p className="font-pixel text-butter text-sm mb-6">HOW TO PLAY</p>
            <div className="space-y-4 text-left" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
              <p className="text-star text-lg">5 prompts. 35 seconds each.</p>
              <p className="text-star text-lg">
                Type any correct answer, but{' '}
                <span className="text-butter">rarer answers score more points.</span>
              </p>
              <p className="text-star text-lg">
                New questions every day at <span className="text-butter">12 a.m. Pacific</span>.{' '}
                <span className="text-lavender">(Unless I forget to update. Forgive me, I&apos;m a one-person team lol)</span>
              </p>
            </div>
            <div className="mt-6 space-y-1.5" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
              <div className="flex justify-between text-base" style={{ color: '#8C7BA8' }}><span>Gangnam Style</span><span>10 pts</span></div>
              <div className="flex justify-between text-base" style={{ color: '#B79CFF' }}><span>Kpoppie</span><span>30 pts</span></div>
              <div className="flex justify-between text-base" style={{ color: '#E58CFF' }}><span>Niche B-side</span><span>60 pts</span></div>
              <div className="flex justify-between text-base" style={{ color: '#FFB547' }}><span>Nugu???</span><span>85 pts</span></div>
              <div className="flex justify-between text-base" style={{ color: '#FFD447' }}><span>1 Monthly Listener</span><span>100 pts</span></div>
            </div>
            <button
              onClick={() => setShowHowTo(false)}
              className="mt-6 w-full bg-butter text-midnight font-pixel text-sm py-3 hover:bg-cream transition-colors btn-3d-butter"
            >
              {/* eslint-disable-next-line react/no-unescaped-entities */}
              LET&apos;S GO
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
