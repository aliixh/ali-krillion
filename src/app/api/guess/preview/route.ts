import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { matchAnswer } from '@/lib/matching';
import { Answer, Tier } from '@/lib/types';

// Max "is this on the list?" checks per prompt: plenty for a person in 40 seconds, useless for a script.
const MAX_CHECKS_PER_PROMPT = 25;

function todayPT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

// Runs matching server-side without saving: used for the shake-and-retry and autocorrect popup.
// Only works for a game in progress today, on a prompt of that game that isn't answered yet.
export async function POST(req: NextRequest) {
  const { playId, promptId, typedText } = await req.json() as { playId?: string; promptId?: string; typedText?: string };
  if (!playId || !promptId) return NextResponse.json({ error: 'playId and promptId required' }, { status: 400 });

  const supabase = createServerClient();

  const { data: play } = await supabase
    .from('plays')
    .select('day_id, finished_at, days!inner(date)')
    .eq('id', playId)
    .single();
  const playDate = (play?.days as unknown as { date: string } | null)?.date;
  if (!play || play.finished_at || playDate !== todayPT()) {
    return NextResponse.json({ error: 'No game in progress' }, { status: 403 });
  }

  const { data: prompt } = await supabase.from('prompts').select('day_id').eq('id', promptId).single();
  if (!prompt || prompt.day_id !== play.day_id) {
    return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
  }

  const { data: answered } = await supabase
    .from('guesses')
    .select('id')
    .eq('play_id', playId)
    .eq('prompt_id', promptId)
    .maybeSingle();
  if (answered) return NextResponse.json({ error: 'Already answered' }, { status: 409 });

  const { data: checks } = await supabase.rpc('bump_guess_preview', { p_play_id: playId, p_prompt_id: promptId });
  if ((checks ?? 0) > MAX_CHECKS_PER_PROMPT) {
    // Out of checks: tell the game to just submit what was typed.
    return NextResponse.json({ matched: null, limited: true });
  }

  const { data: dbAnswers, error } = await supabase
    .from('answers')
    .select('id, text, tier, aliases')
    .eq('prompt_id', promptId);
  if (error || !dbAnswers) return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });

  const answers: Answer[] = dbAnswers.map(a => ({ text: a.text, tier: a.tier as Tier, aliases: a.aliases }));
  const typed = String(typedText ?? '').slice(0, 200);
  const result = matchAnswer(typed, answers);
  if (!result.matched) {
    // Remember what players tried that isn't on the list (for the admin Stats page).
    const miss = typed.toLowerCase().trim().replace(/\s+/g, ' ').slice(0, 100);
    if (miss) await supabase.rpc('bump_typed_miss', { p_prompt_id: promptId, p_text: miss });
  }
  return NextResponse.json({ matched: result.matched });
}
