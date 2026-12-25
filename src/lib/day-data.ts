import { createServerClient } from '@/lib/supabase-server';
import { forget, remember } from '@/lib/server-cache';

// Shared, remembered copies of each day's questions and answers. Server-only: contains the answers.
// Admin edits to a live day reach players once the remembered copy expires.
const CONTENT_MS = 5 * 60_000;
const READY_DAY_MS = 60_000;

export function todayPT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

// Today's "ready" day for a mode, or null. The date is part of the key, so midnight switches days instantly.
export function getReadyDay(mode: 'bts' | 'kpop'): Promise<{ id: string } | null> {
  const date = todayPT();
  return remember(`day:${date}:${mode}`, READY_DAY_MS, async () => {
    const { data, error } = await createServerClient()
      .from('days').select('id').eq('date', date).eq('mode', mode).eq('status', 'ready').maybeSingle();
    if (error) throw error;
    return data;
  });
}

const contentKey = (dayId: string) => `content:${dayId}`;

// Every prompt of a day, in order, with its full answer list.
export function getDayPrompts(dayId: string) {
  return remember(contentKey(dayId), CONTENT_MS, async () => {
    const { data, error } = await createServerClient()
      .from('prompts')
      .select('id, position, text, answers(id, text, tier, aliases)')
      .eq('day_id', dayId)
      .order('position');
    if (error) throw error;
    return data.length > 0 ? data : null;
  });
}

export function forgetDayPrompts(dayId: string): void {
  forget(contentKey(dayId));
}

// One prompt of a day. If it isn't in the remembered copy (just added in the admin), look once more.
export async function getDayPrompt(dayId: string, promptId: string) {
  const find = async () => (await getDayPrompts(dayId))?.find(p => p.id === promptId) ?? null;
  const found = await find();
  if (found) return found;
  forgetDayPrompts(dayId);
  return find();
}
