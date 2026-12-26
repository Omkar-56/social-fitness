-- Test only. All accounts, memberships, workouts and awards are rolled back.
begin;
select set_config('test.a',gen_random_uuid()::text,true),
       set_config('test.b',gen_random_uuid()::text,true),
       set_config('test.c',gen_random_uuid()::text,true);
insert into auth.users(id) select current_setting(k)::uuid from unnest(array['test.a','test.b','test.c']) k;
do $$
begin
  if keep_private.goal_monday('2026-12-27 18:29:59+00')<>'2026-12-21' or
     keep_private.goal_monday('2026-12-27 18:30:00+00')<>'2026-12-28' then
    raise exception 'Wrong IST boundary';
  end if;
  if has_function_privilege('anon','public.group_goal(uuid,boolean,integer,date)','execute')
    or has_table_privilege('authenticated','keep_private.goal_credits','select')
    or has_table_privilege('authenticated','keep_private.goal_credits','insert') then
    raise exception 'Excessive grants';
  end if;
end $$;

set local role authenticated;
do $$
declare
  a uuid:=current_setting('test.a')::uuid;
  b uuid:=current_setting('test.b')::uuid;
  c uuid:=current_setting('test.c')::uuid;
  gid uuid;
  other_group uuid;
  code text;
  first_id uuid:=gen_random_uuid();
  score jsonb;
  mon date;
  moves jsonb:='[{"move":"walk","sets":1,"seconds":40},{"move":"toe","sets":1,"seconds":40},{"move":"circle","sets":1,"seconds":40}]';
begin
  perform set_config('request.jwt.claim.sub',a::text,true);
  gid:=public.enter_group('A','Goal test',null);
  perform set_config('test.gid',gid::text,true);
  other_group:=public.enter_group('A','Other team',null);
  select invite_code into strict code from public.fitness_groups where id=gid;
  perform set_config('request.jwt.claim.sub',b::text,true);
  perform public.enter_group('B',null,code);
  score:=public.group_goal(gid);
  mon:=(score->>'monday')::date;
  if not score @> '{"total":0,"mine":0,"joined":false,"target":6,"canEdit":false,"wins":0}' then
    raise exception 'Wrong initial status %',score;
  end if;
  begin
    perform public.group_goal(gid,null,3,mon);
    raise exception 'Member set the target';
  exception when insufficient_privilege then null; end;
  perform set_config('request.jwt.claim.sub',c::text,true);
  begin
    perform public.group_goal(gid);
    raise exception 'Outsider read goal';
  exception when insufficient_privilege then null; end;
  begin
    perform public.group_goal(gid,true);
    raise exception 'Outsider joined goal';
  exception when insufficient_privilege then null; end;

  perform set_config('request.jwt.claim.sub',a::text,true);
  begin
    perform public.group_goal(gid,null,0,mon);
    raise exception 'Invalid target';
  exception when invalid_parameter_value then null; end;
  score:=public.group_goal(gid,true,2,mon);
  if not score @> '{"canEdit":true,"joined":true,"target":2}' then raise exception 'Creator setup'; end if;
  insert into public.workout_results(user_id,id,finished_at,performed_on,scheduled_on,title,planned_seconds,elapsed_seconds,active_seconds,exercises)
    values(a,gen_random_uuid(),now()-interval '1 hour',current_date,current_date-1,'Before opt in',300,300,240,moves),
          (a,gen_random_uuid(),now()+interval '1 day',current_date,current_date+1,'Future',300,300,240,moves),
          (a,gen_random_uuid(),now(),current_date,current_date,'Partial',300,200,160,jsonb_set(moves,'{0,sets}','0')),
          (a,gen_random_uuid(),now(),current_date,current_date,'Short movement',300,300,240,jsonb_set(moves,'{2,seconds}','20'));
  if (public.group_goal(gid)->>'total')::int<>0 then raise exception 'Ineligible workout earned credit'; end if;

  insert into public.workout_results(user_id,id,finished_at,performed_on,scheduled_on,title,planned_seconds,elapsed_seconds,active_seconds,exercises)
    values(a,first_id,now(),current_date,current_date,'Complete',300,300,240,moves),
          (a,gen_random_uuid(),now(),current_date,current_date,'Replay',300,300,240,moves);
  update public.workout_results set exercises=moves,effort='easy' where id=first_id;
  if not public.group_goal(gid) @> '{"total":1,"mine":1,"wins":0}' then raise exception 'Replay or edit counted twice'; end if;
  if not public.group_goal(other_group) @> '{"total":0,"joined":false}' then raise exception 'Other group leak'; end if;
  begin
    perform public.group_goal(gid,null,1,mon);
    raise exception 'Changed a goal in progress';
  exception when invalid_parameter_value then null; end;
  score:=public.group_goal(gid,false,4,mon+7);
  if not score @> '{"total":1,"mine":1,"target":2,"nextTarget":4,"joined":false}' then raise exception 'Target lock or pause failed'; end if;
  insert into public.workout_results(user_id,id,finished_at,performed_on,scheduled_on,title,planned_seconds,elapsed_seconds,active_seconds,exercises)
    values(a,gen_random_uuid(),now(),current_date,current_date+2,'Paused',300,300,240,moves);

  perform set_config('request.jwt.claim.sub',b::text,true);
  score:=public.group_goal(gid,true);
  if not score @> '{"total":1,"mine":0,"joined":true}' then raise exception 'Personal totals or pause failed'; end if;
  if exists(select 1 from public.workout_results where user_id=a) then raise exception 'Workout data leak'; end if;
  insert into public.workout_results(user_id,id,finished_at,performed_on,scheduled_on,title,planned_seconds,elapsed_seconds,active_seconds,exercises)
    values(b,gen_random_uuid(),now(),current_date,current_date,'Complete',600,600,440,
      '[{"move":"walk","sets":2,"seconds":80},{"move":"toe","sets":2,"seconds":80},{"move":"circle","sets":2,"seconds":80},{"move":"reach","sets":2,"seconds":80}]');
  score:=public.group_goal(gid);
  if not score @> '{"total":2,"mine":1,"wins":1,"target":2}' or (score->>'lastWin')::date<>mon then
    raise exception 'Missing team award %',score;
  end if;
  if (select count(*) from jsonb_object_keys(score))<>10 then raise exception 'Unexpected fields'; end if;
  if exists(select from public.group_posts where group_id=gid) then raise exception 'Unrequested social post'; end if;
end $$;

-- Move only the fixture's finished week back to model a rollover.
reset role;
update keep_private.goal_targets set monday=monday-7 where group_id=current_setting('test.gid')::uuid
  and monday=keep_private.goal_monday(now());
update keep_private.goal_targets set monday=monday-7 where group_id=current_setting('test.gid')::uuid
  and monday=keep_private.goal_monday(now())+7;
update keep_private.goal_credits set monday=monday-7 where group_id=current_setting('test.gid')::uuid;
set local role authenticated;
do $$
declare
  score jsonb:=public.group_goal(current_setting('test.gid')::uuid);
begin
  if not score @> '{"total":0,"mine":0,"wins":1,"target":4,"joined":true}' or
    (score->>'lastWin')::date<>(score->>'monday')::date-7 then raise exception 'Rollover failed %',score; end if;
end $$;
select 'Passed membership, privacy, opt-in, completion, replay, target lock, award and rollover' as result;
rollback;
