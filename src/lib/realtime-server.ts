// Sends a tiny "something changed" ping to every open results page for one day's game.
// It carries no data: pages that hear it re-fetch through our own API. Never throws.
export async function notifyDay(dayId: string, event: 'leaderboard' | 'scores') {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) return;
  try {
    await fetch(`${url.replace(/\/$/, '')}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ topic: `stanillion-day-${dayId}`, event, payload: {} }] }),
      signal: AbortSignal.timeout(2000),
    });
  } catch {
    // A missed ping only delays the update until the next backup refresh.
  }
}
