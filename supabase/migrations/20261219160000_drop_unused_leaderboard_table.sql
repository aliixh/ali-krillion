-- The hand-made "leaderboard" table was never used by the app (it uses leaderboard_entries) and allowed public inserts.
alter publication supabase_realtime drop table public.leaderboard;
drop table if exists public.leaderboard;
