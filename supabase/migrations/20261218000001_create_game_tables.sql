create table days (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  mode text not null check (mode in ('bts', 'kpop')),
  status text not null default 'draft' check (status in ('draft', 'ready')),
  day_number int,
  created_at timestamptz not null default now(),
  unique (date, mode)
);
create table prompts (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references days(id) on delete cascade,
  position smallint not null check (position between 1 and 7),
  text text not null,
  unique (day_id, position)
);
create table answers (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references prompts(id) on delete cascade,
  text text not null,
  tier smallint not null check (tier between 1 and 5),
  aliases text[] not null default '{}',
  source text not null default 'ai' check (source in ('ai', 'admin', 'player')),
  created_at timestamptz not null default now()
);
create unique index answers_unique_per_prompt on answers (prompt_id, lower(text));
create table plays (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references days(id) on delete cascade,
  player_id uuid not null,
  total_score int not null default 0 check (total_score between 0 and 700),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  unique (day_id, player_id)
);
create index plays_day_score on plays (day_id, total_score);
create table guesses (
  id uuid primary key default gen_random_uuid(),
  play_id uuid not null references plays(id) on delete cascade,
  prompt_id uuid not null references prompts(id) on delete cascade,
  typed_text text not null default '',
  matched_answer_id uuid references answers(id) on delete set null,
  points smallint not null default 0 check (points in (0, 10, 30, 60, 85, 100)),
  prompt_started_at timestamptz not null,
  time_taken_ms int,
  created_at timestamptz not null default now(),
  unique (play_id, prompt_id)
);
create index guesses_prompt on guesses (prompt_id);
create table prompt_bank (
  id uuid primary key default gen_random_uuid(),
  mode text not null check (mode in ('bts', 'kpop')),
  text text not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);
create table answer_reports (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references prompts(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);
