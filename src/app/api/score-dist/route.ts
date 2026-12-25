import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { getReadyDay } from '@/lib/day-data';
import { getScoreDist } from '@/lib/score-dist';

// Light refresh of the results curve (no answer lists). Only for players who finished today.
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('mode');
  const playerId = req.nextUrl.searchParams.get('playerId');
  if ((mode !== 'bts' && mode !== 'kpop') || !playerId) {
    return NextResponse.json({ error: 'mode and playerId required' }, { status: 400 });
  }

  const supabase = createServerClient();
  const day = await getReadyDay(mode);
  if (!day) return NextResponse.json({ error: 'No game today' }, { status: 404 });

  const { data: play } = await supabase
    .from('plays')
    .select('total_score, finished_at')
    .eq('day_id', day.id)
    .eq('player_id', playerId)
    .single();
  if (!play?.finished_at) return NextResponse.json({ error: 'Finish the game first' }, { status: 403 });

  const dist = await getScoreDist(day.id, play.total_score, play.finished_at);
  return NextResponse.json(dist, { headers: { 'Cache-Control': 'no-store' } });
}
