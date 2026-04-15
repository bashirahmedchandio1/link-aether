# Research: Agentic AI Social Media Marketing Dashboard

**Branch**: `001-ai-social-agent` | **Date**: 2026-04-15

---

## 1. WhatsApp Business API Provider

**Decision**: Meta Cloud API (official, direct)

**Rationale**: Meta Cloud API is free at the API level (charges apply only via BSPs for some tiers), is the canonical provider, supports webhooks natively, and does not add per-message fees that Twilio charges. For a SaaS product where message volume will grow, avoiding Twilio's per-message cost is significant.

**Integration pattern**:
- Register a Meta App at developers.facebook.com
- Create a WhatsApp Business Account + Phone Number
- Configure webhook URL pointing to `POST /webhook/whatsapp` on the FastAPI service
- Verify webhook with `GET /webhook/whatsapp?hub.mode=subscribe&hub.challenge=...&hub.verify_token=...`
- Sign messages with `X-Hub-Signature-256` header — validate on every incoming request
- Send messages using `POST https://graph.facebook.com/v21.0/{phone_number_id}/messages`

**Alternatives considered**:
- Twilio WhatsApp: Simpler SDK but adds per-message cost; rejected for cost at scale
- AiSensy / other BSPs: Higher-level abstraction but adds vendor lock-in; rejected for control

---

## 2. AI Agent Framework

**Decision**: Raw Anthropic SDK with custom tool-use loop (no framework)

**Rationale**: The agent has a well-defined, bounded task: receive message → generate plan → await approval → execute tools sequentially. LangChain and similar frameworks add significant complexity, hidden abstractions, and version churn for a use case this focused. A hand-rolled tool loop using Claude's native tool_use API gives full control over the approval gate, step logging, and error handling — all of which are core product requirements.

**Agent loop pattern**:
```
1. user_message → Claude (system prompt + tool definitions) → plan (text response)
2. Send plan to user → wait for approval (stored in whatsapp_sessions)
3. On approval → Claude (system + conversation + "execute" instruction) → tool_use calls
4. For each tool_use: run tool → append tool_result → continue loop
5. On final text response → send summary to user
```

**Claude model**: `claude-sonnet-4-6` — best balance of reasoning quality and speed for this workflow.

**Alternatives considered**:
- LangChain agents: Too much abstraction, frequent breaking changes, complex debugging; rejected
- LlamaIndex: Similar issues; rejected
- OpenAI function calling: Different provider, switching cost; rejected in favor of Claude tool_use

---

## 3. OAuth Token Management

**Decision**: Store encrypted tokens in Supabase using `pgcrypto` extension (Supabase Vault)

**Rationale**: Supabase provides the `pgsodium`/`pgcrypto` extension and the Vault schema for encrypting secrets at the column level. Storing tokens in the `social_accounts` table with encryption via Vault avoids managing a separate secrets service. Row Level Security (RLS) ensures each user can only access their own tokens.

**Token refresh pattern**:
- Store `access_token`, `refresh_token`, `expires_at` per social account
- Before each tool call, check `expires_at` — if within 5 minutes, refresh first
- On refresh failure, update `status = 'expired'` and notify user via WhatsApp

**Alternatives considered**:
- HashiCorp Vault: Overkill for a single-service MVP; rejected
- Environment variables: Cannot support multi-tenant per-user tokens; rejected
- Plain text in DB: Security risk; rejected

---

## 4. Dashboard Realtime Updates

**Decision**: Supabase Realtime channel subscriptions on `tasks` and `task_plan_steps` tables

**Rationale**: Supabase Realtime provides postgres_changes events with no additional infrastructure. The frontend subscribes to changes on `tasks` and `task_plan_steps` filtered by `user_id`. This covers task status transitions and step-level progress updates in real time. No separate WebSocket server is needed.

**Subscription pattern**:
```typescript
supabase
  .channel('tasks-feed')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'tasks',
    filter: `user_id=eq.${userId}`
  }, handleTaskChange)
  .subscribe()
```

**Alternatives considered**:
- Server-Sent Events from FastAPI: Extra endpoint to maintain; Supabase Realtime is already available
- Polling: Adds load and latency; rejected in favor of push

---

## 5. Social Platform APIs

### LinkedIn

**Decision**: LinkedIn API v2 — UGC Posts endpoint

- Endpoint: `POST https://api.linkedin.com/v2/ugcPosts`
- Auth: OAuth 2.0, scopes: `w_member_social`, `r_liteprofile`
- Company pages: use `author: "urn:li:organization:{id}"` instead of member URN
- Rate limit: 100 requests/day per app for posting

### Instagram

**Decision**: Meta Graph API v21.0 — Instagram Content Publishing API

- Two-step process: create container → publish container
- Endpoint 1: `POST /{ig-user-id}/media` (create container)
- Endpoint 2: `POST /{ig-user-id}/media_publish` (publish)
- Requires Instagram Business or Creator account linked to Facebook Page
- Auth: Facebook OAuth, scope: `instagram_content_publish`

### Facebook

**Decision**: Meta Graph API v21.0 — Pages API

- Endpoint: `POST /{page-id}/feed`
- Requires Page access token (long-lived)
- Auth: Facebook OAuth, scope: `pages_manage_posts`, `pages_read_engagement`

### Gmail

**Decision**: Google APIs Python client — `gmail.users.messages.send`

- Auth: Google OAuth 2.0, scope: `https://www.googleapis.com/auth/gmail.send`
- Message format: RFC 2822 base64url-encoded
- Python package: `google-api-python-client`, `google-auth-oauthlib`

### Google Sheets

**Decision**: Google APIs Python client — Sheets v4

- Read: `spreadsheets.values.get`
- Append: `spreadsheets.values.append`
- Auth scope: `https://www.googleapis.com/auth/spreadsheets`

### Google Calendar

**Decision**: Google APIs Python client — Calendar v3

- Create event: `events.insert`
- Auth scope: `https://www.googleapis.com/auth/calendar`

---

## 6. Background Task Execution

**Decision**: FastAPI `BackgroundTasks` for MVP; migrate to Celery + Redis if task volume requires

**Rationale**: FastAPI's built-in `BackgroundTasks` runs tasks in the same process after the webhook response is sent. For MVP with low concurrent users, this is sufficient. The task execution loop can block the background task slot for minutes — which is acceptable for a single-tenant or low-volume start. When scale requires, the executor can be moved to a Celery worker with minimal interface changes.

**Alternatives considered**:
- Celery + Redis from day one: Adds Redis infrastructure complexity unnecessarily for MVP; rejected until needed
- APScheduler: Not suited for webhook-triggered one-off tasks; rejected

---

## 7. Agent System Prompt Design

**Decision**: Structured system prompt with explicit tool definitions, task state, and constraints

The system prompt will:
1. Define the agent's role as a marketing automation operator
2. List all available tools with clear descriptions and parameter schemas
3. Include the user's connected platforms (dynamically injected)
4. Enforce the planning phase — agent MUST output a plan in a structured format before any tool calls
5. Enforce the constraint: tool calls are only valid after approval is confirmed

**Plan format** (sent to WhatsApp):
```
Here's my plan for your task:

1. [Action description]
2. [Action description]
3. [Action description]

Reply YES to approve and start execution, or NO to cancel.
```

The plan items map 1:1 to `task_plan_steps` rows inserted into the database when the plan is generated.
