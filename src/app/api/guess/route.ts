import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { matchAnswer } from '@/lib/matching';
import { Answer, Tier, TIER_POINTS } from '@/lib/types';
import { PROMPTS_PER_DAY, PROMPT_SECONDS } from '@/lib/game-config';
import { notifyDay } from '@/lib/realtime-server';

export async function POST(req: NextRequest) {
  const { playId, promptId, typedText, promptStartedAt, timeTakenMs } =
    await req.json() as {
      playId: string;
      promptId: string;
      typedText: string;
      promptStartedAt: string;
      timeTakenMs: number;
    };

  if (!playId || !promptId) {
    return NextResponse.json({ error: 'playId and promptId required' }, { status: 400 });
  }

  const supabase = createServerClient();

  // The play must exist and still be in progress, and the prompt must belong to that play's day.
  const { data: playRow } = await supabase.from('plays').select('day_id, finished_at').eq('id', playId).single();
  if (!playRow) return NextResponse.json({ error: 'Play not found' }, { status: 404 });
  if (playRow.finished_at) return NextResponse.json({ error: 'This game is already finished' }, { status: 409 });

  const { data: promptRow } = await supabase.from('prompts').select('day_id').eq('id', promptId).single();
  if (!promptRow || promptRow.day_id !== playRow.day_id) {
    return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
  }

  // One answer per prompt: a second try gets the first result back instead of a new score.
  const { data: existing } = await supabase
    .from('guesses')
    .select('points, answers(text, tier)')
    .eq('play_id', playId)
    .eq('prompt_id', promptId)
    .maybeSingle();
  if (existing) {
    const prev = existing.answers as unknown as { text: string; tier: number } | null;
    return NextResponse.json({
      matched: prev?.text ?? null,
      tier: prev?.tier ?? null,
      points: existing.points,
      tierPoints: prev?.tier ? TIER_POINTS[prev.tier as Tier] : 0,
      finished: false,
      repeated: true,
    });
  }

  // Too slow (40 s timer + 5 s grace for slow connections) scores 0.
  const late = typeof timeTakenMs === 'number' && timeTakenMs > PROMPT_SECONDS * 1000 + 5000;

  // Load all answers for this prompt (kept server-side — never sent to client before answering)
  const { data: dbAnswers, error: answersError } = await supabase
    .from('answers')
    .select('id, text, tier, aliases')
    .eq('prompt_id', promptId);

  if (answersError || !dbAnswers) {
    return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
  }

  // Convert to the Answer type the matching function expects
  const answers: Answer[] = dbAnswers.map(a => ({
    text: a.text,
    tier: a.tier as Tier,
    aliases: a.aliases,
  }));

  const result = late
    ? { matched: null, tier: null, points: 0 }
    : matchAnswer(String(typedText ?? '').slice(0, 200), answers);

  // Find the matching answer's DB id (for the foreign key)
  const matchedDbAnswer = result.matched
    ? dbAnswers.find(a => a.text === result.matched)
    : null;

  // Record the guess. If two requests race, the unique (play, prompt) rule keeps only the first.
  const { error: insertError } = await supabase.from('guesses').insert(
    {
      play_id: playId,
      prompt_id: promptId,
      typed_text: String(typedText ?? '').slice(0, 200),
      matched_answer_id: matchedDbAnswer?.id ?? null,
      points: result.points,
      prompt_started_at: promptStartedAt && !isNaN(Date.parse(promptStartedAt)) ? promptStartedAt : new Date().toISOString(),
      time_taken_ms: timeTakenMs ?? null,
    },
  );
  if (insertError) {
    if (insertError.code === '23505') return NextResponse.json({ error: 'Answer already recorded' }, { status: 409 });
    return NextResponse.json({ error: 'Could not save your answer. Try again.' }, { status: 500 });
  }

  // Count total guesses for this play to know if game is complete
  const { count: guessCount } = await supabase
    .from('guesses')
    .select('id', { count: 'exact', head: true })
    .eq('play_id', playId);

  // Finish when every prompt of this play's day has a guess (works for 5- and older 7-prompt days)
  const { count: promptCount } = await supabase
    .from('prompts')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', playRow.day_id);
  const totalPrompts = promptCount || PROMPTS_PER_DAY;
  if ((guessCount ?? 0) >= totalPrompts) {
    // Sum up all points and mark play finished
    const { data: allGuesses } = await supabase
      .from('guesses')
      .select('points')
      .eq('play_id', playId);

    const totalScore = (allGuesses ?? []).reduce((s, g) => s + g.points, 0);

    await supabase
      .from('plays')
      .update({ total_score: totalScore, finished_at: new Date().toISOString() })
      .eq('id', playId);
    await notifyDay(playRow.day_id, 'scores'); // live-update everyone's score curve
  }

  return NextResponse.json({
    matched: result.matched,
    tier: result.tier,
    points: result.points,
    tierPoints: result.tier ? TIER_POINTS[result.tier] : 0,
    finished: (guessCount ?? 0) >= totalPrompts,
  });
}
