create extension if not exists pgcrypto;
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 5 and 20),
  activity text not null,
  created_at timestamptz not null default now()
);
alter table public.registrations enable row level security;
-- No direct browser policies: all reads/writes go through the server API using a server-only service role key.
