const cache: Record<string, HTMLAudioElement> = {};

export function playSound(name: 'swoosh' | 'correct' | 'wrong') {
  if (typeof window === 'undefined') return;
  if (!cache[name]) {
    cache[name] = new Audio(`/sounds/${name}.mp3`);
  }
  const audio = cache[name];
  audio.currentTime = 0;
  audio.play().catch(() => {});
}
