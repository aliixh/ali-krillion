'use client';

import { Suspense, useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { getOrCreatePlayerId } from '@/lib/storage';
import { GuessResult, Mode, Tier, TIER_POINTS } from '@/lib/types';
import TimerBar from '@/components/TimerBar';
import TierBadge from '@/components/TierBadge';

const PROMPT_MS = 25_000;

interface PromptInfo {
  id: string;
  position: number;
  text: string;
}

interface DayData {
  dayId: string;
  dayNumber: number | null;
  prompts: PromptInfo[];
}

export default function PlayPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-midnight" />}>
      <PlayPage />
    </Suspense>
  );
}

function PlayPage() {
  const params = useParams();
  const router = useRouter();
  const mode = params.mode as string;

  if (mode !== 'bts' && mode !== 'kpop') notFound();

  const [dayData, setDayData] = useState<DayData | null>(null);
  const [playId, setPlayId] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState('');
  const [showing, setShowing] = useState<'loading' | 'prompt' | 'feedback' | 'error'>('loading');
  const [lastGuess, setLastGuess] = useState<GuessResult | null>(null);
  const [timerKey, setTimerKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [runningScore, setRunningScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);

  const stepRef = useRef(0);
  const playIdRef = useRef<string | null>(null);
  const dayDataRef = useRef<DayData | null>(null);
  const autoSubmitRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  stepRef.current = step;
  playIdRef.current = playId;
  dayDataRef.current = dayData;

  // Load day data and start/resume play
  useEffect(() => {
    async function init() {
      try {
        // 1. Get today's day
        const todayRes = await fetch(`/api/today?mode=${mode}`);
        if (!todayRes.ok) {
          setErrorMsg('No game available today. Check back later!');
          setShowing('error');
          return;
        }
        const today: DayData = await todayRes.json();
        setDayData(today);

        // 2. Start or resume the play
        const pid = getOrCreatePlayerId();
        const playRes = await fetch('/api/play', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dayId: today.dayId, playerId: pid }),
        });
        if (!playRes.ok) throw new Error('Could not start play');

        const { playId: newPlayId, startFromIndex, finished } = await playRes.json() as {
          playId: string;
          startFromIndex: number;
          finished: boolean;
        };

        if (finished) {
          router.replace(`/${mode}/results`);
          return;
        }

        setPlayId(newPlayId);
        setStep(startFromIndex);
        setTimerKey(k => k + 1);
        setShowing('prompt');
      } catch (err) {
        console.error(err);
        setErrorMsg('Something went wrong loading the game.');
        setShowing('error');
      }
    }
    init();
  }, [mode, router]);

  const submitAnswer = useCallback(
    async (typed: string) => {
      clearTimeout(autoSubmitRef.current);

      const currentStep = stepRef.current;
      const currentDayData = dayDataRef.current;
      const currentPlayId = playIdRef.current;

      if (!currentDayData || !currentPlayId) return;

      const prompt = currentDayData.prompts[currentStep];

      setLastGuess(null);     // show CHECKING… state
      setShowing('feedback');

      try {
        const res = await fetch('/api/guess', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playId: currentPlayId,
            promptId: prompt.id,
            typedText: typed.trim(),
            promptStartedAt: new Date(Date.now() - (PROMPT_MS - (PROMPT_MS * timerKey))).toISOString(),
            timeTakenMs: null,
          }),
        });

        const data = await res.json() as {
          matched: string | null;
          tier: number | null;
          points: number;
          finished: boolean;
        };

        const guess: GuessResult = {
          typed: typed.trim(),
          matched: data.matched,
          tier: data.tier as Tier | null,
          points: data.points,
        };
        setLastGuess(guess);
        setRunningScore(prev => prev + data.points);
        setGameFinished(data.finished);
      } catch {
        setLastGuess({ typed: typed.trim(), matched: null, tier: null, points: 0 });
        const isLast = currentStep + 1 >= (dayDataRef.current?.prompts.length ?? 7);
        setGameFinished(isLast);
      }
    },
    [mode, router, timerKey]
  );

  const nextQuestion = useCallback(() => {
    if (gameFinished) {
      router.push(`/${mode}/results`);
      return;
    }
    const nextStep = stepRef.current + 1;
    setStep(nextStep);
    setInput('');
    setTimerKey(k => k + 1);
    setShowing('prompt');
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [gameFinished, mode, router]);

  // Auto-submit timer for each prompt
  useEffect(() => {
    if (showing !== 'prompt') return;
    autoSubmitRef.current = setTimeout(() => submitAnswer(''), PROMPT_MS);
    return () => clearTimeout(autoSubmitRef.current);
  }, [step, showing, submitAnswer]);

  // Focus input when prompt appears
  useEffect(() => {
    if (showing === 'prompt') inputRef.current?.focus();
  }, [step, showing]);

  const modeLabel = mode === 'bts' ? 'Stanillion: BTS' : 'Stanillion: K-pop';
  const totalPrompts = dayData?.prompts.length ?? 7;
  const prompt = dayData?.prompts[step];

  if (showing === 'error') {
    return (
      <main className="min-h-screen bg-midnight flex flex-col items-center justify-center px-4 text-center gap-6">
        <p className="font-pixel text-wrong text-sm">{errorMsg}</p>
        <button
          onClick={() => router.push('/')}
          className="bg-butter text-midnight font-pixel text-xs px-6 py-3 rounded-lg"
        >
          HOME
        </button>
      </main>
    );
  }

  if (showing === 'loading' || !prompt) {
    return (
      <main className="min-h-screen bg-midnight flex items-center justify-center">
        <p className="font-pixel text-lavender text-xs animate-pulse">LOADING…</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-midnight text-star flex flex-col items-center px-4 pt-6 pb-10">
      <header className="w-full max-w-xl flex justify-between items-center mb-6">
        <span className="font-pixel text-[10px] text-lavender uppercase">{modeLabel}</span>
        <span className="font-pixel text-[10px] text-lavender">{step + 1} / {totalPrompts}</span>
      </header>

      {showing === 'prompt'
        ? <TimerBar key={timerKey} durationMs={PROMPT_MS} />
        : <div className="w-full max-w-xl h-2 bg-royal/20 rounded-full" />
      }

      <div className="flex gap-2 mt-4">
        {Array.from({ length: totalPrompts }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-colors ${
              i < step || (i === step && showing === 'feedback')
                ? 'bg-butter'
                : i === step
                ? 'bg-lavender'
                : 'bg-royal/50'
            }`}
          />
        ))}
      </div>

      <div className="w-full max-w-xl mt-10 mb-8 px-2">
        <p
          className="font-pixel text-butter text-center leading-loose"
          style={{ fontSize: 'clamp(14px, 4vw, 20px)' }}
        >
          {prompt.text}
        </p>
      </div>

      {showing === 'prompt' && (
        <form
          className="w-full max-w-xl flex flex-col gap-3"
          onSubmit={e => { e.preventDefault(); submitAnswer(input); }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Type your answer…"
            autoComplete="off"
            autoCorrect="on"
            autoCapitalize="words"
            spellCheck={false}
            className="w-full bg-grape border-2 border-royal text-star text-lg px-4 py-3 rounded-lg focus:outline-none focus:border-butter placeholder:text-lavender/40 transition-colors"
            style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}
          />
          <button
            type="submit"
            className="w-full bg-butter text-midnight font-pixel text-xs py-3 rounded-lg hover:bg-cream transition-colors active:scale-95"
          >
            SUBMIT
          </button>
          <button
            type="button"
            onClick={() => submitAnswer('')}
            className="w-full font-pixel text-[9px] text-lavender/40 hover:text-lavender/70 transition-colors py-1"
          >
            SKIP
          </button>
        </form>
      )}

      {showing === 'feedback' && (
        <div className="w-full max-w-xl flex flex-col items-center gap-5 py-4 animate-fade-in">
          {lastGuess === null ? (
            <p className="font-pixel text-lavender text-xs animate-pulse mt-6">CHECKING…</p>
          ) : (
            <>
              {lastGuess.tier !== null ? (
                <>
                  <TierBadge tier={lastGuess.tier} points={TIER_POINTS[lastGuess.tier]} size="lg" />
                  {lastGuess.matched && lastGuess.matched.toLowerCase() !== lastGuess.typed.toLowerCase() && (
                    <p className="text-lavender/70 text-sm text-center" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                      autocorrected → <span className="text-star">{lastGuess.matched}</span>
                    </p>
                  )}
                  {lastGuess.matched && lastGuess.matched.toLowerCase() === lastGuess.typed.toLowerCase() && (
                    <p className="text-star text-lg text-center" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                      ✓ {lastGuess.matched}
                    </p>
                  )}
                </>
              ) : (
                <div className="border-2 border-wrong rounded-xl px-8 py-6 text-center">
                  <p className="font-pixel text-wrong text-xs mb-2">NOT ON OUR LIST</p>
                  {lastGuess.typed ? (
                    <p className="text-lavender text-base" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                      &ldquo;{lastGuess.typed}&rdquo;
                    </p>
                  ) : (
                    <p className="text-lavender/50 text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                      time&apos;s up
                    </p>
                  )}
                </div>
              )}

              {/* Running score */}
              <div className="bg-grape/60 border border-royal rounded-xl px-8 py-3 text-center">
                <p className="font-pixel text-[9px] text-lavender/60 uppercase mb-1">score so far</p>
                <p className="font-pixel text-butter text-2xl tabular-nums">
                  {runningScore}<span className="text-lavender/50 text-base"> / {(step + 1) * 100}</span>
                </p>
              </div>

              <button
                onClick={nextQuestion}
                className="w-full bg-butter text-midnight font-pixel text-xs py-3 rounded-lg hover:bg-cream transition-colors active:scale-95 mt-2"
              >
                {gameFinished ? 'SEE RESULTS →' : 'NEXT QUESTION →'}
              </button>
            </>
          )}
        </div>
      )}
    </main>
  );
}
