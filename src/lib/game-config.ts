// How many prompts each daily mode has. Change this one number to change the game length.
export const PROMPTS_PER_DAY = 5;
export const PROMPT_SECONDS = 40; // timer per prompt, used by the play page and the server check
// Best possible score: every prompt answered with a tier-5 (100-point) answer.
export const MAX_SCORE = PROMPTS_PER_DAY * 100;

// Stanillion #1 is this date (Pacific time). Every later day's number counts up from here,
// so a day keeps the right number even if it is dragged to a new date in the admin calendar.
export const LAUNCH_DATE = '2026-12-19';

export function dayNumberFor(date: string): number {
  const ms = Date.parse(`${date}T00:00:00Z`) - Date.parse(`${LAUNCH_DATE}T00:00:00Z`);
  return Math.round(ms / 86_400_000) + 1;
}
