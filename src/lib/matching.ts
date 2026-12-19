import Fuse from 'fuse.js';
import { Answer, GuessResult, TIER_POINTS, Tier } from './types';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s*&\s*/g, ' and ') // & ↔ and
    .replace(/-/g, '')            // remove hyphens so Ji-min = Jimin
    .replace(/[.,!?'"():]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^the\s+/, '');
}

interface SearchItem {
  key: string;
  answer: Answer;
}

export function matchAnswer(typed: string, answers: Answer[]): GuessResult {
  if (!typed) {
    return { typed: '', matched: null, tier: null, points: 0 };
  }

  const normalizedTyped = normalize(typed);

  const items: SearchItem[] = answers.flatMap(answer => [
    { key: normalize(answer.text), answer },
    ...answer.aliases.map(alias => ({ key: normalize(alias), answer })),
  ]);

  // 1. Exact match after normalization
  const exact = items.find(item => item.key === normalizedTyped);
  if (exact) {
    return {
      typed,
      matched: exact.answer.text,
      tier: exact.answer.tier,
      points: TIER_POINTS[exact.answer.tier],
    };
  }

  // 2. Fuzzy match — only for genuine typos, not partial inputs or unrelated names
  const len = normalizedTyped.length;
  const threshold = len <= 2 ? 0.0 : len <= 4 ? 0.1 : len <= 8 ? 0.2 : 0.3;

  const fuse = new Fuse(items, {
    keys: ['key'],
    threshold,
    distance: 100,
    minMatchCharLength: 2,
  });

  const results = fuse.search(normalizedTyped);
  if (results.length > 0) {
    const best = results[0].item;
    // Proportional length guard: max allowed char difference scales with answer length
    // (~12% of matched length, min 1). Prevents partial inputs from matching long titles
    // while still forgiving 1-2 char typos on any length.
    // e.g. 8-char answer → max diff 1; 17-char → max diff 2; 25-char → max diff 3
    const maxDiff = Math.max(1, Math.round(best.key.length * 0.12));
    const diff = Math.abs(best.key.length - normalizedTyped.length);
    if (diff <= maxDiff) {
      return {
        typed,
        matched: best.answer.text,
        tier: best.answer.tier as Tier,
        points: TIER_POINTS[best.answer.tier as Tier],
      };
    }
  }

  return { typed, matched: null, tier: null, points: 0 };
}
