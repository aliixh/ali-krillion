'use client';

import { useEffect, useRef, useState } from 'react';

export default function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.18;

    const onCanPlay = () => setReady(true);
    audio.addEventListener('canplaythrough', onCanPlay);

    // Resume if user had music on last time
    if (localStorage.getItem('stanillion_music') === 'on') {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    }

    return () => audio.removeEventListener('canplaythrough', onCanPlay);
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      // Fade out
      let vol = audio.volume;
      const fade = setInterval(() => {
        vol = Math.max(0, vol - 0.02);
        audio.volume = vol;
        if (vol <= 0) { clearInterval(fade); audio.pause(); audio.volume = 0.18; }
      }, 30);
      setPlaying(false);
      localStorage.setItem('stanillion_music', 'off');
    } else {
      audio.volume = 0;
      audio.play().then(() => {
        setPlaying(true);
        localStorage.setItem('stanillion_music', 'on');
        // Fade in
        let vol = 0;
        const fade = setInterval(() => {
          vol = Math.min(0.18, vol + 0.01);
          audio.volume = vol;
          if (vol >= 0.18) clearInterval(fade);
        }, 30);
      }).catch(() => {});
    }
  }

  return (
    <>
      <audio ref={audioRef} src="/music/bg.mp3" loop preload="auto" />
      <button
        onClick={toggle}
        title={playing ? 'Pause music' : 'Play music'}
        className="fixed bottom-5 left-4 z-50 transition-opacity hover:opacity-100"
        style={{ opacity: playing ? 0.6 : 0.3 }}
        aria-label={playing ? 'Pause background music' : 'Play background music'}
      >
        {/* Pixel music note SVG */}
        <svg viewBox="0 0 11 13" width="16" height="19" style={{ imageRendering: 'pixelated', display: 'block' }}>
          {playing ? (
            // Playing: filled note
            <>
              <rect x="4" y="0" width="7" height="2" fill="#B79CFF" />
              <rect x="4" y="0" width="2" height="9" fill="#B79CFF" />
              <rect x="0" y="8" width="5" height="5" fill="#B79CFF" />
              <rect x="6" y="6" width="5" height="5" fill="#B79CFF" />
            </>
          ) : (
            // Paused: outline note
            <>
              <rect x="4" y="0" width="7" height="2" fill="#5B2A9E" />
              <rect x="4" y="0" width="2" height="9" fill="#5B2A9E" />
              <rect x="0" y="8" width="5" height="5" fill="#5B2A9E" />
              <rect x="6" y="6" width="5" height="5" fill="#5B2A9E" />
            </>
          )}
        </svg>
      </button>
    </>
  );
}
