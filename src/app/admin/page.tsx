'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface DayEntry {
  id: string;
  date: string;
  mode: 'bts' | 'kpop';
  status: 'draft' | 'ready';
  day_number: number | null;
}

function todayPT(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
}

function statusColor(status: string | null, date: string): string {
  if (!status) return 'border-royal/40 text-lavender/30 bg-transparent';
  const today = todayPT();
  if (date < today) return 'bg-midnight/60 border-lavender/20 text-lavender/40';
  if (date === today) return status === 'ready' ? 'bg-butter/20 border-butter text-butter' : 'bg-wrong/10 border-wrong text-wrong';
  if (status === 'ready') return 'bg-royal/30 border-lavender text-lavender';
  return 'border-royal/50 text-lavender/60 bg-transparent';
}

function statusLabel(status: string | null, date: string): string {
  if (!status) return '—';
  const today = todayPT();
  if (date < today) return status === 'ready' ? 'past' : 'draft';
  if (date === today) return status === 'ready' ? 'live' : 'draft';
  return status;
}

export default function AdminCalendar() {
  const [year, setYear] = useState(0);
  const [month, setMonth] = useState(0);
  const [days, setDays] = useState<DayEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedDay, setDraggedDay] = useState<DayEntry | null>(null);
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const dragRef = useRef<DayEntry | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
    setMonth(new Date().getMonth());
  }, []);

  const monthStr = year === 0 ? '' : `${year}-${String(month + 1).padStart(2, '0')}`;

  useEffect(() => {
    if (!monthStr) return;
    setLoading(true);
    fetch(`/api/admin/days?month=${monthStr}`)
      .then(r => r.json())
      .then((data: DayEntry[]) => { setDays(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [monthStr]);

  if (year === 0) return <p className="text-lavender text-sm animate-pulse">Loading…</p>;

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const today = todayPT();

  function getEntry(day: number, mode: 'bts' | 'kpop') {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return days.find(d => d.date === date && d.mode === mode) ?? null;
  }

  async function createDay(day: number, mode: 'bts' | 'kpop') {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const res = await fetch('/api/admin/days', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, mode }),
    });
    if (res.ok) {
      const newDay: DayEntry = await res.json();
      setDays(prev => [...prev, newDay]);
    }
  }

  async function moveDay(dayId: string, newDate: string) {
    // Optimistic update
    setDays(prev => prev.map(d => d.id === dayId ? { ...d, date: newDate } : d));
    const res = await fetch(`/api/admin/days/${dayId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: newDate }),
    });
    if (!res.ok) {
      // Revert: reload
      setLoading(true);
      fetch(`/api/admin/days?month=${monthStr}`)
        .then(r => r.json())
        .then((data: DayEntry[]) => { setDays(data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  return (
    <div>
      {/* Month nav */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={prevMonth} className="text-lavender hover:text-butter px-3 py-1 text-lg">◀</button>
        <h1 className="text-butter text-xl font-semibold">{monthNames[month]} {year}</h1>
        <button onClick={nextMonth} className="text-lavender hover:text-butter px-3 py-1 text-lg">▶</button>
      </div>

      {/* Day-of-week headers */}
      <div className="grid grid-cols-7 gap-1 mb-1 border-b border-royal/30 pb-2">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
          <div key={d} className="text-sm text-lavender/60 text-center py-1 font-medium">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      {loading ? (
        <p className="text-lavender text-sm animate-pulse py-8 text-center">Loading…</p>
      ) : (
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, idx) => {
            if (!day) return <div key={idx} />;
            const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isToday = date === today;
            const bts = getEntry(day, 'bts');
            const kpop = getEntry(day, 'kpop');
            const isNearFuture = date > today && date <= (() => {
              const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
              d.setDate(d.getDate() + 7);
              return d.toLocaleDateString('en-CA');
            })();
            const needsAttention = isNearFuture && (!bts || bts.status !== 'ready' || !kpop || kpop.status !== 'ready');
            const isDragTarget = dragOverDate === date && draggedDay && (
              (draggedDay.mode === 'bts' && !bts) ||
              (draggedDay.mode === 'kpop' && !kpop)
            );

            return (
              <div
                key={idx}
                className={`border-t border-b p-3 min-h-[110px] transition-colors ${
                  isDragTarget ? 'bg-lavender/10 border-lavender/60' :
                  isToday ? 'border-butter/50 bg-butter/5' :
                  needsAttention ? 'border-wrong/40 bg-wrong/5' :
                  'border-royal/20 bg-midnight/30'
                }`}
                onDragOver={e => {
                  if (!dragRef.current) return;
                  const mode = dragRef.current.mode;
                  const hasConflict = mode === 'bts' ? !!bts : !!kpop;
                  if (!hasConflict) {
                    e.preventDefault();
                    setDragOverDate(date);
                  }
                }}
                onDragLeave={() => setDragOverDate(null)}
                onDrop={e => {
                  e.preventDefault();
                  setDragOverDate(null);
                  if (!dragRef.current) return;
                  const d = dragRef.current;
                  if (d.date !== date) moveDay(d.id, date);
                  dragRef.current = null;
                  setDraggedDay(null);
                }}
              >
                <span className={`text-sm font-medium block mb-2 ${isToday ? 'text-butter' : 'text-lavender/60'}`}>
                  {day}
                </span>

                {/* BTS row */}
                {bts ? (
                  <div
                    draggable
                    onDragStart={e => {
                      dragRef.current = bts;
                      setDraggedDay(bts);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => { dragRef.current = null; setDraggedDay(null); setDragOverDate(null); }}
                    className="cursor-grab active:cursor-grabbing mb-1.5"
                  >
                    <Link
                      href={`/admin/day/${bts.id}`}
                      onClick={e => draggedDay && e.preventDefault()}
                      className={`block text-xs px-2 py-1.5 border ${statusColor(bts.status, date)}`}
                    >
                      BTS {statusLabel(bts.status, date)}
                    </Link>
                  </div>
                ) : (
                  <button
                    onClick={() => createDay(day, 'bts')}
                    className="block w-full text-xs px-2 py-1.5 border-t border-b border-dashed border-royal/30 text-royal/40 hover:border-lavender/60 hover:text-lavender/60 mb-1.5"
                  >
                    + BTS
                  </button>
                )}

                {/* K-pop row */}
                {kpop ? (
                  <div
                    draggable
                    onDragStart={e => {
                      dragRef.current = kpop;
                      setDraggedDay(kpop);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => { dragRef.current = null; setDraggedDay(null); setDragOverDate(null); }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <Link
                      href={`/admin/day/${kpop.id}`}
                      onClick={e => draggedDay && e.preventDefault()}
                      className={`block text-xs px-2 py-1.5 border ${statusColor(kpop.status, date)}`}
                    >
                      K-POP {statusLabel(kpop.status, date)}
                    </Link>
                  </div>
                ) : (
                  <button
                    onClick={() => createDay(day, 'kpop')}
                    className="block w-full text-xs px-2 py-1.5 border-t border-b border-dashed border-royal/30 text-royal/40 hover:border-lavender/60 hover:text-lavender/60"
                  >
                    + K-POP
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 flex gap-4 text-sm border-t border-royal/20 pt-4">
        <span className="text-lavender/40">grey = past</span>
        <span className="text-lavender/60">outline = draft</span>
        <span className="text-lavender">purple = ready</span>
        <span className="text-butter">yellow = live today</span>
        <span className="text-wrong">red = needs attention</span>
      </div>

      {/* Debug reset */}
      <div className="mt-8 border-t border-wrong/20 pt-4">
        <p className="text-xs text-wrong/50 mb-2">DEBUG — remove before publish</p>
        <div className="flex gap-2">
          {(['bts', 'kpop'] as const).map(mode => (
            <button
              key={mode}
              onClick={async () => {
                const pid = localStorage.getItem('stanillion_player_id');
                if (!pid) { alert('No player ID in localStorage'); return; }
                const res = await fetch('/api/admin/reset-play', {
                  method: 'DELETE',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ mode, playerId: pid }),
                });
                if (res.ok) alert(`Reset ${mode.toUpperCase()} play`);
                else alert('Failed: ' + (await res.text()));
              }}
              className="text-xs border-t border-b border-wrong/40 text-wrong/60 px-3 py-1.5 hover:border-wrong hover:text-wrong transition-colors"
            >
              ↺ Reset {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
