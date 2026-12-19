-- Answers players typed that were not on the list (including shake-and-retry attempts), for the admin Stats page.
create table if not exists public.typed_misses (
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 100),
  n int not null default 0,
  last_at timestamptz not null default now(),
  primary key (prompt_id, text)
);
alter table public.typed_misses enable row level security;
grant all on public.typed_misses to service_role;

create or replace function public.bump_typed_miss(p_prompt_id uuid, p_text text)
returns void
language sql
set search_path = public
as $$
  insert into typed_misses (prompt_id, text, n) values (p_prompt_id, p_text, 1)
  on conflict (prompt_id, text) do update set n = typed_misses.n + 1, last_at = now()
$$;
revoke all on function public.bump_typed_miss(uuid, text) from public, anon, authenticated;
grant execute on function public.bump_typed_miss(uuid, text) to service_role;
