'use client';

import { useEffect, useState } from 'react';

function mkRng(seed: number) {
  let s = seed;
  return () => { s = (Math.imul(1664525, s) + 1013904223) | 0; return (s >>> 0) / 0x100000000; };
}

const rng = mkRng(2026);

const STARS = Array.from({ length: 68 }, () => ({
  x: rng() * 100, y: rng() * 100, big: rng() > 0.85,
  delay: rng() * 6, dur: 1.5 + rng() * 2.5,
}));

// Music notes in a mix of sizes, from small to big
const NOTE_SIZES = [22, 30, 38, 48, 58, 26, 44, 34, 64, 28, 40, 52, 24, 36];
const NOTES = ['♪','♫','♬','✦','♩','♪','♫','♬','✦','♪','♩','♫','♬','♪'].map((char, i) => ({
  char, x: 3 + rng() * 90, delay: rng() * 12, dur: 8 + rng() * 6,
  color: i % 3 === 0 ? '#FFD447' : i % 3 === 1 ? '#B79CFF' : '#E58CFF', size: NOTE_SIZES[i],
}));

const STICK_COLORS = ['#B79CFF', '#FFD447', '#FF5C7A', '#E58CFF'];
// Bigger lightsticks: a pixel handle with a glowing round head
const STICKS = Array.from({ length: 16 }, () => ({
  delay: rng() * 2.5, dur: 0.85 + rng() * 1.3,
  color: STICK_COLORS[Math.floor(rng() * 4)],
  h: 70 + Math.round(rng() * 45),
}));

// The sky is a long vertical strip. Each time the player moves to the next question,
// the play page fires 'stanillion:advance' and the stars scroll up, like the camera moving down.
const STEP_VH = 45;

