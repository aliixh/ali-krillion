function mkRng(seed: number) {
  let s = seed;
  return () => { s = (Math.imul(1664525, s) + 1013904223) | 0; return (s >>> 0) / 0x100000000; };
}

const rng = mkRng(2026);

const STARS = Array.from({ length: 68 }, () => ({
  x: rng() * 100, y: rng() * 68, big: rng() > 0.85,
  delay: rng() * 6, dur: 1.5 + rng() * 2.5,
}));

const NOTES = ['♪','♫','♬','✦','♩','♪','♫','♬','✦'].map((char, i) => ({
  char, x: 3 + rng() * 93, delay: rng() * 10, dur: 7 + rng() * 5,
  color: i % 2 === 0 ? '#B79CFF' : '#FFD447', size: 11 + Math.round(rng() * 7),
}));

const STICK_COLORS = ['#B79CFF', '#FFD447', '#FF5C7A', '#E58CFF'];
const STICKS = Array.from({ length: 30 }, (_, i) => ({
  xPct: (i / 29) * 93 + rng() * 4,
  delay: rng() * 2.5, dur: 0.85 + rng() * 1.3,
  color: STICK_COLORS[Math.floor(rng() * 4)],
  h: 26 + Math.round(rng() * 20),
}));

export default function PixelBackground() {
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

      {/* Star field + soft spotlights */}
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
            <svg
              width="10"
              height={s.h}
              viewBox={`0 0 10 ${s.h}`}
              style={{ display: 'block' }}
            >
              <rect x="4" y={Math.round(s.h * 0.38)} width="2" height={Math.round(s.h * 0.62)} fill={s.color} opacity="0.45" />
              <ellipse cx="5" cy={Math.round(s.h * 0.28)} rx="4"   ry="5"   fill={s.color} opacity="0.18" />
              <ellipse cx="5" cy={Math.round(s.h * 0.28)} rx="2.8" ry="3.8" fill={s.color} opacity="0.55" />
              <ellipse cx="5" cy={Math.round(s.h * 0.28)} rx="1.2" ry="1.8" fill={s.color} opacity="1"    />
            </svg>
          </div>
        ))}
      </div>
    </div>
  );
}
