# Supabase SQL Files

This directory contains SQL migration files for setting up the Supabase database.

## Files Overview

### Core Tables
- `01_create_profiles.sql` - Creates the profiles table with user information
- `07_create_tasks.sql` - Creates the tasks table for agent task tracking
- `08_create_task_logs.sql` - Creates the task_logs table for execution tracking
- `09_create_integrations.sql` - Creates the integrations table for MCP tool configs

### Security & Policies
- `02_rls_profiles.sql` - Row Level Security policies for profiles table

### Triggers & Functions
- `03_auth_trigger.sql` - Auto-creates profile on user signup
- `04_update_timestamp.sql` - Auto-updates `updated_at` timestamp
- `05_profile_functions.sql` - Helper functions for profile management

### Storage
- `06_storage_setup.sql` - Storage bucket setup for avatars

### Views
- `10_useful_views.sql` - Helpful views for querying task data

## Execution Order

Run these files in numerical order:
1. `01_create_profiles.sql`
2. `02_rls_profiles.sql`
3. `03_auth_trigger.sql`
4. `04_update_timestamp.sql`
5. `05_profile_functions.sql`
6. `06_storage_setup.sql` (optional - only if using Supabase Storage)
7. `07_create_tasks.sql`
8. `08_create_task_logs.sql`
9. `09_create_integrations.sql`
10. `10_useful_views.sql`

## Using with Supabase CLI

```bash
# Apply a migration
supabase db push

# Or execute manually in Supabase Dashboard
# Go to: https://app.supabase.com/project/YOUR_PROJECT/sql
```

## Schema

### profiles
- `id` (UUID, PK, references auth.users)
- `email` (TEXT, UNIQUE)
- `full_name` (TEXT)
- `avatar_url` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

### tasks
- `id` (UUID, PK)
- `user_id` (UUID, FK → profiles)
- `status` (TEXT: pending|planning|executing|completed|failed)
- `title` (TEXT)
- `description` (TEXT)
- `input_data` (JSONB)
- `output_data` (JSONB)
- `error_message` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)
- `completed_at` (TIMESTAMPTZ)

### task_logs
- `id` (UUID, PK)
- `task_id` (UUID, FK → tasks)
- `level` (TEXT: info|warn|error|debug)
- `message` (TEXT)
- `metadata` (JSONB)
- `created_at` (TIMESTAMPTZ)

### integrations
- `id` (UUID, PK)
- `user_id` (UUID, FK → profiles)
- `name` (TEXT)
- `type` (TEXT)
- `config` (JSONB)
- `is_active` (BOOLEAN)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)