export default function PixelBackground() {
  const [pos, setPos] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const onAdvance = () => { setAnimate(true); setPos(p => p + STEP_VH); };
    window.addEventListener('stanillion:advance', onAdvance);
    return () => window.removeEventListener('stanillion:advance', onAdvance);
  }, []);

  // After a scroll finishes past one full screen, jump back by a screen (the sky repeats, so it looks seamless).
  function onScrollEnd() {
    if (pos >= 100) { setAnimate(false); setPos(p => p - 100); }
  }

  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    >
      {/* CRT scan-line texture */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom,transparent 0px,transparent 3px,rgba(0,0,0,0.055) 3px,rgba(0,0,0,0.055) 4px)',
          zIndex: 4,
        }}
      />

      {/* Soft spotlights: stay still (only the stars scroll), so there is no seam line */}
      <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
        <defs>
          <radialGradient id="bg-spot-l" cx="27%" cy="0%" r="65%">
            <stop offset="0%" stopColor="#B79CFF" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#B79CFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bg-spot-r" cx="73%" cy="0%" r="65%">
            <stop offset="0%" stopColor="#FFD447" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#FFD447" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="27%" cy="25%" rx="28%" ry="85%" fill="url(#bg-spot-l)" />
        <ellipse cx="73%" cy="25%" rx="28%" ry="85%" fill="url(#bg-spot-r)" />
      </svg>

      {/* Star field on a long strip (two identical copies stacked so it can loop) */}
      <div
        className="absolute left-0 right-0 top-0"
        style={{
          zIndex: 1,
          height: '200vh',
          transform: `translateY(-${pos}vh)`,
          transition: animate ? 'transform 1.1s cubic-bezier(0.45, 0, 0.2, 1)' : 'none',
        }}
        onTransitionEnd={onScrollEnd}
      >
        {[0, 1].map(copy => (
          <svg key={copy} className="block w-full" style={{ height: '100vh' }}>
          {STARS.map((s, i) => (
            <rect
              key={i}
              x={`${s.x}%`}
              y={`${s.y}%`}
              width={s.big ? 2 : 1}
              height={s.big ? 2 : 1}
              fill="#FBF7FF"
              opacity="0.5"
              style={{ animation: `twinkle ${s.dur.toFixed(2)}s ${s.delay.toFixed(2)}s ease-in-out infinite alternate` }}
            />
          ))}
        </svg>
        ))}
      </div>

      {/* Pixel idol — left (arms up, purple) */}
      <div
        className="absolute"
        style={{ left: '7%', bottom: '13%', zIndex: 2, animation: 'idol-float 3.2s 0.3s ease-in-out infinite' }}
      >
        <svg width="40" height="88" viewBox="0 0 24 52" style={{ imageRendering: 'pixelated', opacity: 0.42 }}>
          <rect x="1"  y="0"  width="2"  height="8"  fill="#FFD447" /> {/* mic */}
          <rect x="0"  y="4"  width="6"  height="4"  fill="#B79CFF" /> {/* arm L up */}
          <rect x="18" y="4"  width="6"  height="4"  fill="#B79CFF" /> {/* arm R up */}
          <rect x="8"  y="0"  width="8"  height="8"  fill="#B79CFF" /> {/* head */}
          <rect x="6"  y="10" width="12" height="10" fill="#B79CFF" /> {/* body */}
          <rect x="6"  y="22" width="4"  height="14" fill="#B79CFF" /> {/* leg L */}
          <rect x="14" y="22" width="4"  height="14" fill="#B79CFF" /> {/* leg R */}
          <rect x="4"  y="36" width="6"  height="4"  fill="#B79CFF" /> {/* foot L */}
          <rect x="14" y="36" width="6"  height="4"  fill="#B79CFF" /> {/* foot R */}
        </svg>
      </div>

      {/* Pixel idol — center (mic out, gold) */}
      <div
        className="absolute"
        style={{ left: '50%', transform: 'translateX(-50%)', bottom: '13%', zIndex: 2, animation: 'idol-float 2.8s 0.9s ease-in-out infinite' }}
      >
        <svg width="46" height="96" viewBox="0 0 24 52" style={{ imageRendering: 'pixelated', opacity: 0.42 }}>
          <rect x="21" y="0"  width="2"  height="8"  fill="#B79CFF" /> {/* mic */}
          <rect x="18" y="2"  width="6"  height="4"  fill="#FFD447" /> {/* arm R up */}
          <rect x="0"  y="12" width="6"  height="4"  fill="#FFD447" /> {/* arm L out */}
          <rect x="8"  y="0"  width="8"  height="8"  fill="#FFD447" /> {/* head */}
          <rect x="5"  y="10" width="14" height="10" fill="#FFD447" /> {/* body */}
          <rect x="5"  y="22" width="5"  height="14" fill="#FFD447" /> {/* leg L */}
          <rect x="14" y="22" width="5"  height="14" fill="#FFD447" /> {/* leg R */}
          <rect x="3"  y="36" width="7"  height="4"  fill="#FFD447" /> {/* foot L */}
          <rect x="14" y="36" width="7"  height="4"  fill="#FFD447" /> {/* foot R */}
        </svg>
      </div>

      {/* Pixel idol — right (kick pose, pink) */}
      <div
        className="absolute"
        style={{ right: '7%', bottom: '13%', zIndex: 2, animation: 'idol-float 3.6s 1.5s ease-in-out infinite' }}
      >
        <svg width="40" height="88" viewBox="0 0 24 52" style={{ imageRendering: 'pixelated', opacity: 0.42 }}>
          <rect x="18" y="4"  width="6"  height="4"  fill="#E58CFF" /> {/* arm R up */}
          <rect x="0"  y="10" width="5"  height="4"  fill="#E58CFF" /> {/* arm L */}
          <rect x="8"  y="0"  width="8"  height="8"  fill="#E58CFF" /> {/* head */}
          <rect x="6"  y="10" width="12" height="10" fill="#E58CFF" /> {/* body */}
          <rect x="6"  y="22" width="4"  height="14" fill="#E58CFF" /> {/* leg L */}
          <rect x="14" y="20" width="4"  height="10" fill="#E58CFF" /> {/* leg R (up) */}
          <rect x="14" y="29" width="8"  height="4"  fill="#E58CFF" /> {/* kick */}
          <rect x="4"  y="36" width="6"  height="4"  fill="#E58CFF" /> {/* foot L */}
        </svg>
      </div>

      {/* Floating music notes */}
      {NOTES.map((n, i) => (
        <div
          key={i}
          className="absolute select-none"
          style={{
            left: `${n.x.toFixed(1)}%`,
            bottom: '9%',
            fontSize: n.size,
            color: n.color,
            opacity: 0,
            zIndex: 3,
            animation: `float-note ${n.dur.toFixed(1)}s ${n.delay.toFixed(1)}s linear infinite`,
          }}
        >
          {n.char}
        </div>
      ))}

      {/* Lightstick crowd */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-end"
        style={{ padding: '0 1%', zIndex: 3 }}
      >
        {STICKS.map((s, i) => (
          <div
            key={i}
            style={{
              width: `${(100 / STICKS.length).toFixed(2)}%`,
              display: 'flex',
              justifyContent: 'center',
              transformOrigin: 'bottom center',
              animation: `sway ${s.dur.toFixed(2)}s ${s.delay.toFixed(2)}s ease-in-out infinite alternate`,
            }}
          >
            <svg width="34" height={s.h} viewBox={`0 0 34 ${s.h}`} style={{ display: 'block', imageRendering: 'pixelated' }}>
              {/* glow */}
              <circle cx="17" cy="15" r="16" fill={s.color} opacity="0.16" />
              {/* round head */}
              <circle cx="17" cy="15" r="11" fill={s.color} opacity="0.6" />
              <circle cx="17" cy="15" r="6" fill="#FFF3B0" opacity="0.85" />
              {/* collar */}
              <rect x="10" y="26" width="14" height="5" fill={s.color} opacity="0.7" />
              {/* handle */}
              <rect x="13" y="31" width="8" height={s.h - 31} fill={s.color} opacity="0.45" />
              <rect x="13" y="38" width="8" height="3" fill="#140A26" opacity="0.35" />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
