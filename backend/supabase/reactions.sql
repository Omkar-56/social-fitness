-- Apply once after groups.sql. The parent post's SELECT policy limits visibility
-- to the current group members. A reaction belongs to exactly one member per post.
create table public.group_reactions (
  post_id uuid not null references public.group_posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cheer','love','strong')),
  primary key (post_id,user_id)
);
create index reactions_by_user on public.group_reactions(user_id);
alter table public.group_reactions enable row level security;
revoke all on public.group_reactions from public,anon,authenticated;
grant select,insert(post_id,kind),update(kind),delete on public.group_reactions to authenticated;

create policy "Members see reactions to visible wins" on public.group_reactions
  for select to authenticated using (
    exists (select from public.group_posts p where p.id=post_id)
  );
create policy "Members can react as themselves" on public.group_reactions
  for insert to authenticated with check (
    user_id=(select auth.uid()) and exists (select from public.group_posts p where p.id=post_id)
  );
create policy "Members can change their own reactions" on public.group_reactions
  for update to authenticated using (
    user_id=(select auth.uid()) and exists (select from public.group_posts p where p.id=post_id)
  ) with check (
    user_id=(select auth.uid()) and exists (select from public.group_posts p where p.id=post_id)
  );
create policy "Members can remove their own reactions" on public.group_reactions
  for delete to authenticated using (
    user_id=(select auth.uid()) and exists (select from public.group_posts p where p.id=post_id)
  );
