import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

function todayPT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

function passwordMatches(given: string): boolean {
  const real = process.env.ADMIN_RESET_PASSWORD?.trim();
  if (!real) return false; // no password set = reset is switched off
  const a = Buffer.from(given);
  const b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Bottom-right reset button: with the admin password, deletes this browser's BTS and K-pop
// games for today (their answers and leaderboard entries go with them) so they can be replayed.
export async function POST(req: NextRequest) {
  const { playerId, password } = await req.json() as { playerId?: string; password?: string };
  if (!playerId) return NextResponse.json({ error: 'playerId required' }, { status: 400 });

  if (!passwordMatches(String(password ?? ''))) {
    await new Promise(r => setTimeout(r, 1500)); // slow down password guessing
    return NextResponse.json({ error: 'Wrong password' }, { status: 401 });
  }

  const supabase = createServerClient();
  const { data: days } = await supabase.from('days').select('id').eq('date', todayPT());
  const dayIds = (days ?? []).map(d => d.id);
  if (dayIds.length > 0) {
    const { error } = await supabase.from('plays').delete().eq('player_id', playerId).in('day_id', dayIds);
    if (error) return NextResponse.json({ error: 'Reset failed' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
