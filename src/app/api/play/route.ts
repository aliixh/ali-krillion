import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
  const { dayId, playerId } = await req.json() as { dayId: string; playerId: string };

  if (!dayId || !playerId) {
    return NextResponse.json({ error: 'dayId and playerId required' }, { status: 400 });
  }

  const supabase = createServerClient();

  // Try to insert a new play; on conflict return the existing one.
  const { error: insertError } = await supabase
    .from('plays')
    .insert({ day_id: dayId, player_id: playerId });

  // Fetch the play (whether just created or pre-existing)
  const { data: play, error: fetchError } = await supabase
    .from('plays')
    .select('id, total_score, finished_at')
    .eq('day_id', dayId)
    .eq('player_id', playerId)
    .single();

  if (fetchError || !play) {
    console.error('play fetch error', insertError, fetchError);
    return NextResponse.json({ error: 'Could not start play' }, { status: 500 });
  }

  // Count how many guesses have already been recorded (for resuming)
  const { count } = await supabase
    .from('guesses')
    .select('id', { count: 'exact', head: true })
    .eq('play_id', play.id);

  return NextResponse.json({
    playId: play.id,
    startFromIndex: count ?? 0,
    finished: play.finished_at !== null,
  });
}
