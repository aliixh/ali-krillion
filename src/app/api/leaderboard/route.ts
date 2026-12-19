import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { notifyDay } from '@/lib/realtime-server';

// Daily leaderboard. Players opt in after finishing a mode by picking a nickname.
// Each mode has its own board, and a new board starts every day at midnight Pacific.

const TOP_N = 100;

// Words we never show on the public board. Matched anywhere in the nickname, ignoring case and spaces.
const BLOCKED = ['fuck', 'shit', 'bitch', 'cunt', 'nigg', 'fag', 'retard', 'whore', 'slut', 'rape', 'nazi', 'kys'];

function todayPT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

// Keep letters (any language, so Hangul works), numbers, spaces and a few symbols. 2 to 20 characters.
function cleanNickname(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const name = raw.normalize('NFC').replace(/[^\p{L}\p{N} _.\-♡♥★☆~]/gu, '').replace(/\s+/g, ' ').trim();
  if (name.length < 2 || name.length > 20) return null;
  const squashed = name.toLowerCase().replace(/[\s_.\-]/g, '');
  if (BLOCKED.some(w => squashed.includes(w))) return null;
  return name;
}

async function todaysDay(mode: string) {
  const supabase = createServerClient();
  const { data } = await supabase
    .from('days')
    .select('id')
    .eq('date', todayPT())
    .eq('mode', mode)
    .eq('status', 'ready')
    .single();
  return data;
}

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('mode');
  const playerId = req.nextUrl.searchParams.get('playerId');
  if (mode !== 'bts' && mode !== 'kpop') {
    return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });
  }

  const day = await todaysDay(mode);
  const supabase = createServerClient();

  // The nickname this player already used today on either board (they keep it for the whole day).
  let todaysName: string | null = null;
  if (playerId) {
    const { data: used } = await supabase
      .from('leaderboard_entries')
      .select('nickname')
      .eq('player_id', playerId)
      .eq('play_date', todayPT())
      .limit(1)
      .maybeSingle();
    todaysName = used?.nickname ?? null;
  }

  if (!day) return NextResponse.json({ entries: [], me: null, total: 0, todaysName });

  const { data: top } = await supabase
    .from('leaderboard_entries')
    .select('nickname, score, play_id')
    .eq('day_id', day.id)
    .order('score', { ascending: false })
    .order('created_at', { ascending: true })
    .limit(TOP_N);

  const { count: total } = await supabase
    .from('leaderboard_entries')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', day.id);

  // Find this player's own entry (if any) and their rank, even if they're outside the top 50.
  let me: { nickname: string; score: number; rank: number } | null = null;
  let myPlayId: string | null = null;
  if (playerId) {
    const { data: play } = await supabase
      .from('plays')
      .select('id')
      .eq('day_id', day.id)
      .eq('player_id', playerId)
      .maybeSingle();
    if (play) {
      myPlayId = play.id;
      const { data: mine } = await supabase
        .from('leaderboard_entries')
        .select('nickname, score, created_at')
        .eq('play_id', play.id)
        .maybeSingle();
      if (mine) {
        const { count: higher } = await supabase
          .from('leaderboard_entries')
          .select('id', { count: 'exact', head: true })
          .eq('day_id', day.id)
          .or(`score.gt.${mine.score},and(score.eq.${mine.score},created_at.lt.${mine.created_at})`);
        me = { nickname: mine.nickname, score: mine.score, rank: (higher ?? 0) + 1 };
      }
    }
  }

  // Ties share a rank (1, 2, 2, 4...).
  const rows = top ?? [];
  const entries = rows.map((r, i) => {
    let rank = i + 1;
    if (i > 0 && rows[i - 1].score === r.score) {
      let j = i;
      while (j > 0 && rows[j - 1].score === r.score) j--;
      rank = j + 1;
    }
    return { rank, nickname: r.nickname, score: r.score, isMe: r.play_id === myPlayId };
  });

  return NextResponse.json({ entries, me, total: total ?? 0, todaysName, dayId: day.id });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as { mode?: string; playerId?: string; nickname?: string } | null;
  const mode = body?.mode;
  if ((mode !== 'bts' && mode !== 'kpop') || typeof body?.playerId !== 'string') {
    return NextResponse.json({ error: 'mode and playerId required' }, { status: 400 });
  }
  const supabase0 = createServerClient();
  const today = todayPT();

  // If this player already joined the other board today, they keep that same name (no typing needed).
  const { data: used } = await supabase0
    .from('leaderboard_entries')
    .select('nickname')
    .eq('player_id', body.playerId)
    .eq('play_date', today)
    .limit(1)
    .maybeSingle();

  let nickname: string | null = used?.nickname ?? null;
  if (!nickname) {
    nickname = cleanNickname(body.nickname);
    if (!nickname) {
      return NextResponse.json({ error: 'Pick a nickname with 2 to 20 letters or numbers.' }, { status: 400 });
    }
    // Nobody else may use this name today, on either board. ilike with escaped wildcards = case-insensitive exact match.
    const pattern = nickname.replace(/[\\%_]/g, c => '\\' + c);
    const { data: taken } = await supabase0
      .from('leaderboard_entries')
      .select('id')
      .eq('play_date', today)
      .ilike('nickname', pattern)
      .neq('player_id', body.playerId)
      .limit(1);
    if (taken && taken.length > 0) {
      return NextResponse.json({ error: 'Someone already has that name today. Try another!' }, { status: 409 });
    }
  }

  const day = await todaysDay(mode);
  if (!day) return NextResponse.json({ error: 'No game today' }, { status: 404 });

  const supabase = createServerClient();
  // Only a finished play can join, and the score comes from the server, never from the browser.
  const { data: play } = await supabase
    .from('plays')
    .select('id, total_score, finished_at')
    .eq('day_id', day.id)
    .eq('player_id', body.playerId)
    .maybeSingle();
  if (!play || !play.finished_at) {
    return NextResponse.json({ error: 'Finish today\u2019s game first.' }, { status: 403 });
  }

  const { error } = await supabase
    .from('leaderboard_entries')
    .insert({ play_id: play.id, day_id: day.id, nickname, score: play.total_score, player_id: body.playerId, play_date: today, mode });
  if (error) {
    if (error.code === '23505') {
      const nameClash = error.message.includes('name_per_board');
      return NextResponse.json(
        { error: nameClash ? 'Someone already has that name today. Try another!' : 'You already joined today\u2019s board.' },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: 'Could not join. Try again.' }, { status: 500 });
  }
  await notifyDay(day.id, 'leaderboard'); // live-update everyone's board
  return NextResponse.json({ ok: true, nickname });
}
