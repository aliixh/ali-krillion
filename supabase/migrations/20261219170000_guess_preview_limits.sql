-- Counts answer checks ("is this on the list?") per play and prompt, so the check can't be used to brute-force the answer key.
create table if not exists public.guess_previews (
  play_id uuid not null references public.plays(id) on delete cascade,
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  n int not null default 0,
  primary key (play_id, prompt_id)
);
alter table public.guess_previews enable row level security;
grant all on public.guess_previews to service_role;
create index if not exists guess_previews_prompt on public.guess_previews (prompt_id);

create or replace function public.bump_guess_preview(p_play_id uuid, p_prompt_id uuid)
returns int
language sql
set search_path = public
as $$
  insert into guess_previews (play_id, prompt_id, n) values (p_play_id, p_prompt_id, 1)
  on conflict (play_id, prompt_id) do update set n = guess_previews.n + 1
  returning n
$$;
revoke all on function public.bump_guess_preview(uuid, uuid) from public, anon, authenticated;
grant execute on function public.bump_guess_preview(uuid, uuid) to service_role;
