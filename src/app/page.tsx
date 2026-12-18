'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import StarField from '@/components/StarField';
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

  useEffect(() => {
    // Ensure player ID exists
    getOrCreatePlayerId();

    // Check if player has already finished today's games by calling the API
    async function checkPlayed() {
      const playerId = getOrCreatePlayerId();
      for (const mode of ['bts', 'kpop'] as const) {
        try {
          const res = await fetch(`/api/results?mode=${mode}&playerId=${playerId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.finished) {
              if (mode === 'bts') {
                setPlayedBts(true);
                if (data.dayNumber) setDayNumber(data.dayNumber);
              } else {
                setPlayedKpop(true);
              }
            }
            if (data.dayNumber && !dayNumber) setDayNumber(data.dayNumber);
          }
        } catch {
          // ignore — just show the play button
        }
      }

      // Also fetch day number if neither game has been played
      try {
        const res = await fetch('/api/today?mode=bts');
        if (res.ok) {
          const data = await res.json();
          setDayNumber(data.dayNumber ?? 1);
        }
      } catch { /* ignore */ }
    }
    checkPlayed();

    const neverVisited = !localStorage.getItem('stanillion_visited');
    if (neverVisited) {
      setShowHowTo(true);
      localStorage.setItem('stanillion_visited', '1');
    }

    const tick = () => setCountdown(formatCountdown(getTimeUntilMidnightPT()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative">
      <StarField />

      <div className="relative z-10 w-full max-w-sm flex flex-col items-center gap-6">
        {/* Title */}
        <div className="text-center">
          <h1 className="font-pixel text-butter text-3xl leading-relaxed tracking-tight">
            STANILLION
          </h1>
          <p className="text-lavender text-lg mt-1" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
            K-pop daily trivia
          </p>
        </div>

        {/* Day + countdown */}
        <div className="text-center bg-grape/60 border border-royal rounded-xl px-6 py-4">
          <p className="font-pixel text-[10px] text-lavender uppercase tracking-widest">
            Stanillion #{dayNumber ?? 1}
          </p>
          <p className="font-pixel text-butter text-2xl mt-2 tabular-nums">
            {countdown}
          </p>
          <p className="font-pixel text-[9px] text-lavender/60 mt-1">until next day</p>
        </div>

        {/* Mode buttons */}
        <div className="w-full flex flex-col gap-4 mt-2">
          {playedBts ? (
            <Link
              href="/bts/results"
              className="w-full border-2 border-butter text-butter font-pixel text-xs py-5 rounded-xl text-center hover:bg-butter/10 transition-colors block"
            >
              💜 BTS — SEE RESULTS
            </Link>
          ) : (
            <Link
              href="/bts/play"
              className="w-full bg-butter text-midnight font-pixel text-xs py-5 rounded-xl text-center hover:bg-cream transition-colors active:scale-95 block"
            >
              💜 STANILLION: BTS
            </Link>
          )}

          {playedKpop ? (
            <Link
              href="/kpop/results"
              className="w-full border-2 border-lavender text-lavender font-pixel text-xs py-5 rounded-xl text-center hover:bg-lavender/10 transition-colors block"
            >
              🎤 K-POP — SEE RESULTS
            </Link>
          ) : (
            <Link
              href="/kpop/play"
              className="w-full bg-royal text-star font-pixel text-xs py-5 rounded-xl text-center hover:bg-lavender hover:text-midnight transition-colors active:scale-95 block border-2 border-lavender/40"
            >
              🎤 STANILLION: K-POP
            </Link>
          )}
        </div>

        {/* How to play hint */}
        <button
          onClick={() => setShowHowTo(true)}
          className="font-pixel text-[9px] text-lavender/50 hover:text-lavender transition-colors"
        >
          HOW TO PLAY
        </button>
      </div>

      {/* How to play modal */}
      {showHowTo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/90 px-4"
          onClick={() => setShowHowTo(false)}
        >
          <div
            className="bg-grape border-2 border-butter rounded-2xl p-8 max-w-sm w-full text-center"
            onClick={e => e.stopPropagation()}
          >
            <p className="font-pixel text-butter text-sm mb-6">HOW TO PLAY</p>
            <div className="space-y-3 text-left" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
              <p className="text-star">7 prompts. 25 seconds each.</p>
              <p className="text-star">
                Type any correct answer — but{' '}
                <span className="text-butter">rarer answers score more points.</span>
              </p>
              <p className="text-star">
                A perfect score is <span className="text-butter">700 points</span> = 700,000 streams.
              </p>
              <p className="text-star">Spelling mistakes are forgiven. No hints.</p>
            </div>
            <div className="mt-6 space-y-1 text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
              <div className="flex justify-between" style={{ color: '#8C7BA8' }}><span>Gangnam Style</span><span>10 pts</span></div>
              <div className="flex justify-between" style={{ color: '#B79CFF' }}><span>Kpoppie</span><span>30 pts</span></div>
              <div className="flex justify-between" style={{ color: '#E58CFF' }}><span>Niche B-side</span><span>60 pts</span></div>
              <div className="flex justify-between" style={{ color: '#FFB547' }}><span>Nugu???</span><span>85 pts</span></div>
              <div className="flex justify-between" style={{ color: '#FFD447' }}><span>1 Monthly Listener</span><span>100 pts</span></div>
            </div>
            <button
              onClick={() => setShowHowTo(false)}
              className="mt-6 w-full bg-butter text-midnight font-pixel text-xs py-3 rounded-lg hover:bg-cream transition-colors"
            >
              {/* eslint-disable-next-line react/no-unescaped-entities */}
              LET'S GO
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
