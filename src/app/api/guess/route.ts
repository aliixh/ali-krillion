import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { matchAnswer } from '@/lib/matching';
import { Answer, Tier, TIER_POINTS } from '@/lib/types';
import { PROMPTS_PER_DAY } from '@/lib/game-config';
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

  const result = matchAnswer(typedText ?? '', answers);

  // Find the matching answer's DB id (for the foreign key)
  const matchedDbAnswer = result.matched
    ? dbAnswers.find(a => a.text === result.matched)
    : null;

  // Record the guess — ignore conflict (duplicate guess for same prompt in same play)
  await supabase.from('guesses').upsert(
    {
      play_id: playId,
      prompt_id: promptId,
      typed_text: typedText ?? '',
      matched_answer_id: matchedDbAnswer?.id ?? null,
      points: result.points,
      prompt_started_at: promptStartedAt,
      time_taken_ms: timeTakenMs ?? null,
    },
    { onConflict: 'play_id,prompt_id', ignoreDuplicates: false }
  );

  // Count total guesses for this play to know if game is complete
  const { count: guessCount } = await supabase
    .from('guesses')
    .select('id', { count: 'exact', head: true })
    .eq('play_id', playId);

  // Finish when every prompt of this play's day has a guess (works for 5- and older 7-prompt days)
  const { data: playRow } = await supabase.from('plays').select('day_id').eq('id', playId).single();
  const { count: promptCount } = await supabase
    .from('prompts')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', playRow?.day_id ?? '');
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
    if (playRow?.day_id) await notifyDay(playRow.day_id, 'scores'); // live-update everyone's score curve
  }

  return NextResponse.json({
    matched: result.matched,
    tier: result.tier,
    points: result.points,
    tierPoints: result.tier ? TIER_POINTS[result.tier] : 0,
    finished: (guessCount ?? 0) >= totalPrompts,
  });
}
