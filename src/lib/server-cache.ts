// A small memory on the server, so many players can share one trip to Supabase.
// Each running copy of the server has its own memory; anything forgotten is simply loaded again.

type Entry = { startedAt: number; value: Promise<unknown> };
const store = new Map<string, Entry>();
const MAX_ENTRIES = 100;

// Returns the remembered value if it is younger than `maxAgeMs`, otherwise loads it.
// Requests that arrive while it is loading share the same trip.
// `notBefore`: never return something loaded before this moment (e.g. before my own score was saved).
// Failed loads and empty (null) results are not remembered.
export function remember<T>(key: string, maxAgeMs: number, load: () => Promise<T>, notBefore = 0): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && now - hit.startedAt < maxAgeMs && hit.startedAt >= notBefore) return hit.value as Promise<T>;

  const value = load();
  const entry: Entry = { startedAt: now, value };
  store.delete(key); // re-adding moves it to the end, so the oldest entries are dropped first
  store.set(key, entry);
  if (store.size > MAX_ENTRIES) store.delete(store.keys().next().value!);

  const forgetThis = () => { if (store.get(key) === entry) store.delete(key); };
  value.then(v => { if (v == null) forgetThis(); }, forgetThis);
  return value;
}

export function forget(key: string): void {
  store.delete(key);
}
