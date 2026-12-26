-- Apply once after groups.sql. All groups use the same Monday boundary (India).
-- Opt-in, goal settings and deduplication records are never exposed by the data API.
create table keep_private.goal_members (
  group_id uuid not null,
  user_id uuid not null,
  enabled_at timestamptz not null default now(),
  primary key(group_id,user_id),
  foreign key(group_id,user_id) references public.group_members(group_id,user_id) on delete cascade
);
create index goal_participation on keep_private.goal_members(user_id,group_id);

-- The most recent target remains in force until the creator sets another one.
create table keep_private.goal_targets (
  group_id uuid references public.fitness_groups(id) on delete cascade,
  monday date not null check(extract(isodow from monday)=1),
  target integer not null check(target between 1 and 999),
  primary key(group_id,monday)
);

-- Keep earned credit when someone pauses or deletes their account. Never store
-- exercise names, photos, durations, effort or workout text in a group's score.
create table keep_private.goal_credits (
  group_id uuid not null references public.fitness_groups(id) on delete cascade,
  monday date not null,
  user_id uuid references auth.users(id) on delete set null,
  scheduled_on date not null,
  result_id uuid not null,
  unique(group_id,user_id,scheduled_on),
  unique(group_id,user_id,result_id)
);
create index goal_scores on keep_private.goal_credits(group_id,monday);
create index goal_credit_owner on keep_private.goal_credits(user_id);
alter table keep_private.goal_members enable row level security;
alter table keep_private.goal_targets enable row level security;
alter table keep_private.goal_credits enable row level security;
revoke all on keep_private.goal_members,keep_private.goal_targets,keep_private.goal_credits
  from public,anon,authenticated;

create function keep_private.goal_monday(moment timestamptz) returns date
language sql immutable strict set search_path='' as $$
  select date_trunc('week',moment at time zone 'Asia/Kolkata')::date
$$;
revoke all on function keep_private.goal_monday(timestamptz) from public,anon,authenticated;

create function keep_private.goal_target(gid uuid,week_of date) returns integer
language sql stable set search_path='' as $$
  select coalesce(
    (select t.target from keep_private.goal_targets t
      where t.group_id=gid and t.monday<=week_of order by t.monday desc limit 1),
    (select least(999,greatest(1,count(*)*3))::integer from public.group_members where group_id=gid)
  )
$$;
revoke all on function keep_private.goal_target(uuid,date) from public,anon,authenticated;

-- Credit only the signed-in owner's complete synced workout. Replays on the
-- same scheduled date and re-saves of the same result cannot earn extra credit.
create function keep_private.credit_group_workout() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  gid uuid;
  week_of date;
  rounds integer:=new.planned_seconds/300;
  move_count integer:=case when new.planned_seconds=300 then 3 else 4 end;
begin
  if auth.uid() is null or new.user_id<>auth.uid() or new.finished_at>now()
     or not isfinite(new.finished_at) or not isfinite(new.scheduled_on)
     or jsonb_array_length(new.exercises)<>move_count
     or new.active_seconds<move_count*rounds*40
     or exists (
       select from jsonb_array_elements(new.exercises) e
       where e->'sets' is distinct from to_jsonb(rounds)
          or e->'seconds' is distinct from to_jsonb(rounds*40)
          or jsonb_typeof(e->'move') is distinct from 'string'
     ) or (select count(distinct e->>'move') from jsonb_array_elements(new.exercises) e)<>move_count
  then return new; end if;
  week_of:=keep_private.goal_monday(new.finished_at);
  -- Lock in a consistent order across groups. Target changes take the same
  -- group lock so a concurrent first finish cannot move the target mid-week.
  for gid in
    select g.id from public.fitness_groups g
    join keep_private.goal_members m on m.group_id=g.id
    where m.user_id=new.user_id and m.enabled_at<=new.finished_at
    order by g.id for no key update of g
  loop
    insert into keep_private.goal_credits(group_id,monday,user_id,scheduled_on,result_id)
      values(gid,week_of,new.user_id,new.scheduled_on,new.id) on conflict do nothing;
    if found then
      insert into keep_private.goal_targets(group_id,monday,target)
        values(gid,week_of,keep_private.goal_target(gid,week_of)) on conflict do nothing;
    end if;
  end loop;
  return new;
end
$$;
revoke all on function keep_private.credit_group_workout() from public,anon,authenticated;
create trigger count_group_workouts after insert or update of exercises on public.workout_results
  for each row execute function keep_private.credit_group_workout();

-- A single member-scoped read or change returns only the caller's share and
-- group totals. No caller-supplied owner, score, award or reporting date.
create function keep_private.group_goal(group_key uuid,participate boolean,new_target integer,target_week date)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me uuid:=auth.uid();
  this_week date:=keep_private.goal_monday(now());
  edit_week date;
  creator_id uuid;
  total integer;
  mine integer;
  wins integer;
  last_win date;
begin
  if me is null or not exists(
    select from public.group_members where group_id=group_key and user_id=me
  ) then raise exception 'Group unavailable' using errcode='42501'; end if;

  if new_target is not null or participate is not null then
    select creator into creator_id from public.fitness_groups where id=group_key for no key update;
  else
    select creator into creator_id from public.fitness_groups where id=group_key;
  end if;

  select count(*),count(*) filter(where user_id=me) into total,mine
    from keep_private.goal_credits where group_id=group_key and monday=this_week;
  edit_week:=case when total=0 then this_week else this_week+7 end;
  if new_target is not null then
    if creator_id is distinct from me then raise exception 'Only the group creator can set a goal' using errcode='42501'; end if;
    if new_target not between 1 and 999 then raise exception 'Invalid weekly goal' using errcode='22023'; end if;
    if target_week is distinct from edit_week then raise exception 'Goal week changed' using errcode='22023'; end if;
    insert into keep_private.goal_targets(group_id,monday,target)
      values(group_key,edit_week,new_target)
      on conflict(group_id,monday) do update set target=excluded.target;
  end if;

  if participate is true then
    insert into keep_private.goal_members(group_id,user_id) values(group_key,me) on conflict do nothing;
  elsif participate is false then
    delete from keep_private.goal_members where group_id=group_key and user_id=me;
  end if;

  select count(*),max(w.monday) into wins,last_win from (
    select c.monday from keep_private.goal_credits c
    join keep_private.goal_targets t using(group_id,monday)
    where c.group_id=group_key
    group by c.monday,t.target having count(*)>=t.target
  ) w;
  return jsonb_build_object(
    'monday',this_week,'target',keep_private.goal_target(group_key,this_week),
    'total',total,'mine',mine,'wins',wins,'lastWin',last_win,
    'joined',exists(select from keep_private.goal_members where group_id=group_key and user_id=me),
    'canEdit',creator_id=me,'editWeek',edit_week,
    'nextTarget',keep_private.goal_target(group_key,this_week+7)
  );
end
$$;
revoke all on function keep_private.group_goal(uuid,boolean,integer,date) from public,anon;
grant execute on function keep_private.group_goal(uuid,boolean,integer,date) to authenticated;

create function public.group_goal(group_key uuid,participate boolean default null,new_target integer default null,target_week date default null)
returns jsonb language sql security invoker set search_path='' as $$
  select keep_private.group_goal(group_key,participate,new_target,target_week)
$$;
revoke all on function public.group_goal(uuid,boolean,integer,date) from public,anon;
grant execute on function public.group_goal(uuid,boolean,integer,date) to authenticated;
