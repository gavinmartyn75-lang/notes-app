-- Run this in your Supabase SQL editor

create table if not exists notes (
  id uuid default gen_random_uuid() primary key,
  title text not null default '',
  content text not null default '',
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

-- Enable Row Level Security
alter table notes enable row level security;

-- Allow all operations for now (no auth)
create policy "Allow all" on notes for all using (true) with check (true);
