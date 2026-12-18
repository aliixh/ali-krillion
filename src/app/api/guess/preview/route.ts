import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { matchAnswer } from '@/lib/matching';
import { Answer, Tier } from '@/lib/types';

// Runs matching server-side without saving — used for the autocorrect suggestion popup
export async function POST(req: NextRequest) {
  const { promptId, typedText } = await req.json() as { promptId: string; typedText: string };

  if (!promptId) return NextResponse.json({ error: 'promptId required' }, { status: 400 });

  const supabase = createServerClient();
  const { data: dbAnswers, error } = await supabase
    .from('answers')
    .select('id, text, tier, aliases')
    .eq('prompt_id', promptId);

  if (error || !dbAnswers) return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });

  const answers: Answer[] = dbAnswers.map(a => ({
    text: a.text,
    tier: a.tier as Tier,
    aliases: a.aliases,
  }));

  const result = matchAnswer(typedText ?? '', answers);
  return NextResponse.json({ matched: result.matched });
}
