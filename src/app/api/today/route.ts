import { dayNumberFor } from '@/lib/game-config';
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

function todayPT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('mode');
  if (mode !== 'bts' && mode !== 'kpop') {
    return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });
  }

  const supabase = createServerClient();

  const { data: day, error } = await supabase
    .from('days')
    .select('id, day_number, prompts(id, position, text)')
    .eq('date', todayPT())
    .eq('mode', mode)
    .eq('status', 'ready')
    .single();

  if (error || !day) {
    return NextResponse.json({ error: 'No game available today' }, { status: 404 });
  }

  type PromptRow = { id: string; position: number; text: string };
  const prompts = (day.prompts as unknown as PromptRow[]).sort(
    (a, b) => a.position - b.position
  );

  return NextResponse.json({ dayId: day.id, dayNumber: dayNumberFor(todayPT()), mode, prompts });
}
