import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
  const body = await req.json() as { mode?: string; text?: string };
  if (!body.text?.trim() || (body.mode !== 'bts' && body.mode !== 'kpop')) {
    return NextResponse.json({ error: 'mode and text required' }, { status: 400 });
  }
  if (body.text.trim().length > 300) {
    return NextResponse.json({ error: 'Too long (max 300 characters)' }, { status: 400 });
  }

  const supabase = createServerClient();

  // Spam guard: at most 60 suggestions an hour from everyone together, and no exact repeats.
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { count: recent } = await supabase
    .from('prompt_bank')
    .select('id', { count: 'exact', head: true })
    .eq('source', 'player')
    .gte('created_at', hourAgo);
  if ((recent ?? 0) >= 60) {
    return NextResponse.json({ error: 'Lots of suggestions right now. Try again later!' }, { status: 429 });
  }
  const { data: dupe } = await supabase
    .from('prompt_bank')
    .select('id')
    .eq('mode', body.mode)
    .ilike('text', body.text.trim().replace(/[\\%_]/g, c => '\\' + c))
    .limit(1);
  if (dupe && dupe.length > 0) return NextResponse.json({ ok: true }); // already have it

  const { error } = await supabase
    .from('prompt_bank')
    .insert({ mode: body.mode, text: body.text.trim(), source: 'player' });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
