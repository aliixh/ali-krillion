import { dayNumberFor } from '@/lib/game-config';
import { NextRequest, NextResponse } from 'next/server';
import { getDayPrompts, getReadyDay, todayPT } from '@/lib/day-data';

export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('mode');
  if (mode !== 'bts' && mode !== 'kpop') {
    return NextResponse.json({ error: 'Invalid mode' }, { status: 400 });
  }

  const day = await getReadyDay(mode).catch(() => null);
  const dayPrompts = day && await getDayPrompts(day.id).catch(() => null);
  if (!day || !dayPrompts) {
    return NextResponse.json({ error: 'No game available today' }, { status: 404 });
  }

  // Only the question texts: never send the answers here.
  const prompts = dayPrompts.map(({ id, position, text }) => ({ id, position, text }));

  return NextResponse.json({ dayId: day.id, dayNumber: dayNumberFor(todayPT()), mode, prompts });
}
