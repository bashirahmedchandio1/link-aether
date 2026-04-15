-- Link-Aether: Full database migration
-- Run this in the Supabase SQL editor (or supabase db push)

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- social_accounts
create table if not exists social_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  platform text not null,
  account_identifier text not null,
  access_token text not null,
  refresh_token text,
  token_expires_at timestamptz,
  scopes text[] default '{}',
  status text not null default 'connected',
  platform_metadata jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, platform, account_identifier)
);

-- whatsapp_sessions
create table if not exists whatsapp_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users on delete cascade,
  phone_number text not null unique,
  current_task_id uuid,
  state text not null default 'idle',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- campaigns
create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null,
  description text,
  status text not null default 'active',
  start_date date,
  end_date date,
  target_platforms text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- tasks
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  original_message text not null,
  status text not null default 'pending',
  triggered_via text not null default 'whatsapp',
  total_steps int default 0,
  completed_steps int default 0,
  failed_step_id uuid,
  summary text,
  campaign_id uuid references campaigns,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  completed_at timestamptz
);

-- task_plan_steps
create table if not exists task_plan_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  step_number int not null,
  description text not null,
  tool_name text not null,
  tool_input jsonb not null default '{}',
  status text not null default 'pending',
  result jsonb,
  error_message text,
  retry_count int default 0,
  started_at timestamptz,
  completed_at timestamptz,
  unique(task_id, step_number)
);

-- task_logs
create table if not exists task_logs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks on delete cascade,
  step_id uuid references task_plan_steps,
  user_id uuid not null references auth.users on delete cascade,
  level text not null default 'info',
  event text not null,
  message text not null,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- posts
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  campaign_id uuid references campaigns,
  task_id uuid references tasks,
  content text not null,
  media_urls text[] default '{}',
  platforms text[] not null,
  status text not null default 'draft',
  scheduled_at timestamptz,
  published_at timestamptz,
  platform_results jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Add FK back-references
alter table whatsapp_sessions
  add constraint if not exists whatsapp_sessions_current_task_id_fkey
  foreign key (current_task_id) references tasks;

alter table tasks
  add constraint if not exists tasks_failed_step_id_fkey
  foreign key (failed_step_id) references task_plan_steps;

-- RLS
alter table social_accounts enable row level security;
alter table whatsapp_sessions enable row level security;
alter table campaigns enable row level security;
alter table tasks enable row level security;
alter table task_plan_steps enable row level security;
alter table task_logs enable row level security;
alter table posts enable row level security;

-- Policies (drop and recreate to be idempotent)
do $$ begin
  drop policy if exists "own_rows" on social_accounts;
  drop policy if exists "own_rows" on whatsapp_sessions;
  drop policy if exists "own_rows" on campaigns;
  drop policy if exists "own_rows" on tasks;
  drop policy if exists "own_rows" on task_plan_steps;
  drop policy if exists "own_rows" on task_logs;
  drop policy if exists "own_rows" on posts;
end $$;

create policy "own_rows" on social_accounts for all using (auth.uid() = user_id);
create policy "own_rows" on whatsapp_sessions for all using (auth.uid() = user_id);
create policy "own_rows" on campaigns for all using (auth.uid() = user_id);
create policy "own_rows" on tasks for select using (auth.uid() = user_id);
create policy "own_rows" on task_plan_steps for select using (auth.uid() = user_id);
create policy "own_rows" on task_logs for select using (auth.uid() = user_id);
create policy "own_rows" on posts for all using (auth.uid() = user_id);

-- Realtime
alter table tasks replica identity full;
alter table task_plan_steps replica identity full;
alter table task_logs replica identity full;

alter publication supabase_realtime add table tasks;
alter publication supabase_realtime add table task_plan_steps;
alter publication supabase_realtime add table task_logs;
