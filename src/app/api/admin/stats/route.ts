import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const dayId = req.nextUrl.searchParams.get('dayId');
  if (!dayId) return NextResponse.json({ error: 'dayId required' }, { status: 400 });

  const supabase = createServerClient();

  // Total plays and average score
  const { data: plays } = await supabase
    .from('plays')
    .select('total_score')
    .eq('day_id', dayId)
    .not('finished_at', 'is', null);

  const totalPlays = plays?.length ?? 0;
  const { count: started } = await supabase
    .from('plays')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', dayId);
  const avgScore = totalPlays
    ? Math.round((plays ?? []).reduce((s, p) => s + p.total_score, 0) / totalPlays)
    : 0;

  // Top unaccepted answers per prompt
  const { data: prompts } = await supabase
    .from('prompts')
    .select('id, position, text')
    .eq('day_id', dayId)
    .order('position');

  const unaccepted: Array<{ promptId: string; promptText: string; topMisses: Array<{ text: string; count: number }> }> = [];

  for (const prompt of prompts ?? []) {
    const { data: guesses } = await supabase
      .from('guesses')
      .select('typed_text')
      .eq('prompt_id', prompt.id)
      .is('matched_answer_id', null)
      .neq('typed_text', '');

    const counts: Record<string, number> = {};
    for (const g of guesses ?? []) {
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
