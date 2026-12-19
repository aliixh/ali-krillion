-- How many players picked each accepted answer on one day (for "N people said this" on the results page).
create index if not exists guesses_matched_answer on public.guesses (matched_answer_id);
create or replace function public.answer_pick_counts(p_day_id uuid)
returns table (answer_id uuid, n bigint)
language sql stable
set search_path = public
as $$
  select g.matched_answer_id, count(*)
  from guesses g
  join prompts p on p.id = g.prompt_id
  where p.day_id = p_day_id and g.matched_answer_id is not null
  group by g.matched_answer_id
$$;
revoke all on function public.answer_pick_counts(uuid) from public, anon, authenticated;
grant execute on function public.answer_pick_counts(uuid) to service_role;
