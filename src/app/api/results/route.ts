import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { dayNumberFor } from '@/lib/game-config';
import { getScoreDist } from '@/lib/score-dist';

function todayPT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('mode');
  const playerId = req.nextUrl.searchParams.get('playerId');

  if ((mode !== 'bts' && mode !== 'kpop') || !playerId) {
    return NextResponse.json({ error: 'mode and playerId required' }, { status: 400 });
  }

  const supabase = createServerClient();

  // Find today's day
  const { data: day } = await supabase
    .from('days')
    .select('id, day_number')
    .eq('date', todayPT())
    .eq('mode', mode)
    .eq('status', 'ready')
    .single();

  if (!day) {
    return NextResponse.json({ error: 'No game today' }, { status: 404 });
  }

  // Find this player's play
  const { data: play } = await supabase
    .from('plays')
    .select('id, total_score, finished_at')
    .eq('day_id', day.id)
    .eq('player_id', playerId)
    .single();

  if (!play) {
    return NextResponse.json({ error: 'Play not found' }, { status: 404 });
  }

  // Answers stay secret until this player has finished every prompt.
  if (!play.finished_at) {
    return NextResponse.json({ finished: false });
  }

  // Load guesses with matched answer info and prompt position
  const { data: guesses } = await supabase
    .from('guesses')
    .select('points, typed_text, matched_answer_id, answers(text, tier), prompts!inner(position, text)')
    .eq('play_id', play.id);

  type GuessRow = {
    points: number;
    typed_text: string;
    matched_answer_id: string | null;
    answers: { text: string; tier: number } | null;
    prompts: { position: number; text: string };
  };

  const sortedGuesses = ((guesses ?? []) as unknown as GuessRow[]).sort(
    (a, b) => a.prompts.position - b.prompts.position
  );

  // Load all prompts with full answer lists for the reveal
  const { data: prompts } = await supabase
    .from('prompts')
    .select('id, position, text, answers(id, text, tier, aliases)')
    .eq('day_id', day.id)
    .order('position');

  // How many players picked each accepted answer today.
  const { data: pickRows } = await supabase.rpc('answer_pick_counts', { p_day_id: day.id });
  const picks = new Map<string, number>();
  for (const row of pickRows ?? []) picks.set(row.answer_id, Number(row.n));

  // Score curve + percentile, from every finished play today.
  const { buckets, totalFinished, percentile, bucketWidth } = await getScoreDist(day.id, play.total_score);

  return NextResponse.json({
    dayId: day.id,
    dayNumber: dayNumberFor(todayPT()),
    totalScore: play.total_score,
    finished: play.finished_at !== null,
    percentile,
    scoreBuckets: buckets,
    bucketWidth,
    totalFinished,
    guesses: sortedGuesses.map(g => ({
      promptText: g.prompts.text,
      typedText: g.typed_text,
      matched: g.answers?.text ?? null,
      tier: g.answers?.tier ?? null,
      points: g.points,
      picks: g.matched_answer_id ? picks.get(g.matched_answer_id) ?? 1 : null,
    })),
    prompts: (prompts ?? []).map(p => ({
      ...p,
      answers: p.answers.map(a => ({ ...a, picks: picks.get(a.id) ?? 0 })),
    })),
  });
}
