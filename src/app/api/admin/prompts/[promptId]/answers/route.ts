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
    })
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

  const { error } = await supabase.from('answers').delete().eq('id', answerId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
