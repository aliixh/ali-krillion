import { createServerClient } from '@/lib/supabase-server';
import { PROMPTS_PER_DAY } from '@/lib/game-config';
import { remember } from '@/lib/server-cache';

// The results curve: today's finished plays counted in 25-point bars (0-24, 25-49, ... 475-500).
export const BUCKET_WIDTH = 25;
export const BUCKET_COUNT = (PROMPTS_PER_DAY * 100) / BUCKET_WIDTH;

// Every score is a multiple of 5, so counting in steps of 5 gives the exact number of plays per score.
// The bars and everyone's percentile are both worked out from that one count.
const STEP = 5;
const CURVE_MS = 15_000;

export async function getScoreDist(dayId: string, myScore: number, myFinishedAt: string) {
  const counts = await remember(`curve:${dayId}`, CURVE_MS, async () => {
    const { data, error } = await createServerClient().rpc('score_histogram', {
      p_day_id: dayId,
      p_width: STEP,
      p_buckets: (PROMPTS_PER_DAY * 100) / STEP + 1,
    });
    if (error) throw error;
    return (data ?? []).map(row => ({ score: row.bucket * STEP, n: Number(row.n) }));
  }, Date.parse(myFinishedAt) + 1000); // +1 s: my own score must already be saved and counted

  const buckets = Array<number>(BUCKET_COUNT).fill(0);
  let totalFinished = 0;
  let lower = 0;
  for (const { score, n } of counts) {
    buckets[Math.min(Math.floor(score / BUCKET_WIDTH), BUCKET_COUNT - 1)] += n;
    totalFinished += n;
    if (score < myScore) lower += n;
  }
  // Percentile = share of today's finished plays with a lower score.
  const percentile = totalFinished > 0 ? Math.round((lower / totalFinished) * 100) : null;

  return { buckets, totalFinished, percentile, bucketWidth: BUCKET_WIDTH };
}
