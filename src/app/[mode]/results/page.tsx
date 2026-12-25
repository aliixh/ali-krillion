'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import Link from 'next/link';
import { getOrCreatePlayerId } from '@/lib/storage';
import { TIER_COLORS, Tier, tierName } from '@/lib/types';
import LoadingText from '@/components/LoadingText';
import TierBadge, { TierKey } from '@/components/TierBadge';
import ScoreGraph from '@/components/ScoreGraph';
import Leaderboard from '@/components/Leaderboard';
import { SuggestAgainButton } from '@/components/SuggestBubble';
import { onDayChange } from '@/lib/realtime-client';

interface GuessRow {
  promptText: string;
  typedText: string;
  matched: string | null;
  tier: number | null;
  points: number;
  picks?: number | null; // how many players gave this same answer today (including you)
}

interface AnswerRow {
  id: string;
  text: string;
  tier: number;
  aliases: string[];
  picks?: number; // how many players gave this answer today
}

interface PromptRow {
  id: string;
  position: number;
  text: string;
  answers: AnswerRow[];
}

interface ResultsData {
  dayId: string;
  dayNumber: number | null;
  totalScore: number;
  finished: boolean;
  percentile: number | null;
  scoreBuckets: number[];
  bucketWidth?: number;
  totalFinished: number;
  guesses: GuessRow[];
  prompts: PromptRow[];
}

export default function ResultsPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ResultsPage />
    </Suspense>
  );
}

