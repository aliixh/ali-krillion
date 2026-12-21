import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

const PAGE_SIZE = 1000;

export async function GET(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const dayId = req.nextUrl.searchParams.get('dayId');
  if (!dayId) return NextResponse.json({ error: 'dayId required' }, { status: 400 });

  const supabase = createServerClient();

  // Finished games and average score. Supabase returns at most 1,000 rows per request, so the
  // database does the counting: one row per score (0-500) with how many games got it.
  const { data: scores, error: scoresError } = await supabase.rpc('score_histogram', {
    p_day_id: dayId,
    p_width: 1,
    p_buckets: 501,
  });
  if (scoresError) return NextResponse.json({ error: scoresError.message }, { status: 500 });

  let totalPlays = 0;
  let scoreSum = 0;
  for (const row of scores ?? []) {
    totalPlays += Number(row.n);
    scoreSum += Number(row.bucket) * Number(row.n);
  }
  const avgScore = totalPlays ? Math.round(scoreSum / totalPlays) : 0;

  const { count: started } = await supabase
    .from('plays')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', dayId);

  // Top unaccepted answers per prompt
  const { data: prompts } = await supabase
    .from('prompts')
    .select('id, position, text')
    .eq('day_id', dayId)
    .order('position');

  const unaccepted: Array<{ promptId: string; promptText: string; topMisses: Array<{ text: string; count: number }> }> = [];

  for (const prompt of prompts ?? []) {
    // Read every wrong guess, 1,000 at a time (Supabase's limit per request).
    const guesses: Array<{ typed_text: string }> = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      const { data: page, error } = await supabase
        .from('guesses')
        .select('typed_text')
        .eq('prompt_id', prompt.id)
        .is('matched_answer_id', null)
        .neq('typed_text', '')
        .order('id')
        .range(from, from + PAGE_SIZE - 1);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      guesses.push(...page);
      if (page.length < PAGE_SIZE) break;
    }

    const counts: Record<string, number> = {};
    for (const g of guesses) {
      const t = g.typed_text.toLowerCase().trim().replace(/\s+/g, ' ');
      if (t) counts[t] = (counts[t] ?? 0) + 1;
    }
    // Plus the shake-and-retry attempts that never became a final answer.
    const { data: misses } = await supabase
      .from('typed_misses')
      .select('text, n')
      .eq('prompt_id', prompt.id)
      .order('n', { ascending: false })
      .limit(50);
    for (const m of misses ?? []) counts[m.text] = Math.max(counts[m.text] ?? 0, m.n);

    const topMisses = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([text, count]) => ({ text, count }));

    unaccepted.push({ promptId: prompt.id, promptText: prompt.text, topMisses });
  }

  return NextResponse.json({ totalPlays, started: started ?? 0, avgScore, unaccepted });
}
