import { NextRequest, NextResponse } from 'next/server';
import { createServerClient as createSupabase } from '@/lib/supabase-server';
import { checkAdmin } from '@/lib/admin-auth';

// TODO: REMOVE BEFORE PUBLISHING — debug only
export async function DELETE(req: NextRequest) {
  const auth = await checkAdmin();
  if (!auth.ok) return auth.response;

  const { mode, playerId } = await req.json() as { mode: string; playerId: string };
  if (!mode || !playerId) return NextResponse.json({ error: 'mode and playerId required' }, { status: 400 });

  const supabase = createSupabase();
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });

  const { data: day } = await supabase
    .from('days')
    .select('id')
    .eq('date', today)
    .eq('mode', mode)
    .single();

  if (!day) return NextResponse.json({ error: 'no day today' }, { status: 404 });

  await supabase
    .from('plays')
    .delete()
    .eq('day_id', day.id)
    .eq('player_id', playerId);

  return NextResponse.json({ ok: true });
}
