create table public.checkins (
 id uuid primary key default gen_random_uuid(),
 owner_id text not null default auth.uid(),
 rating smallint not null check (rating between 1 and 10),
 created_at timestamptz not null default now()
);
alter table public.checkins enable row level security;
revoke all on public.checkins from public, anon, authenticated;
grant select, delete on public.checkins to authenticated;
grant insert (rating) on public.checkins to authenticated;
create policy read_self on public.checkins for select to authenticated using ((select auth.uid())=owner_id);
create policy write_self on public.checkins for insert to authenticated with check ((select auth.uid())=owner_id);
create policy delete_self on public.checkins for delete to authenticated using ((select auth.uid())=owner_id);
create index checkins_user_time on public.checkins(owner_id,created_at desc);
