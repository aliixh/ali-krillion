-- One nickname per player per day, shared by the BTS and K-pop boards, and no two players
-- can use the same nickname on the same day.
alter table public.leaderboard_entries
  add column if not exists player_id text,
  add column if not exists play_date date,
  add column if not exists mode text check (mode in ('bts', 'kpop'));

-- The same name can only appear once on each day's board for a mode.
create unique index if not exists leaderboard_entries_name_per_board
  on public.leaderboard_entries (play_date, mode, lower(nickname));

-- Fast lookup of "what name did this player use today?"
create index if not exists leaderboard_entries_player_day
  on public.leaderboard_entries (player_id, play_date);
