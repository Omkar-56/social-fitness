begin;
select set_config('test.a',gen_random_uuid()::text,true),set_config('test.b',gen_random_uuid()::text,true),set_config('test.c',gen_random_uuid()::text,true);
insert into auth.users(id) select current_setting(k)::uuid from unnest(array['test.a','test.b','test.c']) k;
set local role authenticated;
do $$
declare
 a uuid:=current_setting('test.a')::uuid;
 b uuid:=current_setting('test.b')::uuid;
 c uuid:=current_setting('test.c')::uuid;
 gid uuid;
 code text;
 win uuid;
begin
 perform set_config('request.jwt.claim.sub',a::text,true);
 gid:=public.enter_group('A','Test runners',null);
 select invite_code into strict code from public.fitness_groups where id=gid;
 insert into public.group_posts(group_id,body) values(gid,'I ran 5 km');
 begin
  insert into public.group_posts(group_id,badge) values(gid,'month');
  raise exception 'unearned badge';
 exception when insufficient_privilege then null; end;
 insert into public.workout_results(user_id,id,finished_at,performed_on,scheduled_on,title,planned_seconds,elapsed_seconds,active_seconds,exercises)
 select a,gen_random_uuid(),now()-interval '1 day'*i,current_date-i,current_date-i,'Test',300,300,240,
 '[{"move":"walk","sets":1,"seconds":40},{"move":"toe","sets":1,"seconds":40},{"move":"circle","sets":1,"seconds":40}]'::jsonb
 from generate_series(0,35,7) i;
 insert into public.group_posts(group_id,badge) values(gid,'month') returning id into win;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if exists(select from public.fitness_groups where id=gid) then raise exception 'group leak'; end if;
 perform public.enter_group('B',null,lower(code));
 perform public.enter_group('B',null,code);
 if (select count(*) from public.group_members where group_id=gid)<>2 then raise exception 'wrong membership'; end if;
 if (select count(*) from public.group_posts where group_id=gid)<>2 then raise exception 'missing posts'; end if;
 if exists(select from public.workout_results where user_id=a) then raise exception 'workout leak'; end if;
 insert into public.group_reactions(post_id,kind) values(win,'cheer');
 begin
  insert into public.group_reactions(post_id,kind) values(win,'love');
  raise exception 'duplicate reaction';
 exception when unique_violation then null; end;
 update public.group_reactions set kind='strong' where post_id=win;
 if not found then raise exception 'cannot switch reaction'; end if;
 delete from public.group_reactions where post_id=win;
 if not found then raise exception 'cannot undo reaction'; end if;
 insert into public.group_reactions(post_id,kind) values(win,'love');
 delete from public.group_posts where group_id=gid;
 if found then raise exception 'deleted another member post'; end if;
 insert into public.group_posts(group_id,body,photo) values(gid,'Progress','data:image/jpeg;base64,/9j/AA==');
 perform set_config('request.jwt.claim.sub',c::text,true);
 if exists(select from public.group_posts where group_id=gid) or exists(select from public.group_members where group_id=gid) then raise exception 'private feed leak'; end if;
 begin
  insert into public.group_reactions(post_id,kind) values(win,'cheer');
  raise exception 'outsider reacted';
 exception when insufficient_privilege then null; end;
 if exists(select from public.group_reactions where post_id=win) then raise exception 'outsider read reactions'; end if;
 begin
  insert into public.group_posts(group_id,body) values(gid,'outsider');
  raise exception 'nonmember write';
 exception when insufficient_privilege then null; end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 if not exists(select from public.group_reactions where post_id=win and kind='love' and user_id=b) then raise exception 'missing reaction'; end if;
 update public.group_reactions set kind='cheer' where post_id=win;
 if found then raise exception 'edited another member reaction'; end if;
 delete from public.group_reactions where post_id=win;
 if found then raise exception 'deleted another member reaction'; end if;
 delete from public.group_posts where group_id=gid;
 if (select count(*) from public.group_posts where group_id=gid)<>1 then raise exception 'own post deletion'; end if;
end $$;
select 'group isolation, invite, earned badges, sharing, reactions and deletion passed' as result;
rollback;
