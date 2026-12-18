import { CompletedGame, GuessResult, Mode } from './types';

// ── Player identity ──────────────────────────────────────────

export function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('stanillion_player_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('stanillion_player_id', id);
  }
  return id;
}

// ── Completed game cache (keeps results available offline) ───

function gameKey(mode: Mode, dayId: string): string {
  return `stanillion_v1_${mode}_${dayId}`;
}

export function saveCompletedGame(mode: Mode, dayId: string, guesses: GuessResult[]): void {
  if (typeof window === 'undefined') return;
  const game: CompletedGame = {
    mode,
    dayId: dayId as unknown as number, // legacy field — stored as string now
    guesses,
    completedAt: Date.now(),
  };
  localStorage.setItem(gameKey(mode, dayId), JSON.stringify(game));
}

export function loadCompletedGame(mode: Mode, dayId: string): CompletedGame | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(gameKey(mode, dayId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as CompletedGame;
  } catch {
    return null;
  }
}

export function hasPlayedToday(mode: Mode, dayId: string): boolean {
  return loadCompletedGame(mode, dayId) !== null;
}
