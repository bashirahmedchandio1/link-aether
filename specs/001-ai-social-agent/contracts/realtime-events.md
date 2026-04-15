# Contract: Supabase Realtime Events

**Direction**: Supabase → Next.js frontend (browser)
**Channel**: `postgres_changes` on `tasks`, `task_plan_steps`, `task_logs` tables
**Filter**: All subscriptions filtered by `user_id=eq.{current_user_id}`

---

## Subscription Setup

```typescript
// lib/supabase/realtime.ts
const channel = supabase
  .channel(`user-${userId}-feed`)
  .on('postgres_changes', {
    event: '*',            // INSERT | UPDATE | DELETE
    schema: 'public',
    table: 'tasks',
    filter: `user_id=eq.${userId}`
  }, handleTaskEvent)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'task_plan_steps',
    filter: `user_id=eq.${userId}`
  }, handleStepEvent)
  .on('postgres_changes', {
    event: 'INSERT',       // Logs are append-only
    schema: 'public',
    table: 'task_logs',
    filter: `user_id=eq.${userId}`
  }, handleLogEvent)
  .subscribe()
```

---

## Event Shapes

### Task Event (`tasks` table)

```typescript
interface TaskRealtimeEvent {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: {
    id: string
    user_id: string
    title: string
    original_message: string
    status: TaskStatus           // 'pending' | 'planning' | 'awaiting_approval' | 'executing' | 'completed' | 'failed' | 'cancelled'
    triggered_via: 'whatsapp' | 'dashboard'
    total_steps: number
    completed_steps: number
    failed_step_id: string | null
    summary: string | null
    campaign_id: string | null
    created_at: string
    updated_at: string
    completed_at: string | null
  }
  old: Partial<typeof new>      // Previous values (populated when replica identity = FULL)
}
```

**Key status transitions to handle in UI**:
| old.status | new.status | UI Action |
|------------|------------|-----------|
| `pending` | `planning` | Show spinner "Agent is planning..." |
| `planning` | `awaiting_approval` | Show plan + Approve/Reject buttons |
| `awaiting_approval` | `executing` | Hide buttons, show "Executing..." |
| `executing` | `completed` | Show green checkmark + summary |
| `executing` | `failed` | Show red X + error message |
| `awaiting_approval` | `cancelled` | Show "Cancelled" badge |

---

### Step Event (`task_plan_steps` table)

```typescript
interface StepRealtimeEvent {
  eventType: 'INSERT' | 'UPDATE'
  new: {
    id: string
    task_id: string
    user_id: string
    step_number: number
    description: string
    tool_name: string
    tool_input: Record<string, unknown>
    status: StepStatus           // 'pending' | 'running' | 'completed' | 'failed' | 'skipped'
    result: Record<string, unknown> | null
    error_message: string | null
    retry_count: number
    started_at: string | null
    completed_at: string | null
  }
  old: Partial<typeof new>
}
```

**Key status transitions**:
| new.status | UI Action |
|------------|-----------|
| `running` | Highlight step with spinner |
| `completed` | Checkmark, show result preview |
| `failed` | Red X, show error_message |

---

### Log Event (`task_logs` table)

```typescript
interface LogRealtimeEvent {
  eventType: 'INSERT'           // Logs are append-only
  new: {
    id: string
    task_id: string
    step_id: string | null
    user_id: string
    level: 'info' | 'warning' | 'error'
    event: string               // Machine-readable: 'step_started', 'tool_called', 'api_error', etc.
    message: string             // Human-readable log line
    metadata: Record<string, unknown>
    created_at: string
  }
}
```

---

## Frontend State Management Pattern

```typescript
// On subscription event, merge into local state:

function handleTaskEvent(event: TaskRealtimeEvent) {
  if (event.eventType === 'INSERT') {
    setTasks(prev => [event.new, ...prev])
  } else if (event.eventType === 'UPDATE') {
    setTasks(prev => prev.map(t => t.id === event.new.id ? event.new : t))
  }
}

function handleStepEvent(event: StepRealtimeEvent) {
  setTasks(prev => prev.map(task => {
    if (task.id !== event.new.task_id) return task
    return {
      ...task,
      steps: task.steps.map(s =>
        s.id === event.new.id ? event.new : s
      )
    }
  }))
}

function handleLogEvent(event: LogRealtimeEvent) {
  setLogs(prev => [...prev, event.new])
}
```

---

## Cleanup

```typescript
// On component unmount:
supabase.removeChannel(channel)
```
