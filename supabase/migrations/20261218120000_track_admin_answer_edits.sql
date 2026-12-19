-- Remember which answers Ali has touched in the admin (drag, edit, add) so Claude never overwrites them.
alter table public.answers add column if not exists admin_edited_at timestamptz;
update public.answers set admin_edited_at = now() where source = 'admin' and admin_edited_at is null;

-- Log of answers Ali deleted in the admin, so Claude never re-adds them.
create table if not exists public.admin_answer_removals (
  id uuid primary key default gen_random_uuid(),
  prompt_id uuid not null references public.prompts(id) on delete cascade,
  text text not null,
  tier smallint,
  removed_at timestamptz not null default now()
);
alter table public.admin_answer_removals enable row level security;
grant all on public.admin_answer_removals to service_role;
