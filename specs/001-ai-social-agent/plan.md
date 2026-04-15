# Implementation Plan: Agentic AI Social Media Marketing Dashboard

**Branch**: `001-ai-social-agent` | **Date**: 2026-04-15 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-ai-social-agent/spec.md`

---

## Summary

Build a 24/7 AI agent operator for social media marketing automation. The system receives natural language commands via WhatsApp, generates a multi-step execution plan, gets user approval, then executes across Google Workspace (Gmail, Sheets, Calendar) and social platforms (LinkedIn, Instagram, Facebook). A real-time Next.js dashboard provides monitoring, web-based approval, post composition, and integration management backed by Supabase.

---

## Technical Context

**Language/Version**: TypeScript 5 + Next.js 16 (frontend), Python 3.11+ (agent backend)
**Primary Dependencies**: Next.js 16, React 19, Supabase (auth + Postgres + Realtime), FastAPI, Anthropic SDK (claude-sonnet-4-6), googleapis (Python), httpx, python-dotenv
**Storage**: Supabase PostgreSQL (persistent data), Supabase Realtime (live dashboard push)
**Testing**: Vitest + React Testing Library (frontend), pytest + httpx (backend)
**Target Platform**: Web (frontend hosted on Vercel), Python API (hosted on Railway/Render/Fly.io), WhatsApp via Meta Cloud API
**Project Type**: Web application (Next.js frontend) + Python API service (FastAPI agent backend)
**Performance Goals**: WhatsApp plan generation < 30s, dashboard step update latency < 3s, post publishing < 60s
**Constraints**: OAuth tokens encrypted at rest, 24/7 availability, task state machine strictly enforced, no action taken before user approval
**Scale/Scope**: Multi-tenant SaaS — each user connects their own accounts; tasks are isolated per user

---

## Constitution Check

*Constitution template is unfilled — no active project principles to enforce. No gate violations.*

---

## Project Structure

### Documentation (this feature)

```text
specs/001-ai-social-agent/
├── plan.md              # This file
├── research.md          # Phase 0: technology decisions
├── data-model.md        # Phase 1: database schema + state machines
├── quickstart.md        # Phase 1: developer setup guide
├── contracts/
│   ├── whatsapp-webhook.md     # Incoming message contract
│   ├── agent-api.md            # FastAPI ↔ Next.js contract
│   └── realtime-events.md      # Supabase Realtime event shapes
└── tasks.md             # Phase 2 output (created by /speckit-tasks)
```

### Source Code (repository root)

```text
link-aether/
├── main/                          # Next.js 16 frontend (existing)
│   └── src/
│       ├── app/
│       │   ├── dashboard/
│       │   │   ├── page.tsx               # Overview: task stats
│       │   │   ├── tasks/
│       │   │   │   └── page.tsx           # Live task feed
│       │   │   ├── posts/
│       │   │   │   └── page.tsx           # Post composer + history
│       │   │   ├── campaigns/
│       │   │   │   └── page.tsx           # Campaign manager
│       │   │   ├── integrations/
│       │   │   │   └── page.tsx           # OAuth connect/disconnect
│       │   │   └── settings/
│       │   │       └── page.tsx           # WhatsApp number + preferences
│       │   ├── api/
│       │   │   ├── auth/callback/         # (existing Supabase auth)
│       │   │   ├── tasks/
│       │   │   │   └── [id]/approve/      # Approve/reject plan from web
│       │   │   └── oauth/
│       │   │       └── [platform]/        # OAuth callback per platform
│       │   └── login/                     # (existing)
│       ├── components/
│       │   ├── dashboard/
│       │   │   ├── TaskFeed.tsx           # Realtime task list
│       │   │   ├── TaskCard.tsx           # Single task with steps
│       │   │   ├── StepLog.tsx            # Step-level log viewer
│       │   │   ├── ApprovalPanel.tsx      # Approve/reject UI
│       │   │   └── StatsOverview.tsx      # Counts + status summary
│       │   ├── posts/
│       │   │   ├── PostComposer.tsx       # Write + platform select
│       │   │   └── PostCard.tsx           # Published/scheduled post
│       │   └── integrations/
│       │       └── PlatformCard.tsx       # Connect/disconnect card
│       └── lib/
│           ├── auth/                      # (existing)
│           ├── supabase/
│           │   └── realtime.ts            # Realtime subscription hooks
│           └── api/
│               └── agent.ts              # Fetch wrapper for agent backend
│
├── agent-backend/                 # FastAPI Python service (new)
│   ├── main.py                    # FastAPI app + CORS + lifespan
│   ├── routers/
│   │   ├── whatsapp.py            # Webhook receive + verify + send
│   │   ├── tasks.py               # Task CRUD for dashboard API
│   │   └── oauth.py               # OAuth token exchange endpoints
│   ├── agent/
│   │   ├── orchestrator.py        # Main agent entry — routes to planner/executor
│   │   ├── planner.py             # Claude call → structured plan
│   │   ├── executor.py            # Step-by-step execution loop
│   │   └── memory.py              # Short-term context per task
│   ├── tools/
│   │   ├── base.py                # Tool interface (name, description, run())
│   │   ├── gmail_tool.py
│   │   ├── sheets_tool.py
│   │   ├── calendar_tool.py
│   │   ├── linkedin_tool.py
│   │   ├── instagram_tool.py
│   │   ├── facebook_tool.py
│   │   └── whatsapp_tool.py       # Send message back to user
│   ├── db/
│   │   └── supabase_client.py     # Supabase Python client + queries
│   ├── config.py                  # Settings via pydantic-settings
│   ├── requirements.txt
│   └── .env.example
│
└── specs/                         # Feature documentation (this dir)
```

**Structure Decision**: Two-service architecture. The existing Next.js frontend is extended with new dashboard pages and API routes. A new FastAPI service handles all AI agent logic, WhatsApp webhook, and platform tool execution. Supabase is the shared data layer connecting both services via Postgres and Realtime.

---

## Complexity Tracking

*No constitution violations — table not required.*

---

## Phase 0: Research

See [research.md](research.md) for full decisions.

**Key decisions:**
- WhatsApp: Meta Cloud API (free, official) over Twilio — avoids per-message cost at scale
- Agent framework: Raw Anthropic SDK with custom tool loop — avoids LangChain overhead for this focused use case
- OAuth token storage: Encrypted in Supabase `social_accounts` table using Supabase Vault (pgcrypto)
- Realtime: Supabase Realtime channel subscriptions on `tasks` and `task_plan_steps` tables
- Social APIs: LinkedIn API v2 (UGC Posts), Meta Graph API v21 (Instagram + Facebook), googleapis Python client

---

## Phase 1: Design

See [data-model.md](data-model.md) and [contracts/](contracts/) for full schema and interface contracts.

**Data model summary:**
- 7 core tables: `social_accounts`, `whatsapp_sessions`, `tasks`, `task_plan_steps`, `task_logs`, `campaigns`, `posts`
- Task lifecycle: `pending → planning → awaiting_approval → executing → completed | failed`
- All tables have `user_id` foreign key to Supabase Auth users — RLS enforced

**Contracts summary:**
- WhatsApp webhook: Meta-signed POST to `/webhook/whatsapp`, verifies `X-Hub-Signature-256`
- Agent API: REST endpoints on FastAPI consumed by Next.js (`GET /tasks`, `POST /tasks/{id}/approve`, `POST /tasks/{id}/reject`)
- Supabase Realtime: Subscribe to `tasks` and `task_plan_steps` channels filtered by `user_id`
