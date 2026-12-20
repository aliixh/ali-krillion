-- Full K-pop discographies (reference data for writing answers). Source: Deezer catalog.
create table if not exists public.kpop_albums (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.kpop_artists(id) on delete cascade,
  title text not null,
  album_type text,              -- album / ep / single / compile
  release_date date,
  track_count int,
  deezer_album_id bigint unique,
  created_at timestamptz not null default now()
);
create index if not exists kpop_albums_artist on public.kpop_albums (artist_id);
alter table public.kpop_albums enable row level security;
grant all on public.kpop_albums to service_role;

alter table public.kpop_songs add column if not exists album_id uuid references public.kpop_albums(id) on delete set null;
alter table public.kpop_songs add column if not exists deezer_track_id bigint unique;
alter table public.kpop_songs add column if not exists deezer_rank int;  -- Deezer popularity (higher = more played)
alter table public.kpop_songs add column if not exists source text;      -- 'deezer' for imported rows
create index if not exists kpop_songs_artist on public.kpop_songs (artist_id);
