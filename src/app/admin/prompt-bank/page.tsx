'use client';

import { useEffect, useState } from 'react';

interface BankEntry {
  id: string;
  mode: 'bts' | 'kpop';
  text: string;
  used: boolean;
  created_at: string;
}

export default function PromptBank() {
  const [entries, setEntries] = useState<BankEntry[]>([]);
  const [filter, setFilter] = useState<'all' | 'bts' | 'kpop'>('all');
  const [hideUsed, setHideUsed] = useState(false);
  const [newMode, setNewMode] = useState<'bts' | 'kpop'>('bts');
  const [newText, setNewText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/prompt-bank')
      .then(r => r.json())
      .then((data: BankEntry[]) => { setEntries(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function addEntry() {
    if (!newText.trim()) return;
    const res = await fetch('/api/admin/prompt-bank', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: newMode, text: newText.trim() }),
    });
    if (res.ok) {
      const entry: BankEntry = await res.json();
      setEntries(prev => [entry, ...prev]);
      setNewText('');
    }
  }

  async function deleteEntry(id: string) {
    await fetch(`/api/admin/prompt-bank?id=${id}`, { method: 'DELETE' });
    setEntries(prev => prev.filter(e => e.id !== id));
  }

  async function toggleUsed(entry: BankEntry) {
    const res = await fetch('/api/admin/prompt-bank', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: entry.id, used: !entry.used }),
    });
    if (res.ok) {
      setEntries(prev => prev.map(e => e.id === entry.id ? { ...e, used: !e.used } : e));
    }
  }

  const filtered = entries
    .filter(e => filter === 'all' || e.mode === filter)
    .filter(e => !hideUsed || !e.used);

  return (
    <div className="max-w-2xl">
      <h1 className="font-pixel text-butter text-sm mb-6">PROMPT BANK</h1>

      {/* Add new */}
      <div className="bg-grape/40 border border-royal rounded-xl p-4 mb-6 flex flex-col gap-3">
        <div className="flex gap-2">
          <select
            value={newMode}
            onChange={e => setNewMode(e.target.value as 'bts' | 'kpop')}
            className="bg-midnight border border-royal text-lavender font-pixel text-[9px] px-2 py-2 rounded focus:outline-none"
          >
            <option value="bts">BTS</option>
            <option value="kpop">K-POP</option>
          </select>
          <input
            value={newText}
            onChange={e => setNewText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') addEntry(); }}
            placeholder="Name a BTS song from…"
            className="flex-1 bg-midnight border border-royal text-star px-3 py-2 rounded focus:outline-none focus:border-butter"
            style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}
          />
          <button
            onClick={addEntry}
            disabled={!newText.trim()}
            className="bg-butter text-midnight font-pixel text-[9px] px-4 py-2 rounded hover:bg-cream disabled:opacity-40"
          >
            ADD
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        {(['all', 'bts', 'kpop'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`font-pixel text-[9px] px-3 py-1.5 rounded border transition-colors ${
              filter === f ? 'bg-butter text-midnight border-butter' : 'border-royal text-lavender hover:border-lavender'
            }`}
          >
            {f.toUpperCase()}
          </button>
        ))}
        <button
          onClick={() => setHideUsed(h => !h)}
          className={`font-pixel text-[9px] px-3 py-1.5 rounded border transition-colors ml-auto ${
            hideUsed ? 'bg-royal text-star border-royal' : 'border-royal/40 text-lavender/50'
          }`}
        >
          {hideUsed ? 'SHOW USED' : 'HIDE USED'}
        </button>
      </div>

      {loading ? (
        <p className="font-pixel text-lavender text-xs animate-pulse">LOADING…</p>
      ) : filtered.length === 0 ? (
        <p className="text-lavender/40 text-sm" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
          No prompts yet. Add some above, or ask Claude to fill the bank.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map(e => (
            <div
              key={e.id}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors ${
                e.used ? 'border-royal/20 bg-midnight/40 opacity-50' : 'border-royal/40 bg-grape/20'
              }`}
            >
              <span className={`font-pixel text-[8px] shrink-0 ${e.mode === 'bts' ? 'text-lavender' : 'text-butter'}`}>
                {e.mode.toUpperCase()}
              </span>
              <span className="flex-1 text-sm text-star" style={{ fontFamily: 'var(--font-pixelify), sans-serif' }}>
                {e.text}
              </span>
              <button
                onClick={() => toggleUsed(e)}
                className="font-pixel text-[8px] text-lavender/40 hover:text-lavender shrink-0"
                title={e.used ? 'Mark unused' : 'Mark used'}
              >
                {e.used ? '✓' : '○'}
              </button>
              <button
                onClick={() => deleteEntry(e.id)}
                className="font-pixel text-[8px] text-lavender/30 hover:text-wrong shrink-0"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
