create table public.academic_snapshots (
 id uuid primary key default gen_random_uuid(),
 owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
 payload text not null check (octet_length(payload) between 1 and 750000),
 created_at timestamptz not null default now()
);
alter table public.academic_snapshots enable row level security;
revoke all on public.academic_snapshots from public, anon, authenticated;
grant select, delete on public.academic_snapshots to authenticated;
grant insert (payload) on public.academic_snapshots to authenticated;
create policy academic_read on public.academic_snapshots for select to authenticated using ((select auth.uid())=owner_id);
create policy academic_add on public.academic_snapshots for insert to authenticated with check ((select auth.uid())=owner_id);
create policy academic_remove on public.academic_snapshots for delete to authenticated using ((select auth.uid())=owner_id);
create index academic_user_time on public.academic_snapshots(owner_id,created_at desc);
