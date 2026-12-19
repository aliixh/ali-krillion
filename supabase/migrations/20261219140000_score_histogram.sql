-- Counts today's finished plays in fixed-width score buckets in one query, for the results curve.
create index if not exists plays_day_finished_score
  on public.plays (day_id, total_score) where finished_at is not null;

create or replace function public.score_histogram(p_day_id uuid, p_width int, p_buckets int)
returns table (bucket int, n bigint)
language sql stable
set search_path = public
as $$
  select least(total_score / p_width, p_buckets - 1) as bucket, count(*) as n
  from plays
  where day_id = p_day_id and finished_at is not null
  group by 1
$$;

revoke all on function public.score_histogram(uuid, int, int) from public, anon, authenticated;
grant execute on function public.score_histogram(uuid, int, int) to service_role;
