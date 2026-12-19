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
  const { error } = await supabase
    .from('prompt_bank')
    .insert({ mode: body.mode, text: body.text.trim(), source: 'player' });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
