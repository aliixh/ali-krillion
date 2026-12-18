'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import Link from 'next/link';
import { getOrCreatePlayerId } from '@/lib/storage';
import { TIER_NAMES, TIER_COLORS, Tier } from '@/lib/types';
import TierBadge from '@/components/TierBadge';
import ScoreGraph from '@/components/ScoreGraph';

interface GuessRow {
  promptText: string;
  typedText: string;
  matched: string | null;
  tier: number | null;
  points: number;
}

interface AnswerRow {
  id: string;
  text: string;
  tier: number;
  aliases: string[];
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
  totalFinished: number;
  guesses: GuessRow[];
  prompts: PromptRow[];
}

export default function ResultsPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-midnight" />}>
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
  const [countdown, setCountdown] = useState('--:--:--');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      const playerId = getOrCreatePlayerId();
      const res = await fetch(`/api/results?mode=${mode}&playerId=${playerId}`);
      if (!res.ok) {
        if (res.status === 404) {
          router.replace(`/${mode}/play`);
          return;
        }
        setError('Could not load results.');
        return;
      }
      const json: ResultsData = await res.json();
      if (!json.finished) {
        router.replace(`/${mode}/play`);
        return;
      }
      setData(json);
    }
    load();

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
    return () => clearInterval(id);
  }, [mode, router]);

  if (error) {
    return (
      <main className="min-h-screen bg-midnight flex flex-col items-center justify-center gap-6 px-4">
        <p className="font-pixel text-wrong text-sm text-center">{error}</p>
        <Link href="/" className="bg-butter text-midnight font-pixel text-xs px-6 py-3 rounded-lg">HOME</Link>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen bg-midnight flex items-center justify-center">
        <p className="font-pixel text-lavender text-xs animate-pulse">LOADING…</p>
      </main>
    );
  }

  const { totalScore, percentile, scoreBuckets, totalFinished, guesses, prompts, dayNumber } = data;
  const streams = totalScore * 1000;
  const modeLabel = mode === 'bts' ? 'BTS' : 'K-POP';

  const scoreMessage =
    totalScore >= 600 ? '1 Monthly Listener energy 💜' :
    totalScore >= 400 ? 'Solid stan 🎤' :
    totalScore >= 200 ? 'Casual listener 🎧' :
    'New to the fandom? 👀';

  return (
    <main className="min-h-screen bg-midnight text-star px-4 py-8">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <p className="font-pixel text-[10px] text-lavender uppercase tracking-widest">
            Stanillion #{dayNumber ?? 1} · {modeLabel}
          </p>
          <h1 className="font-pixel text-butter text-2xl mt-2">RESULTS</h1>
        </div>

        {/* Score card */}
        <div className="bg-grape border-2 border-butter rounded-2xl p-6 text-center mb-6">
          <p className="font-pixel text-butter" style={{ fontSize: 'clamp(32px, 10vw, 56px)' }}>
            {totalScore}<span className="text-lavender text-xl">/700</span>
          </p>
          <p className="text-lavender mt-1 text-lg" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
            {streams.toLocaleString()} streams
          </p>
          <p className="text-star/70 mt-2 text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
            {scoreMessage}
          </p>
        </div>

        {/* Score distribution graph */}
        {totalFinished > 0 && scoreBuckets && (
          <div className="bg-grape/40 border border-royal rounded-xl px-4 pt-4 pb-3 mb-6">
            <p className="font-pixel text-[9px] text-lavender uppercase tracking-widest mb-3 text-center">
              Score Distribution
            </p>
            <ScoreGraph
              buckets={scoreBuckets}
              myBucket={Math.min(Math.floor(totalScore / 100), 6)}
              percentile={percentile}
            />
          </div>
        )}

        {/* Individual answers */}
        <div className="flex flex-col gap-2 mb-6">
          {guesses.map((g, i) => (
            <div key={i} className="bg-grape border border-royal rounded-xl p-4 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-lavender text-xs truncate" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                  {g.promptText}
                </p>
                {g.matched ? (
                  <p className="text-star font-medium mt-0.5" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                    {g.matched}
                  </p>
                ) : g.typedText ? (
                  <p className="text-wrong/70 italic mt-0.5 text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                    &ldquo;{g.typedText}&rdquo;
                  </p>
                ) : (
                  <p className="text-lavender/40 italic mt-0.5 text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                    timed out
                  </p>
                )}
              </div>
              {g.tier !== null ? (
                <TierBadge tier={g.tier as Tier} points={g.points} size="sm" />
              ) : (
                <div className="border border-wrong/40 rounded px-2 py-1">
                  <span className="font-pixel text-[8px] text-wrong/60">+0</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Answer reveal */}
        <div className="mb-6">
          <p className="font-pixel text-[10px] text-lavender uppercase tracking-widest mb-3">All Answers</p>
          {prompts.map((prompt, i) => (
            <div key={i} className="mb-2">
              <button
                onClick={() => setOpenPrompt(openPrompt === i ? null : i)}
                className="w-full text-left bg-grape/60 border border-royal rounded-xl p-3 hover:border-lavender transition-colors flex justify-between items-center"
              >
                <span className="text-star text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                  {prompt.text}
                </span>
                <span className="font-pixel text-[9px] text-lavender ml-2">
                  {openPrompt === i ? '▲' : '▼'}
                </span>
              </button>
              {openPrompt === i && (
                <div className="bg-midnight/80 border border-royal border-t-0 rounded-b-xl px-4 py-4">
                  {([1, 2, 3, 4, 5] as Tier[]).map(tier => {
                    const tierAnswers = prompt.answers.filter(a => a.tier === tier);
                    if (!tierAnswers.length) return null;
                    return (
                      <div key={tier} className="mb-3">
                        <span className="font-pixel text-[9px] uppercase" style={{ color: TIER_COLORS[tier] }}>
                          {TIER_NAMES[tier]}
                        </span>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {tierAnswers.map(a => (
                            <span
                              key={a.id}
                              className="text-sm px-2 py-1 rounded-lg border"
                              style={{
                                fontFamily: 'var(--font-pixelify), sans-serif',
                                borderColor: TIER_COLORS[tier] + '60',
                                color: TIER_COLORS[tier],
                                backgroundColor: TIER_COLORS[tier] + '15',
                              }}
                            >
                              {a.text}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Come back tomorrow */}
        <div className="text-center bg-grape/40 border border-royal rounded-xl px-4 py-4 mb-6">
          <p className="font-pixel text-[9px] text-lavender uppercase tracking-widest">Next day in</p>
          <p className="font-pixel text-butter text-xl mt-1 tabular-nums">{countdown}</p>
        </div>

        <Link
          href="/"
          className="w-full bg-royal text-star font-pixel text-xs py-3 rounded-xl text-center hover:bg-lavender hover:text-midnight transition-colors block border border-lavender/30"
        >
          ← HOME
        </Link>
      </div>
    </main>
  );
}
