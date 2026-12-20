import Fuse from 'fuse.js';
import { Answer, GuessResult, TIER_POINTS, Tier } from './types';

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s*&\s*/g, ' and ') // & ↔ and
    .replace(/-/g, '')            // remove hyphens so Ji-min = Jimin
    .replace(/[.,!?'"():#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^the\s+/, '');
}

// Remove (…) and […] parts and a " - …" ending (Spotify's version tags), e.g.
// "HALA HALA (Hearts Awakened, Live Alive) (ATEEZ)" → "HALA HALA",
// "Standing Next to You - USHER Remix" → "Standing Next to You".
function stripBrackets(text: string): string {
  return text
    .replace(/\s*[([][^)\]]*[)\]]/g, ' ')
    .replace(/\s+-\s+.*$/, '')
    .trim();
}

// Drop a typed "feat./ft./featuring … (anyone)" or "prod. …" tail, misspellings included,
// e.g. "standing next to you feauturing usher" → "standing next to you".
function stripFeatTail(normalized: string): string {
  return normalized.replace(/\s(?:f(?:e[au]{0,2})?t\w*|prod\w*)\b.*$/, '').trim();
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
  const first = matchNormalized(typed, normalizedTyped, answers);
  if (first.matched) return first;

  // Second try without a "featuring …" tail the player added.
  const withoutFeat = stripFeatTail(normalizedTyped);
  if (withoutFeat && withoutFeat !== normalizedTyped) {
    return matchNormalized(typed, withoutFeat, answers);
  }
  return first;
}

function matchNormalized(typed: string, normalizedTyped: string, answers: Answer[]): GuessResult {

  const items: SearchItem[] = answers.flatMap(answer => [
    { key: normalize(answer.text), answer },
    ...answer.aliases.map(alias => ({ key: normalize(alias), answer })),
  ]);

  // Bracket parts are optional: "Mantra (JENNIE)" also accepts "mantra",
  // "eight(Prod.&Feat. SUGA of BTS)" accepts "eight".
  const shortItems: SearchItem[] = answers
    .map(answer => ({ key: normalize(stripBrackets(answer.text)), answer }))
    .filter(item => item.key && item.key !== normalize(item.answer.text));

  // 1. Exact match after normalization (full names and aliases first)
  let exact = items.find(item => item.key === normalizedTyped);
  // 1b. Then the name without its bracket parts. If two answers share it
  // (e.g. "Butterfly (BTS)" and "Butterfly (LOONA)"), pick the more common one.
  if (!exact) {
    exact = shortItems
      .filter(item => item.key === normalizedTyped)
      .sort((a, b) => a.answer.tier - b.answer.tier)[0];
  }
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

  const fuse = new Fuse([...items, ...shortItems], {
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
