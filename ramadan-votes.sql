-- Apply in Supabase SQL Editor before enabling voting.
create table if not exists public.ramadan_votes (
 id uuid primary key default gen_random_uuid(),
 voter_name text not null check (char_length(trim(voter_name)) between 2 and 100),
 choice text not null check (choice in ('yes','no')),
 created_at timestamptz not null default now()
);
alter table public.ramadan_votes enable row level security;
revoke all on public.ramadan_votes from anon, authenticated;
grant insert (voter_name,choice) on public.ramadan_votes to anon, authenticated;
grant select, delete on public.ramadan_votes to authenticated;
drop policy if exists vote_insert on public.ramadan_votes;
create policy vote_insert on public.ramadan_votes for insert to anon, authenticated with check (true);
drop policy if exists vote_admin_read on public.ramadan_votes;
create policy vote_admin_read on public.ramadan_votes for select to authenticated using (auth.uid() = '1025b704-8b96-4efd-9d8e-93c97d96ff3b'::uuid);
drop policy if exists vote_admin_delete on public.ramadan_votes;
create policy vote_admin_delete on public.ramadan_votes for delete to authenticated using (auth.uid() = '1025b704-8b96-4efd-9d8e-93c97d96ff3b'::uuid);
