import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ dayId: string }> }
) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const { dayId } = await params;
  const supabase = createServerClient();

  const { data: day, error } = await supabase
    .from('days')
    .select('id, date, mode, status, day_number, prompts(id, position, text, answers(id, text, tier, aliases, source))')
    .eq('id', dayId)
    .single();

  if (error || !day) return NextResponse.json({ error: 'Day not found' }, { status: 404 });

  type PromptRow = { id: string; position: number; text: string; answers: unknown[] };
  const prompts = ((day.prompts as unknown as PromptRow[]) ?? [])
    .sort((a, b) => a.position - b.position)
    .map(p => ({
      ...p,
      answers: (p.answers as Array<{ tier: number } & Record<string, unknown>>)
        .sort((a, b) => a.tier - b.tier),
    }));

  return NextResponse.json({ ...day, prompts });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ dayId: string }> }
) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const { dayId } = await params;
  const body = await req.json() as { status?: string; day_number?: number; date?: string };
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('days')
    .update(body)
    .eq('id', dayId)
    .select('id, date, mode, status, day_number')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
