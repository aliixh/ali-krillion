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

  // 2. Fuzzy match — very strict for short names (V vs Jin), lenient for longer ones
  const len = normalizedTyped.length;
  const threshold = len <= 2 ? 0.0 : len <= 4 ? 0.15 : len <= 8 ? 0.35 : 0.5;

  const fuse = new Fuse(items, {
    keys: ['key'],
    threshold,
    distance: 100,
    minMatchCharLength: 2,
  });

  const results = fuse.search(normalizedTyped);
  if (results.length > 0) {
    const best = results[0].item;
    return {
      typed,
      matched: best.answer.text,
      tier: best.answer.tier as Tier,
      points: TIER_POINTS[best.answer.tier as Tier],
    };
  }

  return { typed, matched: null, tier: null, points: 0 };
}
