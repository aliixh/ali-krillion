import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ promptId: string }> }
) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const { promptId } = await params;
  const body = await req.json() as { text: string; tier: number; aliases?: string[] };
  if (!body.text || !body.tier) {
    return NextResponse.json({ error: 'text and tier required' }, { status: 400 });
  }

  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('answers')
    .insert({
      prompt_id: promptId,
      text: body.text,
      tier: body.tier,
      aliases: body.aliases ?? [],
      source: 'admin',
      admin_edited_at: new Date().toISOString(),
    })
    .select('id, text, tier, aliases, source')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ promptId: string }> }
) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  await params;
  const body = await req.json() as { answerId: string; tier?: number; text?: string };
  if (!body.answerId) return NextResponse.json({ error: 'answerId required' }, { status: 400 });

  const supabase = createServerClient();
  // Stamp the answer so Claude knows Ali touched it and leaves it alone
  const updates: { tier?: number; text?: string; admin_edited_at: string } = { admin_edited_at: new Date().toISOString() };
  if (body.tier !== undefined) updates.tier = body.tier;
  if (body.text !== undefined) updates.text = body.text;

  const { data, error } = await supabase
    .from('answers')
    .update(updates)
    .eq('id', body.answerId)
    .select('id, text, tier, aliases, source')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ promptId: string }> }
) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const answerId = req.nextUrl.searchParams.get('answerId');
  if (!answerId) return NextResponse.json({ error: 'answerId required' }, { status: 400 });

  const supabase = createServerClient();

  // Log the removal first so Claude never re-adds an answer Ali deleted
  const { data: removed } = await supabase.from('answers').select('prompt_id, text, tier').eq('id', answerId).single();
  if (removed) {
    await supabase.from('admin_answer_removals').insert({ prompt_id: removed.prompt_id, text: removed.text, tier: removed.tier });
  }

  const { error } = await supabase.from('answers').delete().eq('id', answerId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
