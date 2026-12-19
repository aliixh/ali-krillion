'use client';

import { useEffect, useState } from 'react';

interface DayEntry {
  id: string;
  date: string;
  mode: 'bts' | 'kpop';
  status: string;
  day_number: number | null;
}

interface StatsData {
  totalPlays: number;
  started: number;
  avgScore: number;
  unaccepted: Array<{
    promptId: string;
    promptText: string;
    topMisses: Array<{ text: string; count: number }>;
  }>;
}

export default function StatsPage() {
  const [days, setDays] = useState<DayEntry[]>([]);
  const [selectedDay, setSelectedDay] = useState<string>('');
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Days up to today (Pacific), this month and last month, newest first. Opens on today's BTS game.
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
    const [y, m] = today.split('-').map(Number);
    const thisMonth = `${y}-${String(m).padStart(2, '0')}`;
    const lastMonth = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
    Promise.all([thisMonth, lastMonth].map(mo => fetch(`/api/admin/days?month=${mo}`).then(r => r.json())))
      .then((lists: DayEntry[][]) => {
        const past = lists.flat()
          .filter(d => d.status === 'ready' && d.date <= today)
          .sort((a, b) => b.date.localeCompare(a.date) || a.mode.localeCompare(b.mode));
        setDays(past);
        if (past.length > 0) setSelectedDay(past[0].id);
      });
  }, []);

  useEffect(() => {
    if (!selectedDay) return;
    setLoading(true);
    setStats(null);
    fetch(`/api/admin/stats?dayId=${selectedDay}`)
      .then(r => r.json())
      .then((data: StatsData) => { setStats(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [selectedDay]);

  const selectedDayEntry = days.find(d => d.id === selectedDay);

  return (
    <div className="max-w-2xl">
      <h1 className="font-pixel text-butter text-sm mb-6">STATS</h1>

      {/* Day picker */}
      <div className="flex gap-3 items-center mb-6">
        <label className="font-pixel text-[9px] text-lavender">DAY</label>
        <select
          value={selectedDay}
          onChange={e => setSelectedDay(e.target.value)}
          className="bg-grape border border-royal text-star px-3 py-2 rounded focus:outline-none focus:border-butter"
          style={{ fontFamily: 'var(--font-vt323), monospace', fontSize: 12 }}
        >
          {days.map(d => (
            <option key={d.id} value={d.id}>
              {d.date} · {d.mode.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="font-pixel text-lavender text-xs animate-pulse">LOADING…</p>}

      {stats && selectedDayEntry && (
        <div>
          {/* Summary */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-grape/40 border border-royal rounded-xl p-4 text-center">
              <p className="font-pixel text-butter text-2xl">{stats.totalPlays}</p>
              <p className="font-pixel text-[9px] text-lavender mt-1">FINISHED GAMES</p>
              <p className="text-lavender/60 text-xs mt-1">{stats.started} started</p>
            </div>
            <div className="bg-grape/40 border border-royal rounded-xl p-4 text-center">
              <p className="font-pixel text-butter text-2xl">{stats.avgScore}</p>
              <p className="font-pixel text-[9px] text-lavender mt-1">AVG SCORE / 500</p>
            </div>
          </div>

          {/* Top unaccepted answers */}
          <h2 className="font-pixel text-[10px] text-lavender uppercase mb-3">Top missed answers (add if valid)</h2>
          {stats.unaccepted.map(prompt => (
            prompt.topMisses.length > 0 ? (
              <div key={prompt.promptId} className="mb-4">
                <p className="text-star text-sm mb-2" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
                  {prompt.promptText}
                </p>
                <div className="flex flex-wrap gap-2">
                  {prompt.topMisses.map(m => (
                    <div
                      key={m.text}
                      className="bg-grape/60 border border-royal/60 rounded px-2 py-1 flex items-center gap-2"
                    >
                      <span className="text-star text-sm" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
                        {m.text}
                      </span>
                      <span className="font-pixel text-[8px] text-lavender/60">×{m.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null
          ))}
          {stats.unaccepted.every(p => p.topMisses.length === 0) && (
            <p className="text-lavender/40 text-sm" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
              No unaccepted answers yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
