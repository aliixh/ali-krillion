'use client';

import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';

// Browser-side listener for the server's "something changed" pings (Supabase Realtime broadcast).
// Uses only the public publishable key: it can hear pings but cannot read any tables.
// One shared connection per day; the leaderboard and the score curve both listen on it.

type Event = 'leaderboard' | 'scores';

let client: SupabaseClient | null = null;
const channels = new Map<string, { ch: RealtimeChannel; listeners: Set<{ event: Event; cb: () => void }> }>();

function getClient() {
  if (!client) {
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
  }
  return client;
}

export function onDayChange(dayId: string, event: Event, cb: () => void): () => void {
  const supabase = getClient();
  const topic = `stanillion-day-${dayId}`;
  let entry = channels.get(topic);
  if (!entry) {
    const listeners = new Set<{ event: Event; cb: () => void }>();
    const ch = supabase.channel(topic);
    for (const ev of ['leaderboard', 'scores'] as Event[]) {
      ch.on('broadcast', { event: ev }, () => listeners.forEach(l => l.event === ev && l.cb()));
    }
    ch.subscribe();
    entry = { ch, listeners };
    channels.set(topic, entry);
  }
  const listener = { event, cb };
  entry.listeners.add(listener);

  return () => {
    const e = channels.get(topic);
    if (!e) return;
    e.listeners.delete(listener);
    if (e.listeners.size === 0) {
      supabase.removeChannel(e.ch);
      channels.delete(topic);
    }
  };
}
