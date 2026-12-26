create table public.weekly_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan jsonb not null check (
    jsonb_typeof(plan) = 'object' and plan ?& array['start','preferences','sessions']
    and jsonb_typeof(plan->'preferences') = 'object'
    and jsonb_typeof(plan->'sessions') = 'array'
    and jsonb_array_length(plan->'sessions') between 1 and 7
    and octet_length(plan::text) < 32000
  )
);
alter table public.weekly_plans enable row level security;
revoke all on table public.weekly_plans from public, anon, authenticated;
grant select, insert, update on table public.weekly_plans to authenticated;

create policy "Read own plan" on public.weekly_plans
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own plan" on public.weekly_plans
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change own plan" on public.weekly_plans
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create table public.workout_results (
  user_id uuid not null references auth.users(id) on delete cascade,
  id uuid not null,
  finished_at timestamptz not null,
  performed_on date not null,
  scheduled_on date not null,
  title text not null check (char_length(title) between 1 and 40),
  planned_seconds integer not null check (planned_seconds in (300, 600, 900, 1200)),
  elapsed_seconds integer not null check (elapsed_seconds between 1 and planned_seconds),
  active_seconds integer not null check (active_seconds between 0 and elapsed_seconds),
  exercises jsonb not null check (
    jsonb_typeof(exercises) = 'array'
    and jsonb_array_length(exercises) between 3 and 4
    and octet_length(exercises::text) < 2048
  ),
  effort text check (effort in ('easy', 'right', 'hard')),
  primary key (user_id, id)
);
create index workout_results_recent on public.workout_results (user_id, finished_at desc);

alter table public.workout_results enable row level security;
revoke all on public.workout_results from public, anon, authenticated;
grant select, insert, update on public.workout_results to authenticated;

create policy "Read own results" on public.workout_results
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own results" on public.workout_results
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own results" on public.workout_results
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
