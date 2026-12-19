import { createServerClient } from '@/lib/supabase-server';
import { PROMPTS_PER_DAY } from '@/lib/game-config';

// The results curve: today's finished plays counted in 25-point bars (0-24, 25-49, ... 475-500).
export const BUCKET_WIDTH = 25;
export const BUCKET_COUNT = (PROMPTS_PER_DAY * 100) / BUCKET_WIDTH;

export async function getScoreDist(dayId: string, myScore: number) {
  const supabase = createServerClient();
  const { data, error } = await supabase.rpc('score_histogram', {
    p_day_id: dayId,
    p_width: BUCKET_WIDTH,
    p_buckets: BUCKET_COUNT,
  });
  if (error) throw error;

  const buckets = Array<number>(BUCKET_COUNT).fill(0);
  for (const row of data ?? []) buckets[row.bucket] = Number(row.n);
  const totalFinished = buckets.reduce((a, b) => a + b, 0);

  // Percentile = share of today's finished plays with a lower score.
  const { count: lower } = await supabase
    .from('plays')
    .select('id', { count: 'exact', head: true })
    .eq('day_id', dayId)
    .not('finished_at', 'is', null)
    .lt('total_score', myScore);
  const percentile = totalFinished > 0 ? Math.round(((lower ?? 0) / totalFinished) * 100) : null;

  return { buckets, totalFinished, percentile, bucketWidth: BUCKET_WIDTH };
}
