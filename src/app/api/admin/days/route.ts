import { NextRequest, NextResponse } from 'next/server';
import { createServerClient as createSupabase } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const month = req.nextUrl.searchParams.get('month'); // YYYY-MM
  const supabase = createSupabase();

  let query = supabase
    .from('days')
    .select('id, date, mode, status, day_number')
    .order('date')
    .order('mode');

  if (month) {
    query = query.gte('date', `${month}-01`).lte('date', `${month}-31`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const body = await req.json() as { date: string; mode: 'bts' | 'kpop'; day_number?: number };
  if (!body.date || !body.mode) {
    return NextResponse.json({ error: 'date and mode required' }, { status: 400 });
  }

  const supabase = createSupabase();

  const { data, error } = await supabase
    .from('days')
    .insert({ date: body.date, mode: body.mode, status: 'draft', day_number: body.day_number ?? null })
    .select('id, date, mode, status, day_number')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
