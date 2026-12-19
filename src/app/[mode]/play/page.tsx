'use client';

import { Suspense, useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useRouter, notFound } from 'next/navigation';
import { getOrCreatePlayerId } from '@/lib/storage';
import { GuessResult, Tier, TIER_POINTS } from '@/lib/types';
import TimerBar from '@/components/TimerBar';
import TierBadge from '@/components/TierBadge';
import { playSound } from '@/lib/sounds';
import { PROMPTS_PER_DAY } from '@/lib/game-config';

const PROMPT_MS = 35_000;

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

// Returns true if the only differences are casing, hyphens, or whitespace
function isVisuallyIdentical(typed: string, matched: string): boolean {
  const simplify = (s: string) => s.toLowerCase().replace(/[-\s]/g, '');
  return simplify(typed.trim()) === simplify(matched);
}

export default function PlayPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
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
  // swipePhase: null = static, 'out' = old content leaving, 'in' = new content entering
  const [swipePhase, setSwipePhase] = useState<null | 'out' | 'in'>(null);
  const [lastGuess, setLastGuess] = useState<GuessResult | null>(null);
  const [timerKey, setTimerKey] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [runningScore, setRunningScore] = useState(0);
  const [gameFinished, setGameFinished] = useState(false);

  const [shaking, setShaking] = useState(false);

  // Autocorrect suggestion state
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [pendingTyped, setPendingTyped] = useState('');
  const [suggestionLoading, setSuggestionLoading] = useState(false);

  const stepRef = useRef(0);
  const playIdRef = useRef<string | null>(null);
  const dayDataRef = useRef<DayData | null>(null);
  const autoSubmitRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputValueRef = useRef('');
  const lastGuessRef = useRef<GuessResult | null>(null);

  stepRef.current = step;
  playIdRef.current = playId;
  dayDataRef.current = dayData;
  lastGuessRef.current = lastGuess;

  useEffect(() => {
    async function init() {
      try {
        const todayRes = await fetch(`/api/today?mode=${mode}`);
        if (!todayRes.ok) {
          setErrorMsg('No game available today. Check back later!');
          setShowing('error');
          return;
        }
        const today: DayData = await todayRes.json();
        setDayData(today);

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
        playSound('swoosh');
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
      setSuggestion(null);

      const currentStep = stepRef.current;
      const currentDayData = dayDataRef.current;
      const currentPlayId = playIdRef.current;

      if (!currentDayData || !currentPlayId) return;

      const prompt = currentDayData.prompts[currentStep];

      setLastGuess(null);
      setShowing('feedback');

      try {
        const res = await fetch('/api/guess', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playId: currentPlayId,
            promptId: prompt.id,
            typedText: typed.trim(),
            promptStartedAt: new Date(Date.now() - PROMPT_MS).toISOString(),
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
        playSound(guess.tier !== null ? 'correct' : 'wrong');
        setLastGuess(guess);
        setRunningScore(prev => prev + data.points);
        setGameFinished(data.finished);
      } catch {
        setLastGuess({ typed: typed.trim(), matched: null, tier: null, points: 0 });
        const isLast = currentStep + 1 >= (dayDataRef.current?.prompts.length ?? PROMPTS_PER_DAY);
        setGameFinished(isLast);
      }
    },
    []
  );

  // Check for autocorrect suggestion before committing to the server
  const handleFirstSubmit = useCallback(async (typed: string) => {
    const trimmed = typed.trim();
    if (!trimmed) return; // empty already handled by onSubmit guard

    const currentDayData = dayDataRef.current;
    const currentStep = stepRef.current;
    if (!currentDayData) { submitAnswer(typed); return; }

    const prompt = currentDayData.prompts[currentStep];

    setSuggestionLoading(true);
    try {
      const res = await fetch('/api/guess/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptId: prompt.id, typedText: trimmed }),
      });
      const data = await res.json() as { matched: string | null };

      if (!data.matched) {
        // No match — shake and let them try again
        playSound('wrong');
        setShaking(true);
        setInput('');
        inputValueRef.current = '';
      } else if (!isVisuallyIdentical(trimmed, data.matched)) {
        // Match but different spelling — show autocorrect suggestion
        setSuggestion(data.matched);
        setPendingTyped(typed);
      } else {
        // Good match — submit
        submitAnswer(typed);
      }
    } catch {
      submitAnswer(typed);
    } finally {
      setSuggestionLoading(false);
    }
  }, [submitAnswer]);

  const nextQuestion = useCallback(() => {
    if (gameFinished) {
      router.push(`/${mode}/results`);
      return;
    }

    // Scroll down a long strip: the old card rises out the top, the next one rises in from below
    playSound('swoosh');
    window.dispatchEvent(new Event('stanillion:advance')); // scroll the background sky down the strip too
    setSwipePhase('out');
    setTimeout(() => {
      inputValueRef.current = '';
      setStep(s => s + 1);
      setInput('');
      setTimerKey(k => k + 1);
      setShowing('prompt');
      setSwipePhase('in');
      setTimeout(() => {
        setSwipePhase(null);
        inputRef.current?.focus();
      }, 650);
    }, 420);
  }, [gameFinished, mode, router]);

  // Auto-submit when timer runs out — bypass suggestion check
  useEffect(() => {
    if (showing !== 'prompt') return;
    autoSubmitRef.current = setTimeout(() => submitAnswer(inputValueRef.current), PROMPT_MS);
    return () => clearTimeout(autoSubmitRef.current);
  }, [step, showing, submitAnswer]);

  useEffect(() => {
    if (showing === 'prompt') inputRef.current?.focus();
  }, [step, showing]);

  // After suggestion renders (and input is re-enabled), restore focus.
  useEffect(() => {
    if (suggestion !== null) inputRef.current?.focus();
  }, [suggestion]);

  // When a suggestion is showing, Enter on the window confirms it — works even if focus drifted.
  useEffect(() => {
    if (!suggestion) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const typed = pendingTyped;
        setSuggestion(null);
        submitAnswer(typed);
      }
      if (e.key === 'Escape') setSuggestion(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [suggestion, pendingTyped, submitAnswer]);

  // Enter on feedback screen advances to next question.
  // Uses a ref for lastGuess so this effect only re-registers when `showing` changes,
  // not each time lastGuess updates — prevents the still-held Enter key from firing nextQuestion
  // the instant lastGuess arrives from the API.
  useEffect(() => {
    if (showing !== 'feedback') return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Enter' && lastGuessRef.current !== null) nextQuestion();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showing, nextQuestion]);

  const modeLabel = mode === 'bts' ? 'BTS' : 'K-POP';
  const totalPrompts = dayData?.prompts.length ?? PROMPTS_PER_DAY;
  const prompt = dayData?.prompts[step];

  if (showing === 'error') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center gap-6">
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
      <main className="min-h-screen flex items-center justify-center">
        <p className="font-pixel text-lavender text-xs animate-pulse">LOADING…</p>
      </main>
    );
  }

  const answerDisplay = lastGuess
    ? (lastGuess.matched ?? (lastGuess.typed || null))
    : null;

  const contentClass = swipePhase === 'out'
    ? 'animate-strip-out'
    : swipePhase === 'in'
    ? 'animate-strip-in'
    : '';

  return (
    <main className="min-h-screen text-star flex flex-col px-5 pt-4 pb-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-3">
        <span className="font-pixel text-xs text-lavender/70 uppercase tracking-widest">{modeLabel}</span>
        <span className="font-pixel text-butter text-base tabular-nums">{runningScore}</span>
      </header>

      {/* Timer: bleeds edge to edge by cancelling the px-5 padding on main */}
      <div className="-mx-5">
        {showing === 'prompt'
          ? <TimerBar key={timerKey} durationMs={PROMPT_MS} />
          : <div className="w-full h-2 bg-royal/20" />
        }
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 mt-4">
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

      {/* Content area: overflow-hidden clips the slide so it never overlaps the timer/dots above */}
      <div className="flex-1 relative overflow-hidden mt-4">
        {/* Speed streaks + rail while moving down the strip */}
        {swipePhase !== null && (
          <div className="strip-streaks pointer-events-none absolute inset-0 z-10" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 37) % 100}%`,
                  animationDelay: `${(i % 5) * 60}ms`,
                  height: `${30 + ((i * 53) % 50)}%`,
                  background: i % 3 === 0 ? '#FFD447' : i % 3 === 1 ? '#B79CFF' : '#FFF3B0',
                }}
              />
            ))}
          </div>
        )}

        {/* Prompt mode */}
        {showing === 'prompt' && (
          <div className={`absolute inset-0 flex flex-col justify-center gap-8 ${contentClass}`}>
            <div className="px-2">
              <p
                className="font-pixel text-butter text-center leading-loose w-full"
                style={{ fontSize: 'clamp(18px, 5.5vw, 30px)' }}
              >
                {prompt.text}
              </p>
              {mode === 'bts' && /\b(song|songs|track|tracks|b-side|single|unreleased|cover|collab)\b/i.test(prompt.text) && (
                <p className="text-center text-lavender/90 mt-4" style={{ fontFamily: 'var(--font-vt323)', fontSize: 'clamp(15px, 4vw, 18px)' }}>
                  "BTS songs" = released under the BTS name, not solo work
                </p>
              )}
            </div>
            <div className="w-full max-w-lg mx-auto">
              <form
                className="flex flex-col gap-3"
                onSubmit={e => {
                  e.preventDefault();
                  if (!input.trim()) {
                    playSound('wrong');
                    setShaking(true);
                    return;
                  }
                  if (suggestion) {
                    const typed = pendingTyped;
                    setSuggestion(null);
                    submitAnswer(typed);
                  } else {
                    handleFirstSubmit(input);
                  }
                }}
              >
                {/* Autocorrect suggestion popup */}
                <div className="relative">
                  {suggestion && (
                    <div
                      className="absolute bottom-full left-0 right-0 mb-2 px-5 py-4 border border-butter/50 flex items-center justify-between gap-3 animate-suggestion-in"
                      style={{ background: 'rgba(46, 18, 87, 0.95)', backdropFilter: 'blur(8px)' }}
                    >
                      <span className="font-pixel text-sm truncate"><span className="text-lavender/60">did you mean </span><span className="text-butter">{suggestion}</span><span className="text-lavender/60">?</span></span>
                      <span className="font-pixel text-lavender/50 text-xs shrink-0">ENTER</span>
                    </div>
                  )}
                  <input
                    key={step}
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={e => {
                      setInput(e.target.value);
                      inputValueRef.current = e.target.value;
                      if (suggestion) setSuggestion(null);
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Escape' && suggestion) {
                        e.preventDefault();
                        setSuggestion(null);
                      }
                    }}
                    onAnimationEnd={() => setShaking(false)}
                    placeholder="Type your answer…"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="words"
                    spellCheck={false}
                    className={`w-full bg-grape/80 border-2 text-star text-lg px-4 py-3 focus:outline-none placeholder:text-lavender/40 transition-colors ${shaking ? 'border-wrong animate-shake' : 'border-royal focus:border-butter'}`}
                    style={{ fontFamily: 'var(--font-vt323), monospace' }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={suggestionLoading}
                  className="w-full bg-butter text-midnight font-pixel text-sm py-3 hover:bg-cream transition-colors btn-3d-butter disabled:opacity-50"
                >
                  {suggestionLoading ? '…' : suggestion ? 'CONFIRM' : 'SUBMIT'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Feedback mode */}
        {showing === 'feedback' && (
          <div className={`absolute inset-0 flex flex-col items-center justify-center gap-5 px-4 ${contentClass || 'animate-fade-in'}`}>
            {lastGuess === null ? (
              <p className="font-pixel text-lavender text-sm animate-pulse">CHECKING…</p>
            ) : (
              <>
                <p
                  className="text-lavender/90 text-center px-4 leading-snug"
                  style={{ fontFamily: 'var(--font-vt323)', fontSize: 'clamp(18px, 5vw, 24px)' }}
                >
                  {prompt.text}
                </p>

                {answerDisplay && (
                  <p
                    className="font-pixel text-star text-center leading-relaxed"
                    style={{ fontSize: 'clamp(24px, 7vw, 36px)' }}
                  >
                    {answerDisplay}
                  </p>
                )}

                {lastGuess.tier !== null ? (
                  <TierBadge tier={lastGuess.tier} points={TIER_POINTS[lastGuess.tier]} size="lg" />
                ) : (
                  <p className="font-pixel text-wrong text-xl">missed</p>
                )}

                <div
                  className="border-t border-b border-royal/50 px-8 py-4 text-center w-full max-w-md"
                  style={{ background: 'rgba(46, 18, 87, 0.3)' }}
                >
                  <p className="font-pixel text-sm text-lavender/90 uppercase mb-2">★ score</p>
                  <p className="font-pixel text-butter text-4xl tabular-nums">{runningScore}</p>
                </div>

                <button
                  onClick={nextQuestion}
                  className="w-full max-w-md bg-butter text-midnight font-pixel text-lg py-4 hover:bg-cream transition-colors btn-3d-butter"
                >
                  {gameFinished ? 'SEE RESULTS' : 'NEXT QUESTION'}
                </button>

                <p className="font-pixel text-sm text-lavender/80">press ENTER to continue</p>
              </>
            )}
          </div>
        )}

      </div>
    </main>
  );
}
