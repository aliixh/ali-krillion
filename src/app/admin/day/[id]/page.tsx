'use client';

import { useParams, useRouter } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { PROMPTS_PER_DAY } from '@/lib/game-config';

const TIER_NAMES: Record<number, string> = {
  1: 'Gangnam Style',
  2: 'Kpoppie',
  3: 'Niche B-side',
  4: 'Nugu???',
  5: '1 Monthly Listener',
};
const TIER_COLORS: Record<number, string> = {
  1: '#8C7BA8',
  2: '#B79CFF',
  3: '#E58CFF',
  4: '#FFB547',
  5: '#FFD447',
};
const TIER_POINTS: Record<number, number> = { 1: 10, 2: 30, 3: 60, 4: 85, 5: 100 };

interface Answer {
  id: string;
  text: string;
  tier: number;
  aliases: string[];
  source: string;
}

interface Prompt {
  id: string;
  position: number;
  text: string;
  answers: Answer[];
}

interface DayData {
  id: string;
  date: string;
  mode: string;
  status: string;
  day_number: number | null;
  prompts: Prompt[];
}

function DayEditor() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [day, setDay] = useState<DayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const [newAnswerInputs, setNewAnswerInputs] = useState<Record<string, Record<number, string>>>({});
  const [generatingAll, setGeneratingAll] = useState(false);
  const [generatingPrompt, setGeneratingPrompt] = useState<number | null>(null);
  const [genError, setGenError] = useState('');

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/days/${id}`, { cache: 'no-store' });
    if (!res.ok) { setLoading(false); return; }
    const data: DayData = await res.json();
    const prompts: Prompt[] = Array.from({ length: PROMPTS_PER_DAY }, (_, i) => {
      return data.prompts.find(p => p.position === i + 1) ?? {
        id: '', position: i + 1, text: '', answers: [],
      };
    });
    setDay({ ...data, prompts });
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  // Keep the editor in sync with the live answer key (e.g. changes Claude makes in Supabase):
  // reload when you come back to the tab, and every 20 s — but never while you're typing in a box.
  useEffect(() => {
    const isTyping = () => {
      const el = document.activeElement;
      return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
    };
    const refresh = () => { if (!document.hidden && !isTyping()) load(); };
    window.addEventListener('focus', refresh);
    const timer = setInterval(refresh, 20_000);
    return () => { window.removeEventListener('focus', refresh); clearInterval(timer); };
  }, [load]);

  const todayPT = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
  const [unpublished, setUnpublished] = useState(false);

  // After any edit to a scheduled (Ready, future) day, put it back to Draft so the changes
  // wait for you to press MARK READY again. A day that is live today stays live (players are mid-game).
  async function afterEdit() {
    if (!day || day.status !== 'ready' || day.date <= todayPT) return;
    const res = await fetch(`/api/admin/days/${day.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'draft' }),
    });
    if (res.ok) {
      setDay(prev => prev ? { ...prev, status: 'draft' } : prev);
      setUnpublished(true);
    }
  }

  async function savePromptText(position: number, text: string) {
    if (!day || !text.trim()) return;
    setSaving(true);
    const res = await fetch(`/api/admin/days/${day.id}/prompts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ position, text: text.trim() }),
    });
    if (res.ok) {
      const updated = await res.json() as { id: string; position: number; text: string };
      setDay(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          prompts: prev.prompts.map(p =>
            p.position === position ? { ...p, id: updated.id, text: updated.text } : p
          ),
        };
      });
      await afterEdit();
    }
    setSaving(false);
  }

  async function addAnswer(promptId: string, tier: number) {
    const text = newAnswerInputs[promptId]?.[tier]?.trim();
    if (!text || !promptId) return;
    const res = await fetch(`/api/admin/prompts/${promptId}/answers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, tier }),
    });
    if (res.ok) {
      const answer: Answer = await res.json();
      setDay(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          prompts: prev.prompts.map(p =>
            p.id === promptId ? { ...p, answers: [...p.answers, answer] } : p
          ),
        };
      });
      setNewAnswerInputs(prev => ({
        ...prev,
        [promptId]: { ...(prev[promptId] ?? {}), [tier]: '' },
      }));
      await afterEdit();
    }
  }

  async function deleteAnswer(promptId: string, answerId: string) {
    const res = await fetch(`/api/admin/prompts/${promptId}/answers?answerId=${answerId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setDay(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          prompts: prev.prompts.map(p =>
            p.id === promptId ? { ...p, answers: p.answers.filter(a => a.id !== answerId) } : p
          ),
        };
      });
      await afterEdit();
    }
  }

  async function updateAnswer(promptId: string, answerId: string, updates: { tier?: number; text?: string }) {
    // Optimistic update
    setDay(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        prompts: prev.prompts.map(p =>
          p.id !== promptId ? p : {
            ...p,
            answers: p.answers.map(a => a.id !== answerId ? a : { ...a, ...updates }),
          }
        ),
      };
    });
    const res = await fetch(`/api/admin/prompts/${promptId}/answers`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answerId, ...updates }),
    });
    if (!res.ok) await load(); // revert on failure
    else await afterEdit();
  }

  async function handleImport() {
    setImportError(''); setImportSuccess('');
    let parsed: unknown;
    try { parsed = JSON.parse(importJson); }
    catch { setImportError('Invalid JSON. Check the format and try again.'); return; }
    const res = await fetch('/api/admin/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dayId: day?.id, json: parsed }),
    });
    if (!res.ok) {
      const err = await res.json() as { error: string };
      setImportError(err.error); return;
    }
    setImportSuccess('Imported! Reloading…');
    setImportJson('');
    await afterEdit();
    await load();
    setImportSuccess('');
  }

  async function generateForPrompt(position: number) {
    if (!day) return;
    const prompt = day.prompts.find(p => p.position === position);
    if (!prompt?.text.trim()) return;
    setGenError(''); setGeneratingPrompt(position);
    try {
      const genRes = await fetch('/api/admin/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptText: prompt.text, mode: day.mode }),
      });
      const genJson = await genRes.json() as { error?: string };
      if (!genRes.ok) { setGenError(genJson.error ?? 'Generation failed.'); return; }
      const importRes = await fetch('/api/admin/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dayId: day.id, json: genJson }),
      });
      if (!importRes.ok) {
        const err = await importRes.json() as { error: string };
        setGenError(err.error); return;
      }
      await afterEdit();
      await load();
    } finally { setGeneratingPrompt(null); }
  }

  async function generateAll() {
    if (!day) return;
    setGenError(''); setGeneratingAll(true);
    const withText = day.prompts.filter(p => p.text.trim());
    for (const prompt of withText) {
      setGeneratingPrompt(prompt.position);
      try {
        const genRes = await fetch('/api/admin/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ promptText: prompt.text, mode: day.mode }),
        });
        const genJson = await genRes.json() as { error?: string };
        if (!genRes.ok) { setGenError(genJson.error ?? 'Generation failed.'); break; }
        const importRes = await fetch('/api/admin/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dayId: day.id, json: genJson }),
        });
        if (!importRes.ok) {
          const err = await importRes.json() as { error: string };
          setGenError(err.error); break;
        }
      } catch { setGenError('Network error during generation.'); break; }
    }
    setGeneratingPrompt(null); setGeneratingAll(false);
    await afterEdit();
    await load();
  }

  async function markReady() {
    if (!day) return;
    const res = await fetch(`/api/admin/days/${day.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ready' }),
    });
    if (res.ok) { setDay(prev => prev ? { ...prev, status: 'ready' } : prev); setUnpublished(false); }
  }

  async function markDraft() {
    if (!day) return;
    const res = await fetch(`/api/admin/days/${day.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'draft' }),
    });
    if (res.ok) setDay(prev => prev ? { ...prev, status: 'draft' } : prev);
  }

  if (loading) return <p className="font-pixel text-lavender text-sm animate-pulse">LOADING…</p>;
  if (!day) return <p className="font-pixel text-wrong text-sm">Day not found.</p>;

  const modeLabel = day.mode === 'bts' ? 'BTS' : 'K-POP';
  const readyCount = day.prompts.filter(p => p.id && p.answers.length >= 3).length;
  const isReady = day.status === 'ready';
  const isLiveNow = day.date <= todayPT;

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button onClick={() => router.push('/admin')} className="font-pixel text-xs text-lavender/50 hover:text-lavender">
          ← CALENDAR
        </button>
        <h1 className="font-pixel text-butter text-base">
          {day.date} · {modeLabel}
        </h1>
        <span className={`font-pixel text-xs px-2 py-1 border ${
          isReady ? 'border-butter text-butter' : 'border-lavender/40 text-lavender/60'
        }`}>
          {isReady ? (isLiveNow ? 'LIVE NOW' : 'READY') : 'DRAFT'}
        </span>
        <div className="ml-auto flex gap-2">
          <button
            onClick={generateAll}
            disabled={generatingAll || generatingPrompt !== null}
            className="font-pixel text-xs border border-lavender/60 text-lavender px-3 py-1.5 rounded hover:bg-lavender/10 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {generatingAll ? `✦ GENERATING ${generatingPrompt ?? ''}…` : '✦ GENERATE ALL'}
          </button>
          {isReady ? (
            <button onClick={markDraft} className="font-pixel text-xs border border-wrong/60 text-wrong px-3 py-1.5 rounded hover:bg-wrong/10">
              MARK DRAFT
            </button>
          ) : (
            <button
              onClick={markReady}
              disabled={readyCount < PROMPTS_PER_DAY}
              className="font-pixel text-xs bg-butter text-midnight px-4 py-1.5 rounded hover:bg-cream disabled:opacity-40 disabled:cursor-not-allowed"
              title={readyCount < PROMPTS_PER_DAY ? `${readyCount}/${PROMPTS_PER_DAY} prompts have answers` : ''}
            >
              MARK READY ({readyCount}/{PROMPTS_PER_DAY})
            </button>
          )}
        </div>
      </div>

      {unpublished && !isReady && (
        <p className="font-pixel text-xs text-butter border border-butter/60 bg-butter/10 px-3 py-2 mb-3">
          Changes not published yet. Press MARK READY to publish, or this day will not go live.
        </p>
      )}
      {isReady && isLiveNow && (
        <p className="text-sm text-lavender/80 mb-3">
          This day is live right now: every edit is saved and used for new guesses straight away.
        </p>
      )}
      {saving && <p className="font-pixel text-xs text-lavender/50 mb-2">Saving…</p>}
      {genError && (
        <div className="bg-wrong/10 border-t border-b border-wrong/40 px-3 py-2 mb-4 flex justify-between items-center">
          <p className="font-pixel text-xs text-wrong">{genError}</p>
          <button onClick={() => setGenError('')} className="text-wrong/60 hover:text-wrong text-sm">×</button>
        </div>
      )}

      {/* Import JSON */}
      <div className="bg-grape/30 border-t border-b border-royal/60 p-4 mb-8">
        <p className="font-pixel text-xs text-lavender uppercase mb-2">Import JSON (paste Claude&apos;s output)</p>
        <textarea
          value={importJson}
          onChange={e => setImportJson(e.target.value)}
          placeholder={'[\n  {\n    "prompt": "Name a BTS song",\n    "answers": [\n      { "text": "Dynamite", "tier": 1, "aliases": [] }\n    ]\n  }\n]'}
          rows={6}
          className="w-full bg-midnight border border-royal text-star text-sm px-3 py-2 rounded-lg font-mono focus:outline-none focus:border-butter resize-none"
        />
        {importError && <p className="text-wrong text-sm mt-1" style={{ fontFamily: 'var(--font-vt323), monospace' }}>{importError}</p>}
        {importSuccess && <p className="text-butter text-sm mt-1" style={{ fontFamily: 'var(--font-vt323), monospace' }}>{importSuccess}</p>}
        <button
          onClick={handleImport}
          disabled={!importJson.trim()}
          className="mt-2 bg-royal text-star font-pixel text-xs px-4 py-2 rounded hover:bg-lavender hover:text-midnight disabled:opacity-40"
        >
          IMPORT
        </button>
      </div>

      {/* Prompt slots */}
      <div className="flex flex-col gap-6">
        {day.prompts.map(prompt => (
          <PromptSlot
            key={prompt.position}
            prompt={prompt}
            newAnswerInputs={newAnswerInputs[prompt.id] ?? {}}
            generating={generatingPrompt === prompt.position}
            onNewAnswerChange={(tier, val) =>
              setNewAnswerInputs(prev => ({
                ...prev,
                [prompt.id]: { ...(prev[prompt.id] ?? {}), [tier]: val },
              }))
            }
            onSaveText={text => savePromptText(prompt.position, text)}
            onAddAnswer={tier => addAnswer(prompt.id, tier)}
            onDeleteAnswer={answerId => deleteAnswer(prompt.id, answerId)}
            onUpdateAnswer={(answerId, updates) => updateAnswer(prompt.id, answerId, updates)}
            onGenerate={() => generateForPrompt(prompt.position)}
          />
        ))}
      </div>
    </div>
  );
}

function PromptSlot({
  prompt,
  newAnswerInputs,
  generating,
  onNewAnswerChange,
  onSaveText,
  onAddAnswer,
  onDeleteAnswer,
  onUpdateAnswer,
  onGenerate,
}: {
  prompt: Prompt;
  newAnswerInputs: Record<number, string>;
  generating: boolean;
  onNewAnswerChange: (tier: number, val: string) => void;
  onSaveText: (text: string) => void;
  onAddAnswer: (tier: number) => void;
  onDeleteAnswer: (answerId: string) => void;
  onUpdateAnswer: (answerId: string, updates: { tier?: number; text?: string }) => void;
  onGenerate: () => void;
}) {
  const [text, setText] = useState(prompt.text);
  const [editing, setEditing] = useState(false);
  const textRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ answerId: string; sourceTier: number } | null>(null);
  const [dragOverTier, setDragOverTier] = useState<number | null>(null);
  const [editingAnswer, setEditingAnswer] = useState<{ id: string; text: string } | null>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const matchesSearch = (a: Answer) =>
    !query || a.text.toLowerCase().includes(query) || a.aliases.some(al => al.toLowerCase().includes(query));
  const matchCount = query ? prompt.answers.filter(matchesSearch).length : 0;

  useEffect(() => { setText(prompt.text); }, [prompt.text]);
  useEffect(() => {
    if (editingAnswer) editInputRef.current?.focus();
  }, [editingAnswer]);

  function handleBlur() {
    setEditing(false);
    if (text !== prompt.text) onSaveText(text);
  }

  function handleDragStart(e: React.DragEvent, answer: Answer) {
    dragRef.current = { answerId: answer.id, sourceTier: answer.tier };
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(e: React.DragEvent, tier: number) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverTier(tier);
  }

  function handleDrop(e: React.DragEvent, targetTier: number) {
    e.preventDefault();
    setDragOverTier(null);
    if (!dragRef.current) return;
    const { answerId, sourceTier } = dragRef.current;
    dragRef.current = null;
    if (sourceTier === targetTier) return;
    onUpdateAnswer(answerId, { tier: targetTier });
  }

  function commitAnswerEdit() {
    if (!editingAnswer) return;
    const original = prompt.answers.find(a => a.id === editingAnswer.id);
    if (original && editingAnswer.text.trim() && editingAnswer.text.trim() !== original.text) {
      onUpdateAnswer(editingAnswer.id, { text: editingAnswer.text.trim() });
    }
    setEditingAnswer(null);
  }

  const totalAnswers = prompt.answers.length;
  const hasAllTiers = ([1, 2, 3, 4, 5] as const).every(t => prompt.answers.some(a => a.tier === t));

  return (
    <div className={`border-t border-b p-4 ${
      prompt.id && totalAnswers >= 3 ? 'border-royal/50 bg-grape/20' : 'border-wrong/20 bg-wrong/5'
    }`}>
      {/* Prompt header */}
      <div className="flex items-center gap-2 mb-4">
        <span className="font-pixel text-xs text-lavender/50 shrink-0">#{prompt.position}</span>
        {editing ? (
          <input
            ref={textRef}
            value={text}
            onChange={e => setText(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={e => { if (e.key === 'Enter') textRef.current?.blur(); }}
            className="flex-1 bg-midnight border border-butter text-star px-2 py-1 rounded text-sm focus:outline-none"
            style={{ fontFamily: 'var(--font-vt323), monospace' }}
            autoFocus
          />
        ) : (
          <button
            onClick={() => setEditing(true)}
            className={`flex-1 text-left px-2 py-1 rounded text-sm hover:bg-midnight/50 transition-colors ${
              text ? 'text-star' : 'text-lavender/30 italic'
            }`}
            style={{ fontFamily: 'var(--font-vt323), monospace' }}
          >
            {text || 'Click to add prompt text…'}
          </button>
        )}
        <span className={`font-pixel text-xs shrink-0 ${
          totalAnswers >= 10 ? 'text-butter' : totalAnswers >= 3 ? 'text-lavender' : 'text-wrong/60'
        }`}>
          {totalAnswers} answers
        </span>
        {prompt.text.trim() && (
          <button
            onClick={onGenerate}
            disabled={generating}
            className="shrink-0 font-pixel text-xs border border-lavender/40 text-lavender/70 px-2 py-1 rounded hover:border-lavender hover:text-lavender disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {generating ? '✦…' : '✦ AI'}
          </button>
        )}
      </div>

      {/* Search answers (matches text and aliases) */}
      {prompt.id && prompt.answers.length > 0 && (
        <div className="flex items-center gap-2 mb-3">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => { if (e.key === 'Escape') setSearch(''); }}
            placeholder="Search answers…"
            className="flex-1 bg-midnight border border-royal/60 text-star text-sm px-3 py-1.5 rounded focus:outline-none focus:border-butter placeholder:text-lavender/30"
            style={{ fontFamily: 'var(--font-vt323), monospace' }}
          />
          {query && (
            <>
              <span className={`font-pixel text-xs shrink-0 ${matchCount ? 'text-butter' : 'text-wrong'}`}>
                {matchCount ? `${matchCount} found` : 'not found'}
              </span>
              <button
                onClick={() => setSearch('')}
                className="shrink-0 text-lavender/50 hover:text-star text-sm px-1"
                aria-label="Clear search"
              >×</button>
            </>
          )}
        </div>
      )}

      {/* Tier columns */}
      {prompt.id ? (
        <div className="grid grid-cols-5 gap-2">
          {([1, 2, 3, 4, 5] as const).map(tier => {
            const tierAnswers = prompt.answers.filter(a => a.tier === tier && matchesSearch(a));
            const isOver = dragOverTier === tier;
            return (
              <div
                key={tier}
                className={`min-h-[90px] transition-colors ${isOver ? 'outline outline-1' : ''}`}
                style={isOver ? { outlineColor: TIER_COLORS[tier], backgroundColor: TIER_COLORS[tier] + '15' } : {}}
                onDragOver={e => handleDragOver(e, tier)}
                onDragLeave={() => setDragOverTier(null)}
                onDrop={e => handleDrop(e, tier)}
              >
                <p className="font-pixel text-xs mb-2 leading-tight" style={{ color: TIER_COLORS[tier] }}>
                  {TIER_NAMES[tier]}<br />
                  <span className="text-lavender/40">+{TIER_POINTS[tier]}</span>
                </p>
                <div className="flex flex-col gap-1 mb-2">
                  {tierAnswers.map(a => (
                    <div
                      key={a.id}
                      draggable
                      onDragStart={e => handleDragStart(e, a)}
                      onDragEnd={() => { dragRef.current = null; setDragOverTier(null); }}
                      className="flex items-center gap-1 px-2 py-1 rounded cursor-grab active:cursor-grabbing"
                      style={{
                        backgroundColor: TIER_COLORS[tier] + '18',
                        border: `1px solid ${TIER_COLORS[tier]}50`,
                        color: TIER_COLORS[tier],
                        fontFamily: 'var(--font-vt323), monospace',
                        fontSize: '12px',
                      }}
                    >
                      <span className="text-lavender/30 mr-0.5 select-none text-xs">⠿</span>
                      {editingAnswer?.id === a.id ? (
                        <input
                          ref={editInputRef}
                          value={editingAnswer.text}
                          onChange={e => setEditingAnswer(prev => prev ? { ...prev, text: e.target.value } : prev)}
                          onBlur={commitAnswerEdit}
                          onKeyDown={e => {
                            if (e.key === 'Enter') commitAnswerEdit();
                            if (e.key === 'Escape') setEditingAnswer(null);
                          }}
                          className="flex-1 min-w-0 bg-transparent border-none outline-none"
                          style={{ color: TIER_COLORS[tier], fontFamily: 'var(--font-vt323), monospace', fontSize: '12px' }}
                          onClick={e => e.stopPropagation()}
                        />
                      ) : (
                        <span
                          className="flex-1 truncate cursor-text"
                          onDoubleClick={() => setEditingAnswer({ id: a.id, text: a.text })}
                          title="Double-click to edit"
                        >
                          {a.text}
                        </span>
                      )}
                      <button
                        onClick={() => onDeleteAnswer(a.id)}
                        className="text-lavender/30 hover:text-wrong shrink-0 leading-none ml-0.5"
                      >×</button>
                    </div>
                  ))}
                </div>
                {/* Add input + button */}
                <div className="flex gap-1">
                  <input
                    value={newAnswerInputs[tier] ?? ''}
                    onChange={e => onNewAnswerChange(tier, e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') onAddAnswer(tier); }}
                    placeholder="add…"
                    className="flex-1 min-w-0 bg-midnight border border-royal/40 text-lavender/70 text-xs px-2 py-1 rounded focus:outline-none focus:border-lavender/60 placeholder:text-lavender/20"
                    style={{ fontFamily: 'var(--font-vt323), monospace' }}
                  />
                  <button
                    onClick={() => onAddAnswer(tier)}
                    disabled={!(newAnswerInputs[tier] ?? '').trim()}
                    className="shrink-0 w-7 h-7 rounded flex items-center justify-center text-sm font-bold disabled:opacity-30 hover:opacity-80 transition-opacity"
                    style={{ backgroundColor: TIER_COLORS[tier] + '30', color: TIER_COLORS[tier], border: `1px solid ${TIER_COLORS[tier]}50` }}
                  >+</button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-lavender/30 text-sm" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
          Save prompt text first to add answers.
        </p>
      )}

      {!hasAllTiers && prompt.id && totalAnswers > 0 && (
        <p className="font-pixel text-xs text-wrong/60 mt-2">
          ⚠ Missing tiers: {([1,2,3,4,5] as const).filter(t => !prompt.answers.some(a => a.tier === t)).map(t => TIER_NAMES[t]).join(', ')}
        </p>
      )}
    </div>
  );
}

export default function DayEditorPage() {
  return (
    <Suspense>
      <DayEditor />
    </Suspense>
  );
}
