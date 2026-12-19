import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const mode = req.nextUrl.searchParams.get('mode');
  const supabase = createServerClient();

  let query = supabase
    .from('prompt_bank')
    .select('id, mode, text, used, source, created_at')
    .order('created_at', { ascending: false });

  if (mode === 'bts' || mode === 'kpop') {
    query = query.eq('mode', mode);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const body = await req.json() as { mode: 'bts' | 'kpop'; text: string };
  if (!body.mode || !body.text) {
    return NextResponse.json({ error: 'mode and text required' }, { status: 400 });
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('prompt_bank')
    .insert({ mode: body.mode, text: body.text })
    .select('id, mode, text, used')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const supabase = createServerClient();
  const { error } = await supabase.from('prompt_bank').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const body = await req.json() as { id: string; used: boolean };
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('prompt_bank')
    .update({ used: body.used })
    .eq('id', body.id)
    .select('id, used')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
