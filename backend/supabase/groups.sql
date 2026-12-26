-- Apply after schema.sql. Group members see display names, never account emails.
create schema if not exists keep_private;
revoke all on schema keep_private from public, anon;
grant usage on schema keep_private to authenticated;

create table public.fitness_groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check(length(btrim(name)) between 1 and 48),
  creator uuid not null references auth.users(id) on delete cascade,
  invite_code text not null unique default upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),
  created_at timestamptz not null default now()
);
create index groups_by_creator on public.fitness_groups(creator);

create table public.group_members (
  group_id uuid references public.fitness_groups(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  nickname text not null check(length(btrim(nickname)) between 1 and 28),
  joined_at timestamptz not null default now(),
  primary key(group_id,user_id)
);
create index memberships_by_user on public.group_members(user_id,group_id);

-- A small JPEG is part of the post, so reading and deleting the photo follow
-- exactly the same membership rules as the text. No public URLs or orphan files.
create table public.group_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null,
  user_id uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  body text not null default '' check(length(body)<=600),
  badge text check(badge in ('first','week','month','quarter','half','year')),
  photo text check(length(photo)<=245760 and photo ~ '^data:image/jpeg;base64,/9j/[A-Za-z0-9+/]+={0,2}$'),
  foreign key(group_id,user_id) references public.group_members(group_id,user_id) on delete cascade,
  check(length(btrim(body))>0 or badge is not null or photo is not null)
);
create index feed_by_group on public.group_posts(group_id,created_at desc,id desc);
create index posts_by_author on public.group_posts(group_id,user_id);

alter table public.fitness_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_posts enable row level security;
revoke all on public.fitness_groups,public.group_members,public.group_posts from public,anon,authenticated;
grant select on public.fitness_groups,public.group_members,public.group_posts to authenticated;
grant insert(group_id,body,badge,photo),delete on public.group_posts to authenticated;

-- This self lookup avoids recursive RLS on the membership table.
create function keep_private.my_groups() returns setof uuid
language sql stable security definer set search_path='' as $$
  select group_id from public.group_members where user_id=(select auth.uid())
$$;
revoke all on function keep_private.my_groups() from public,anon;
grant execute on function keep_private.my_groups() to authenticated;

create policy "Members see their groups" on public.fitness_groups for select to authenticated
  using (id in (select keep_private.my_groups()));
create policy "Members see their roster" on public.group_members for select to authenticated
  using (group_id in (select keep_private.my_groups()));
create policy "Members see shared wins" on public.group_posts for select to authenticated
  using (group_id in (select keep_private.my_groups()));
create policy "Remove own posts" on public.group_posts for delete to authenticated
  using (user_id=(select auth.uid()) and group_id in (select keep_private.my_groups()));

-- Use the same seven-day gap and calendar anniversaries as shared/progress.js.
-- A badge can only be published when the signed-in user's synced log supports it.
create function keep_private.has_badge(kind text) returns boolean
language sql stable security invoker set search_path='' as $$
  with training_days as (
    select distinct performed_on as d from public.workout_results r
    where r.user_id=(select auth.uid()) and performed_on<=(now() at time zone 'Pacific/Kiritimati')::date
      and jsonb_array_length(exercises)=case when planned_seconds=300 then 3 else 4 end
      and not exists (
        select 1 from jsonb_array_elements(r.exercises) e
        where e->'sets' is distinct from to_jsonb(case planned_seconds when 300 then 1 when 600 then 2 when 900 then 3 else 4 end)
      )
  ), breaks as (
    select d, case when d-lag(d) over(order by d)>7 then 1 else 0 end as gap from training_days
  ), runs as (
    select d,sum(gap) over(order by d) as run from breaks
  )
  select exists(select 1 from runs group by run having max(d)>=min(d)+case kind
    when 'first' then interval '0 days' when 'week' then interval '7 days'
    when 'month' then interval '1 month' when 'quarter' then interval '3 months'
    when 'half' then interval '6 months' when 'year' then interval '1 year' end)
$$;
revoke all on function keep_private.has_badge(text) from public,anon;
grant execute on function keep_private.has_badge(text) to authenticated;
create policy "Members share their own wins" on public.group_posts for insert to authenticated
  with check (user_id=(select auth.uid()) and group_id in (select keep_private.my_groups())
    and (badge is null or keep_private.has_badge(badge)));

-- The private function can look up a code before membership exists. Its caller
-- supplies neither an owner ID nor a member ID. Group creation is atomic.
create function keep_private.enter_group(nickname_input text,group_name text,code text)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  me uuid:=auth.uid();
  target uuid;
begin
  if me is null or num_nonnulls(group_name,code)<>1 then raise exception 'Invalid request'; end if;
  if group_name is not null then
    insert into public.fitness_groups(name,creator) values(btrim(group_name),me) returning id into target;
  else
    select id into target from public.fitness_groups where invite_code=upper(btrim(code));
    if target is null then raise exception 'Invalid invite code'; end if;
  end if;
  insert into public.group_members(group_id,user_id,nickname) values(target,me,btrim(nickname_input))
    on conflict (group_id,user_id) do nothing;
  return target;
end
$$;
revoke all on function keep_private.enter_group(text,text,text) from public,anon;
grant execute on function keep_private.enter_group(text,text,text) to authenticated;

create function public.enter_group(nickname_input text,group_name text,code text)
returns uuid language sql security invoker set search_path='' as $$
  select keep_private.enter_group(nickname_input,group_name,code)
$$;
revoke all on function public.enter_group(text,text,text) from public,anon;
grant execute on function public.enter_group(text,text,text) to authenticated;