function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const mode = params.mode as string;

  if (mode !== 'bts' && mode !== 'kpop') notFound();

  const [data, setData] = useState<ResultsData | null>(null);
  const [openPrompt, setOpenPrompt] = useState<number | null>(null);
  const [searchTerms, setSearchTerms] = useState<Record<number, string>>({});
  const [activeTiers, setActiveTiers] = useState<Record<number, Tier | null>>({});
  const [countdown, setCountdown] = useState('--:--:--');
  const [error, setError] = useState('');
  const [suggestMode, setSuggestMode] = useState<'bts' | 'kpop'>('bts');
  const [suggestText, setSuggestText] = useState('');
  const [suggestState, setSuggestState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const refreshDistRef = useRef<() => void>(() => {});
  const otherMode = mode === 'bts' ? 'kpop' : 'bts';
  const [otherUnplayed, setOtherUnplayed] = useState(false);

  // Has this player finished the other game today? (403 = not finished, 404 = no game today, 200 = done)
  useEffect(() => {
    fetch(`/api/score-dist?mode=${otherMode}&playerId=${getOrCreatePlayerId()}`, { cache: 'no-store' })
      .then(res => setOtherUnplayed(res.status === 403))
      .catch(() => {});
  }, [otherMode]);
  const liveDayId = data?.dayId;

  // Live: redraw the score curve the moment anyone finishes today's game.
  useEffect(() => {
    if (!liveDayId) return;
    return onDayChange(liveDayId, 'scores', () => refreshDistRef.current());
  }, [liveDayId]);

  useEffect(() => {
    async function load() {
      const playerId = getOrCreatePlayerId();
      const res = await fetch(`/api/results?mode=${mode}&playerId=${playerId}`);
      if (!res.ok) {
        if (res.status === 404) { router.replace(`/${mode}/play`); return; }
        setError('Could not load results.');
        return;
      }
      const json: ResultsData = await res.json();
      if (!json.finished) { router.replace(`/${mode}/play`); return; }
      setData(json);
    }
    load();

    // Refresh the score curve every 30 s so it follows everyone who finishes today.
    refreshDistRef.current = () => { void refreshDist(); };
    async function refreshDist() {
      const playerId = getOrCreatePlayerId();
      const res = await fetch(`/api/score-dist?mode=${mode}&playerId=${playerId}`, { cache: 'no-store' });
      if (!res.ok) return;
      const d = await res.json();
      setData(prev => (prev ? { ...prev, scoreBuckets: d.buckets, totalFinished: d.totalFinished, percentile: d.percentile, bucketWidth: d.bucketWidth } : prev));
    }
    const distId = setInterval(() => { if (!document.hidden) void refreshDist(); }, 60_000); // backup refresh in case a live ping is missed

    const tick = () => {
      const ptNow = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
      const next = new Date(ptNow);
      next.setDate(next.getDate() + 1);
      next.setHours(0, 0, 0, 0);
      const ms = next.getTime() - ptNow.getTime();
      const s = Math.floor(ms / 1000);
      setCountdown(
        `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => { clearInterval(id); clearInterval(distId); };
  }, [mode, router]);

  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
        <p className="font-pixel text-wrong text-sm text-center">{error}</p>
        <Link href="/" className="bg-butter text-midnight font-pixel text-xs px-6 py-3 rounded-lg btn-3d">HOME</Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <LoadingText />
      </main>
    );
  }

  const { totalScore, percentile, scoreBuckets, totalFinished, guesses, prompts, dayNumber } = data;

  async function submitSuggestion() {
    if (!suggestText.trim()) return;
    setSuggestState('sending');
    const res = await fetch('/api/suggest-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: suggestMode, text: suggestText.trim() }),
    });
    setSuggestState(res.ok ? 'done' : 'error');
  }
  const streams = totalScore * 1000;
  const modeLabel = mode === 'bts' ? 'BTS' : 'K-POP';

  const scoreMessage =
    totalScore >= 400 ? '1 Monthly Listener energy' :
    totalScore >= 250 ? 'Solid stan' :
    totalScore >= 120 ? 'Casual listener' :
    'New to the fandom?';

  return (
    <main className="min-h-screen text-star px-4 py-8">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="text-center mb-8">
          <p className="font-pixel text-sm text-lavender uppercase tracking-widest">
            Stanillion #{dayNumber ?? 1} · {modeLabel}
          </p>
          <h1 className="font-pixel text-butter text-4xl mt-3">RESULTS</h1>
        </div>

        {/* Score card */}
        <div
          className="p-7 text-center mb-6 border-t-2 border-b-2 border-butter"
          style={{
            background: 'rgba(46, 18, 87, 0.3)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
          }}
        >
          <p className="font-pixel text-butter" style={{ fontSize: 'clamp(40px, 12vw, 64px)' }}>
            {totalScore}
          </p>
          <p className="text-lavender mt-1 text-2xl" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
            {streams.toLocaleString()} streams
          </p>
          <p className="text-star/85 mt-2 text-xl" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
            {scoreMessage}
          </p>
        </div>

        {/* Daily leaderboard (opt-in with a nickname) */}
        <Leaderboard mode={mode as 'bts' | 'kpop'} dayNumber={dayNumber} dayId={data.dayId} />

        {/* Score distribution graph */}
        {totalFinished > 0 && scoreBuckets && (
          <div
            className="px-4 pt-4 pb-3 mb-6 border-t border-b border-royal"
            style={{
              background: 'rgba(46, 18, 87, 0.25)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
            }}
          >
            <p className="font-pixel text-sm text-lavender uppercase tracking-widest mb-3 text-center">
              {modeLabel} Score Distribution
            </p>
            <ScoreGraph
              buckets={scoreBuckets}
              myBucket={Math.min(Math.floor(totalScore / (data.bucketWidth ?? 100)), scoreBuckets.length - 1)}
              bucketWidth={data.bucketWidth ?? 100}
              percentile={percentile}
            />
          </div>
        )}

        {/* What each tier means */}
        <TierKey mode={mode} />

        {/* Combined: Answers + Reveal */}
        <div className="mb-6">
          <p className="font-pixel text-sm text-lavender uppercase tracking-widest mb-3">Your Answers</p>
          <div className="border-t border-royal/40">
            {prompts.map((prompt, i) => {
              const g = guesses[i];
              const isOpen = openPrompt === i;
              const search = (searchTerms[i] || '').toLowerCase();
              const activeTier = activeTiers[i] ?? null;

              const displayAnswer = g?.matched ?? (g?.typedText || null);

              return (
                <div key={i} className="border-b border-royal/40">
                  <button
                    onClick={() => setOpenPrompt(isOpen ? null : i)}
                    className="w-full text-left py-4 px-1 flex items-center gap-3 hover:bg-royal/10 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-lavender/80 text-lg truncate" style={{ fontFamily: 'var(--font-vt323)' }}>
                        {prompt.text}
                      </p>
                      <p
                        className="text-2xl font-medium mt-0.5"
                        style={{
                          fontFamily: 'var(--font-vt323)',
                          color: g?.tier ? TIER_COLORS[g.tier as Tier] : g?.typedText ? '#FF5C7A' : 'rgba(183,156,255,0.4)',
                        }}
                      >
                        {displayAnswer ?? <span className="italic text-base" style={{ color: 'rgba(183,156,255,0.3)' }}>timed out</span>}
                      </p>
                      {g?.picks ? (
                        <p className="text-lavender text-lg leading-tight" style={{ fontFamily: 'var(--font-vt323)' }}>
                          {g.picks === 1 ? 'only you said this today!' : `${g.picks} stans said this today`}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {g?.tier !== null && g?.tier !== undefined ? (
                        <TierBadge tier={g.tier as Tier} points={g.points} horizontal mode={mode} />
                      ) : (
                        <span className="font-pixel text-xs" style={{ color: '#FF5C7A80' }}>missed</span>
                      )}
                      <span
                        className="font-pixel text-xs text-lavender/40"
                        style={{ display: 'inline-block', transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
                      >
                        ⌄
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div
                      className="px-1 pb-5 pt-2"
                      style={{ background: 'rgba(20, 10, 38, 0.5)' }}
                    >
                      {/* Search bar */}
                      <input
                        type="text"
                        placeholder="search answers…"
                        value={searchTerms[i] || ''}
                        onChange={e => setSearchTerms(prev => ({ ...prev, [i]: e.target.value }))}
                        className="w-full border-b border-royal/60 px-2 py-2 text-xl text-star placeholder:text-lavender/40 mb-4 focus:outline-none focus:border-lavender transition-colors bg-transparent"
                        style={{ fontFamily: 'var(--font-vt323)' }}
                      />

                      {/* Tier tabs */}
                      <div className="flex gap-1.5 mb-4 flex-wrap">
                        <button
                          onClick={() => setActiveTiers(prev => ({ ...prev, [i]: null }))}
                          className="font-pixel text-xs px-3 py-2 border transition-colors"
                          style={{
                            borderColor: activeTier === null ? '#B79CFF' : 'rgba(91,42,158,0.5)',
                            color: activeTier === null ? '#B79CFF' : 'rgba(183,156,255,0.5)',
                            background: activeTier === null ? 'rgba(183,156,255,0.15)' : 'transparent',
                          }}
                        >
                          All
                        </button>
                        {([1, 2, 3, 4, 5] as Tier[]).map(tier => {
                          const count = prompt.answers.filter(a => a.tier === tier).length;
                          if (!count) return null;
                          const color = TIER_COLORS[tier];
                          return (
                            <button
                              key={tier}
                              onClick={() => setActiveTiers(prev => ({ ...prev, [i]: tier }))}
                              className="font-pixel text-xs px-3 py-2 border transition-colors"
                              style={{
                                borderColor: activeTier === tier ? color : color + '50',
                                color: activeTier === tier ? color : color + '80',
                                background: activeTier === tier ? color + '25' : 'transparent',
                              }}
                            >
                              {tierName(tier, mode)}
                            </button>
                          );
                        })}
                      </div>

                      {/* Answers by tier (scrolls inside the tab when the list is long) */}
                      <div className="overflow-y-auto pr-1" style={{ maxHeight: '55vh', overscrollBehavior: 'contain' }}>
                      {([1, 2, 3, 4, 5] as Tier[]).map(tier => {
                        if (activeTier !== null && activeTier !== tier) return null;
                        const tierAnswers = prompt.answers.filter(
                          a => a.tier === tier && (!search || a.text.toLowerCase().includes(search))
                        );
                        if (!tierAnswers.length) return null;
                        return (
                          <div key={tier} className="mb-4">
                            <span className="font-pixel text-sm uppercase tracking-wide" style={{ color: TIER_COLORS[tier] }}>
                              {tierName(tier, mode)}
                            </span>
                            <div className="flex flex-col mt-2">
                              {tierAnswers.map(a => (
                                <span
                                  key={a.id}
                                  className="text-xl py-1.5 border-b"
                                  style={{
                                    fontFamily: 'var(--font-vt323)',
                                    borderColor: TIER_COLORS[tier] + '25',
                                    color: TIER_COLORS[tier],
                                  }}
                                >
                                  <span className="flex justify-between gap-3">
                                    <span>{a.text}</span>
                                    {a.picks ? (
                                      <span className="text-lavender/80 shrink-0">×{a.picks}</span>
                                    ) : null}
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}

                      {search !== '' && ([1, 2, 3, 4, 5] as Tier[]).every(tier => {
                        if (activeTier !== null && activeTier !== tier) return true;
                        return prompt.answers.filter(a => a.tier === tier && a.text.toLowerCase().includes(search)).length === 0;
                      }) && (
                        <p className="text-lavender/50 text-base text-center py-2" style={{ fontFamily: 'var(--font-vt323)' }}>
                          no matches
                        </p>
                      )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Play the other game if they haven't yet */}
        {otherUnplayed && (
          <Link
            href={`/${otherMode}/play`}
            className="block w-full text-center bg-butter text-midnight font-pixel text-base py-5 mb-6 hover:bg-cream transition-colors btn-3d-butter"
          >
            PLAY TODAY&apos;S {otherMode === 'bts' ? 'BTS' : 'K-POP'} GAME →
          </Link>
        )}

        {/* Come back tomorrow */}
        <div
          className="text-center px-4 py-5 mb-6 border-t border-b border-royal/50"
          style={{
            background: 'rgba(46, 18, 87, 0.25)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <p className="font-pixel text-xs text-lavender uppercase tracking-widest">Next day in</p>
          <p className="font-pixel text-butter text-2xl mt-1 tabular-nums">{countdown}</p>
        </div>

        <Link
          href="/"
          className="w-full bg-royal text-star font-pixel text-sm py-3 text-center hover:bg-lavender hover:text-midnight transition-colors block border border-lavender/30 btn-3d"
        >
          HOME
        </Link>

        {/* Suggest a question */}
        <div
          className="px-4 py-5 mt-8 border-t border-b border-royal/40"
          style={{
            background: 'rgba(46, 18, 87, 0.2)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
          }}
        >
          <p className="font-pixel text-xs text-lavender/70 uppercase tracking-widest mb-3">
            Suggest a question
          </p>
          {suggestState === 'done' ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <p className="text-butter text-xl text-center" style={{ fontFamily: 'var(--font-vt323)' }}>
                Thanks! I&apos;ll consider it 💜
              </p>
              <SuggestAgainButton onClick={() => { setSuggestText(''); setSuggestState('idle'); }} />
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                {(['bts', 'kpop'] as const).map(m => (
                  <button
                    key={m}
                    onClick={() => setSuggestMode(m)}
                    className="font-pixel text-[10px] px-3 py-1.5 border transition-colors"
                    style={{
                      borderColor: suggestMode === m ? '#B79CFF' : 'rgba(91,42,158,0.4)',
                      color: suggestMode === m ? '#B79CFF' : 'rgba(183,156,255,0.5)',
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
                  onKeyDown={e => { if (e.key === 'Enter') submitSuggestion(); }}
                  placeholder="Name a BTS song from…"
                  maxLength={300}
                  className="flex-1 border-b border-royal/60 bg-transparent text-star text-base px-2 py-2 placeholder:text-lavender/30 focus:outline-none focus:border-lavender transition-colors"
                  style={{ fontFamily: 'var(--font-vt323)' }}
                />
                <button
                  onClick={submitSuggestion}
                  disabled={!suggestText.trim() || suggestState === 'sending'}
                  className="font-pixel text-[10px] px-4 py-2 border border-lavender/40 text-lavender hover:bg-lavender/10 disabled:opacity-30 transition-colors shrink-0"
                >
                  {suggestState === 'sending' ? '…' : 'SEND'}
                </button>
              </div>
              {suggestState === 'error' && (
                <p className="font-pixel text-xs text-wrong">Couldn&apos;t send. Try again.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
