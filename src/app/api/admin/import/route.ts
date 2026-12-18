import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

interface ImportAnswer {
  text: string;
  tier: number;
  aliases?: string[];
  notes?: string;
}

interface ImportPrompt {
  prompt: string;
  answers: ImportAnswer[];
  notes?: string;
}

export async function POST(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const body = await req.json() as { dayId: string; json: ImportPrompt | ImportPrompt[] };

  if (!body.dayId || !body.json) {
    return NextResponse.json({ error: 'dayId and json required' }, { status: 400 });
  }

  const prompts: ImportPrompt[] = Array.isArray(body.json) ? body.json : [body.json];
  const supabase = createServerClient();

  const results: { position: number; promptId: string; answersInserted: number }[] = [];

  for (let i = 0; i < prompts.length; i++) {
    const p = prompts[i];
    const position = i + 1;

    // Upsert the prompt
    const { data: promptRow, error: promptError } = await supabase
      .from('prompts')
      .upsert(
        { day_id: body.dayId, position, text: p.prompt },
        { onConflict: 'day_id,position' }
      )
      .select('id')
      .single();

    if (promptError || !promptRow) {
      return NextResponse.json({ error: `Prompt ${position}: ${promptError?.message}` }, { status: 400 });
    }

    // Delete existing AI/admin answers for this prompt, then insert fresh
    await supabase
      .from('answers')
      .delete()
      .eq('prompt_id', promptRow.id)
      .in('source', ['ai', 'admin']);

    if (p.answers?.length) {
      // Deduplicate by normalized text — keep first occurrence only
      const seen = new Set<string>();
      const unique = p.answers.filter(a => {
        const key = a.text.toLowerCase().trim();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      const rows = unique.map(a => ({
        prompt_id: promptRow.id,
        text: a.text,
        tier: a.tier,
        aliases: a.aliases ?? [],
        source: 'ai' as const,
      }));

      const { error: answerError } = await supabase.from('answers').insert(rows);
      if (answerError) {
        return NextResponse.json({ error: `Answers for prompt ${position}: ${answerError.message}` }, { status: 400 });
      }
    }

    const answersInserted = p.answers?.length
      ? (() => { const s = new Set(p.answers.map(a => a.text.toLowerCase().trim())); return s.size; })()
      : 0;
    results.push({ position, promptId: promptRow.id, answersInserted });
  }

  return NextResponse.json({ ok: true, results });
}
