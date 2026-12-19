export type Mode = 'bts' | 'kpop';
export type Tier = 1 | 2 | 3 | 4 | 5;

export const TIER_NAMES: Record<Tier, string> = {
  1: 'Gangnam Style',
  2: 'Kpoppie',
  3: 'Niche B-side',
  4: 'Nugu???',
  5: '1 Monthly Listener',
};

// BTS mode calls tier 2 "BTSpopper" instead of "Kpoppie".
export function tierName(tier: Tier, mode?: string): string {
  return tier === 2 && mode === 'bts' ? 'BTSpopper' : TIER_NAMES[tier];
}

// One-line description of each tier for the results key.
export function tierBlurb(tier: Tier, mode?: string): string {
  switch (tier) {
    case 1: return 'So mainstream your grandma knows it.';
    case 2: return `We can tell that you are a ${mode === 'bts' ? 'BTSpopper' : 'Kpoppie'}.`;
    case 3: return 'Oh, so you are a true fan.';
    case 4: return 'Literally who, what, when, where, and how??';
    case 5: return "If this had no fans, you're dead! And so are they...";
  }
}

export const TIER_POINTS: Record<Tier, number> = {
  1: 10,
  2: 30,
  3: 60,
  4: 85,
  5: 100,
};

export const TIER_COLORS: Record<Tier, string> = {
  1: '#8C7BA8',
  2: '#B79CFF',
  3: '#E58CFF',
  4: '#FFB547',
  5: '#FFD447',
};

export interface Answer {
  text: string;
  tier: Tier;
  aliases: string[];
}

export interface Prompt {
  text: string;
  answers: Answer[];
}

export interface Day {
  id: number;
  mode: Mode;
  prompts: Prompt[];
}

export interface GuessResult {
  typed: string;
  matched: string | null;
  tier: Tier | null;
  points: number;
}

export interface CompletedGame {
  mode: Mode;
  dayId: number;
  guesses: GuessResult[];
  completedAt: number;
}
