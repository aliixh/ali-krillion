import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { PROMPTS_PER_DAY, dayNumberFor } from '@/lib/game-config';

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

  // Percentile: share of finished plays today with a lower score
  const { count: totalFinished } = await supabase
    .from('plays')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', day.id)
    .not('finished_at', 'is', null);

  const { count: lowerScores } = await supabase
    .from('plays')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', day.id)
    .not('finished_at', 'is', null)
    .lt('total_score', play.total_score);

  const percentile =
    totalFinished && totalFinished > 0
      ? Math.round(((lowerScores ?? 0) / totalFinished) * 100)
      : null;

  // Score histogram: one 100-point bucket per prompt (0-99, 100-199, ... up to MAX_SCORE).
  // Counted in the database so it stays right with any number of players.
  const buckets: number[] = await Promise.all(
    Array.from({ length: PROMPTS_PER_DAY }, async (_, i) => {
      let q = supabase
        .from('plays')
        .select('id', { count: 'exact', head: true })
        .eq('day_id', day.id)
        .not('finished_at', 'is', null)
        .gte('total_score', i * 100);
      if (i < PROMPTS_PER_DAY - 1) q = q.lt('total_score', (i + 1) * 100);
      const { count } = await q;
      return count ?? 0;
    })
  );

  return NextResponse.json({
    dayId: day.id,
    dayNumber: dayNumberFor(todayPT()),
    totalScore: play.total_score,
    finished: play.finished_at !== null,
    percentile,
    scoreBuckets: buckets,
    totalFinished: totalFinished ?? 0,
    guesses: sortedGuesses.map(g => ({
      promptText: g.prompts.text,
      typedText: g.typed_text,
      matched: g.answers?.text ?? null,
      tier: g.answers?.tier ?? null,
      points: g.points,
    })),
    prompts: prompts ?? [],
  });
}
