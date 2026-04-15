# Data Model: Agentic AI Social Media Marketing Dashboard

**Branch**: `001-ai-social-agent` | **Date**: 2026-04-15

---

## Entity Relationship Overview

```
users (Supabase Auth)
  │
  ├── social_accounts (1:many) — OAuth credentials per platform
  ├── whatsapp_sessions (1:1) — conversation state
  ├── tasks (1:many) — automation jobs
  │     ├── task_plan_steps (1:many) — steps within a task
  │     └── task_logs (1:many) — execution log entries
  ├── campaigns (1:many) — marketing campaign groups
  └── posts (1:many) — social media posts
```

---

## Tables

### `social_accounts`

Stores OAuth credentials for each platform per user.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default gen_random_uuid() | |
| `user_id` | `uuid` | FK → auth.users, NOT NULL | |
| `platform` | `text` | NOT NULL | `gmail`, `google_sheets`, `google_calendar`, `linkedin`, `instagram`, `facebook` |
| `account_identifier` | `text` | NOT NULL | Email, username, or page ID on the platform |
| `access_token` | `text` | NOT NULL (encrypted via Vault) | OAuth access token |
| `refresh_token` | `text` | (encrypted via Vault) | OAuth refresh token (null for non-refreshable) |
| `token_expires_at` | `timestamptz` | | When access token expires |
| `scopes` | `text[]` | | Granted OAuth scopes |
| `status` | `text` | NOT NULL, default `connected` | `connected`, `expired`, `disconnected` |
| `platform_metadata` | `jsonb` | default `{}` | Platform-specific extras (e.g., page_id, org_id) |
| `created_at` | `timestamptz` | default now() | |
| `updated_at` | `timestamptz` | default now() | |

**Unique constraint**: `(user_id, platform, account_identifier)`

**RLS**: Users can only SELECT/UPDATE/DELETE their own rows.

---

### `whatsapp_sessions`

Tracks WhatsApp conversation state per user (one active session per phone number).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default gen_random_uuid() | |
| `user_id` | `uuid` | FK → auth.users, NOT NULL, UNIQUE | |
| `phone_number` | `text` | NOT NULL, UNIQUE | The user's WhatsApp number (E.164 format) |
| `current_task_id` | `uuid` | FK → tasks, nullable | Task currently being discussed |
| `state` | `text` | NOT NULL, default `idle` | `idle`, `awaiting_approval` |
| `created_at` | `timestamptz` | default now() | |
| `updated_at` | `timestamptz` | default now() | |

---

### `tasks`

Core entity representing an AI agent automation job.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default gen_random_uuid() | |
| `user_id` | `uuid` | FK → auth.users, NOT NULL | |
| `title` | `text` | NOT NULL | Short human-readable title extracted from user message |
| `original_message` | `text` | NOT NULL | The raw WhatsApp message that triggered this task |
| `status` | `text` | NOT NULL, default `pending` | See state machine below |
| `triggered_via` | `text` | NOT NULL | `whatsapp`, `dashboard` |
| `total_steps` | `int` | default 0 | Total steps in plan |
| `completed_steps` | `int` | default 0 | Steps that finished successfully |
| `failed_step_id` | `uuid` | FK → task_plan_steps, nullable | First step that failed |
| `summary` | `text` | | Final summary message sent to user |
| `campaign_id` | `uuid` | FK → campaigns, nullable | If part of a campaign |
| `created_at` | `timestamptz` | default now() | |
| `updated_at` | `timestamptz` | default now() | |
| `completed_at` | `timestamptz` | | When task reached terminal state |

**Task State Machine**:
```
pending
  └─► planning          (agent is generating plan)
        └─► awaiting_approval   (plan sent to user, waiting for yes/no)
              ├─► executing     (user approved, steps running)
              │     ├─► completed  (all steps done)
              │     └─► failed     (a step failed unrecoverably)
              └─► cancelled    (user said no)
```

**Valid transitions**:
- `pending → planning`
- `planning → awaiting_approval`
- `awaiting_approval → executing` (on approval)
- `awaiting_approval → cancelled` (on rejection)
- `executing → completed` (all steps done)
- `executing → failed` (step failed after retries)

**RLS**: Users can SELECT their own tasks. INSERT/UPDATE via service role only (agent backend).

---

### `task_plan_steps`

Individual steps within a task's execution plan.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default gen_random_uuid() | |
| `task_id` | `uuid` | FK → tasks ON DELETE CASCADE, NOT NULL | |
| `user_id` | `uuid` | FK → auth.users, NOT NULL | (denormalized for RLS) |
| `step_number` | `int` | NOT NULL | Order index (1-based) |
| `description` | `text` | NOT NULL | Human-readable step description shown in plan |
| `tool_name` | `text` | NOT NULL | Which tool executes this step (e.g., `gmail_tool`) |
| `tool_input` | `jsonb` | NOT NULL, default `{}` | Parameters passed to the tool |
| `status` | `text` | NOT NULL, default `pending` | `pending`, `running`, `completed`, `failed`, `skipped` |
| `result` | `jsonb` | | Tool output / return value |
| `error_message` | `text` | | Error detail if status = `failed` |
| `retry_count` | `int` | default 0 | Number of retry attempts |
| `started_at` | `timestamptz` | | When step execution began |
| `completed_at` | `timestamptz` | | When step reached terminal status |

