'use client';

import { useState } from 'react';

// Top-left message-bubble button. Opens a small pop-up where players can suggest a question.
export default function SuggestBubble() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'bts' | 'kpop'>('bts');
  const [text, setText] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');

  function send() {
    if (!text.trim()) return;
    setState('sending');
    fetch('/api/suggest-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, text: text.trim() }),
    })
      .then(r => setState(r.ok ? 'done' : 'error'))
      .catch(() => setState('error'));
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Suggest a question"
        title="Suggest a question"
        className="fixed top-4 left-[4.5rem] sm:left-[5.5rem] z-40 w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center border-2 border-lavender/70 text-lavender hover:text-butter hover:border-butter transition-colors btn-3d"
        style={{ background: 'rgba(46, 18, 87, 0.7)', backdropFilter: 'blur(8px)' }}
      >
        {/* Pixel speech bubble */}
        <svg width="30" height="28" viewBox="0 0 15 14" style={{ imageRendering: 'pixelated' }} fill="currentColor" aria-hidden="true">
          <rect x="2" y="0" width="11" height="1" />
          <rect x="1" y="1" width="1" height="1" /><rect x="13" y="1" width="1" height="1" />
          <rect x="0" y="2" width="1" height="6" /><rect x="14" y="2" width="1" height="6" />
          <rect x="1" y="8" width="1" height="1" /><rect x="13" y="8" width="1" height="1" />
          <rect x="2" y="9" width="11" height="1" />
          <rect x="3" y="10" width="2" height="1" /><rect x="3" y="11" width="1" height="2" />
          <rect x="4" y="4" width="1" height="2" /><rect x="7" y="4" width="1" height="2" /><rect x="10" y="4" width="1" height="2" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-24"
          style={{ background: 'rgba(20,10,38,0.8)', backdropFilter: 'blur(6px)' }}
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md p-6 border-2 border-lavender animate-suggestion-in"
            style={{ background: 'rgba(46, 18, 87, 0.9)' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <p className="font-pixel text-base text-lavender uppercase tracking-widest">Suggest a question</p>
              <button onClick={() => setOpen(false)} aria-label="Close" className="font-pixel text-lg text-lavender hover:text-butter">×</button>
            </div>
            {state === 'done' ? (
              <div className="flex flex-col items-center gap-2 py-3">
                <p className="text-butter text-2xl text-center" style={{ fontFamily: 'var(--font-vt323), monospace' }}>
                  Thanks! I&apos;ll consider it 💜
                </p>
                <SuggestAgainButton onClick={() => { setText(''); setState('idle'); }} />
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex gap-2">
                  {(['bts', 'kpop'] as const).map(m => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className="font-pixel text-sm px-4 py-2 border transition-colors"
                      style={{
                        borderColor: mode === m ? '#B79CFF' : 'rgba(183,156,255,0.45)',
                        color: mode === m ? '#FBF7FF' : 'rgba(183,156,255,0.85)',
                        background: mode === m ? 'rgba(183,156,255,0.18)' : 'transparent',
                      }}
                    >
                      {m === 'bts' ? 'BTS' : 'K-POP'}
                    </button>
                  ))}
                </div>
                <input
                  autoFocus
                  value={text}
                  onChange={e => { setText(e.target.value); setState('idle'); }}
                  onKeyDown={e => { if (e.key === 'Enter') send(); }}
                  placeholder="Name a BTS song from..."
                  maxLength={300}
                  className="w-full border-b-2 border-lavender/60 bg-transparent text-star text-2xl px-2 py-2 placeholder:text-lavender/70 focus:outline-none focus:border-butter"
                  style={{ fontFamily: 'var(--font-vt323), monospace' }}
                />
                <button
                  onClick={send}
                  disabled={!text.trim() || state === 'sending'}
                  className="bg-butter text-midnight font-pixel text-sm py-3 hover:bg-cream transition-colors btn-3d-butter disabled:opacity-40"
                >
                  {state === 'sending' ? '...' : 'SEND'}
                </button>
                {state === 'error' && (
                  <p className="text-wrong text-lg text-center" style={{ fontFamily: 'var(--font-vt323), monospace' }}>Couldn&apos;t send. Try again.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// Small pixel "redo" arrow shown after a suggestion is sent, to send another one.
export function SuggestAgainButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 mx-auto text-lavender hover:text-butter transition-colors"
      style={{ fontFamily: 'var(--font-vt323), monospace' }}
      aria-label="Suggest another question"
      title="Suggest another"
    >
      <svg viewBox="0 0 12 12" width="20" height="20" style={{ imageRendering: 'pixelated' }} aria-hidden="true">
        {/* circular arrow, drawn in pixels */}
        <rect x="3" y="1" width="6" height="2" fill="currentColor" />
        <rect x="1" y="3" width="2" height="6" fill="currentColor" />
        <rect x="3" y="9" width="6" height="2" fill="currentColor" />
        <rect x="9" y="6" width="2" height="3" fill="currentColor" />
        <rect x="9" y="0" width="2" height="5" fill="currentColor" />
        <rect x="6" y="3" width="5" height="2" fill="currentColor" />
      </svg>
      <span className="text-xl">suggest another</span>
    </button>
  );
}
