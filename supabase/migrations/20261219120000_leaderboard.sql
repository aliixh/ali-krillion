-- Daily leaderboard: a player can opt in after finishing a mode, with a nickname.
-- One entry per play, so one per player per mode per day. Each day/mode is its own board.
create table if not exists public.leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  play_id uuid not null unique references public.plays(id) on delete cascade,
  day_id uuid not null references public.days(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 20),
  score integer not null,
  created_at timestamptz not null default now()
);

create index if not exists leaderboard_entries_board_idx
  on public.leaderboard_entries (day_id, score desc, created_at);

-- Same pattern as the other game tables: RLS on, no policies, only the server's secret key reads/writes.
alter table public.leaderboard_entries enable row level security;
grant all on public.leaderboard_entries to service_role;