**Unique constraint**: `(task_id, step_number)`

**RLS**: Users can SELECT their own steps. INSERT/UPDATE via service role only.

---

### `task_logs`

Timestamped audit trail of agent activity within a task.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default gen_random_uuid() | |
| `task_id` | `uuid` | FK → tasks ON DELETE CASCADE, NOT NULL | |
| `step_id` | `uuid` | FK → task_plan_steps, nullable | Null for task-level events |
| `user_id` | `uuid` | FK → auth.users, NOT NULL | (denormalized for RLS) |
| `level` | `text` | NOT NULL, default `info` | `info`, `warning`, `error` |
| `event` | `text` | NOT NULL | Machine-readable event name (e.g., `step_started`, `tool_called`, `api_error`) |
| `message` | `text` | NOT NULL | Human-readable log line |
| `metadata` | `jsonb` | default `{}` | Additional structured context |
| `created_at` | `timestamptz` | default now() | |

**RLS**: Users can SELECT their own logs. INSERT via service role only.

---

### `campaigns`

Named marketing initiatives grouping related tasks and posts.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default gen_random_uuid() | |
| `user_id` | `uuid` | FK → auth.users, NOT NULL | |
| `name` | `text` | NOT NULL | Campaign display name |
| `description` | `text` | | Optional campaign brief |
| `status` | `text` | NOT NULL, default `active` | `draft`, `active`, `paused`, `completed` |
| `start_date` | `date` | | |
| `end_date` | `date` | | |
| `target_platforms` | `text[]` | default `{}` | Platforms this campaign targets |
| `created_at` | `timestamptz` | default now() | |
| `updated_at` | `timestamptz` | default now() | |

**RLS**: Full CRUD for own rows.

---

### `posts`

Social media posts composed in the dashboard or created by the agent.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `uuid` | PK, default gen_random_uuid() | |
| `user_id` | `uuid` | FK → auth.users, NOT NULL | |
| `campaign_id` | `uuid` | FK → campaigns, nullable | |
| `task_id` | `uuid` | FK → tasks, nullable | If created by agent execution |
| `content` | `text` | NOT NULL | Post body text |
| `media_urls` | `text[]` | default `{}` | Image/video URLs (stored in Supabase Storage) |
| `platforms` | `text[]` | NOT NULL | Target platforms: `linkedin`, `instagram`, `facebook` |
| `status` | `text` | NOT NULL, default `draft` | `draft`, `scheduled`, `publishing`, `published`, `failed` |
| `scheduled_at` | `timestamptz` | | When to publish (null = immediate) |
| `published_at` | `timestamptz` | | Actual publish time |
| `platform_results` | `jsonb` | default `{}` | Per-platform post IDs and URLs after publishing |
| `created_at` | `timestamptz` | default now() | |
| `updated_at` | `timestamptz` | default now() | |

**RLS**: Full CRUD for own rows.

---

## Supabase Realtime Configuration

Enable Realtime on these tables (in Supabase dashboard or migration):

```sql
alter table tasks replica identity full;
alter table task_plan_steps replica identity full;
alter table task_logs replica identity full;
```

Add to Supabase Realtime publication:
```sql
alter publication supabase_realtime add table tasks;
alter publication supabase_realtime add table task_plan_steps;
alter publication supabase_realtime add table task_logs;
```

---

## SQL Migration (Supabase)

```sql
-- Enable UUID extension
create extension if not exists "pgcrypto";

-- social_accounts
create table social_accounts (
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
create table whatsapp_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users on delete cascade,
  phone_number text not null unique,
  current_task_id uuid,
  state text not null default 'idle',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- campaigns
create table campaigns (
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
create table tasks (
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
create table task_plan_steps (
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
create table task_logs (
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
create table posts (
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

-- Add FK back-references after table creation
alter table whatsapp_sessions
  add constraint whatsapp_sessions_current_task_id_fkey
  foreign key (current_task_id) references tasks;

alter table tasks
  add constraint tasks_failed_step_id_fkey
  foreign key (failed_step_id) references task_plan_steps;

-- RLS policies
alter table social_accounts enable row level security;
alter table whatsapp_sessions enable row level security;
alter table campaigns enable row level security;
alter table tasks enable row level security;
alter table task_plan_steps enable row level security;
alter table task_logs enable row level security;
alter table posts enable row level security;

-- Users see only their own data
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
```
