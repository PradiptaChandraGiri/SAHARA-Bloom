create table public.student_memories (
  owner_id text primary key default auth.uid() references auth."user"(id) on delete cascade,
  note text not null check (length(trim(note)) between 1 and 800)
);
alter table public.student_memories enable row level security;
revoke all on public.student_memories from public, anon, authenticated;
grant select, delete on public.student_memories to authenticated;
grant insert (note), update (note) on public.student_memories to authenticated;
create policy read_memory on public.student_memories for select to authenticated using ((select auth.uid())=owner_id);
create policy create_memory on public.student_memories for insert to authenticated with check ((select auth.uid())=owner_id);
create policy change_memory on public.student_memories for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy forget_memory on public.student_memories for delete to authenticated using ((select auth.uid())=owner_id);
