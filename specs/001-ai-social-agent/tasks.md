# Tasks: Agentic AI Social Media Marketing Dashboard

**Input**: Design documents from `/specs/001-ai-social-agent/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓

**Tests**: Not included — feature specification does not require TDD approach.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Paths: `main/` for Next.js frontend, `agent-backend/` for FastAPI service

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the agent-backend service structure and run the database migration. The Next.js `main/` project already exists.

- [ ] T001 Create `agent-backend/` directory with subdirs: `routers/`, `agent/`, `tools/`, `db/`
- [ ] T002 Create `agent-backend/requirements.txt` with: `fastapi`, `uvicorn[standard]`, `anthropic`, `supabase`, `httpx`, `python-jose[cryptography]`, `google-api-python-client`, `google-auth-oauthlib`, `pydantic-settings`, `python-dotenv`
- [ ] T003 [P] Create `agent-backend/.env.example` with all required variable names from `specs/001-ai-social-agent/quickstart.md` (no values)
- [ ] T004 [P] Create `agent-backend/config.py` using `pydantic-settings` to load all env vars with type annotations and validation
- [ ] T005 Run Supabase SQL migration from `specs/001-ai-social-agent/data-model.md` — create all 7 tables, RLS policies, and Realtime publication config

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure shared by all user stories. MUST complete before any user story work begins.

**⚠️ CRITICAL**: All user story phases depend on this phase being complete.

- [ ] T006 Create `agent-backend/db/supabase_client.py` — Supabase Python client using service role key, with helper functions: `get_task()`, `update_task_status()`, `insert_task_plan_steps()`, `append_task_log()`, `get_whatsapp_session()`, `upsert_whatsapp_session()`, `get_social_account_token()`
- [ ] T007 Create `agent-backend/main.py` — FastAPI app with CORS (allow `ALLOWED_ORIGINS`), lifespan handler, JWT validation middleware (validate `Authorization: Bearer` against Supabase JWKS), include routers for `whatsapp`, `tasks`, `oauth`
- [ ] T008 [P] Create `agent-backend/tools/base.py` — abstract `BaseTool` class with `name: str`, `description: str`, `parameters: dict` (JSON Schema), and abstract `async def run(self, **kwargs) -> dict` method; also define `ToolResult` dataclass with `success: bool`, `output: dict`, `error: str | None`
- [ ] T009 Create `agent-backend/agent/memory.py` — `TaskMemory` class that holds short-term context for an executing task: current step, previous tool results, user-provided context; serializable to/from dict for persistence in Supabase `tasks.platform_metadata`
- [ ] T010 Create `main/src/lib/api/agent.ts` — typed fetch wrapper for the agent backend: `approvePlan(taskId)`, `rejectPlan(taskId)`, `getTasks(params)`, `getTask(taskId)`, `publishPost(payload)`, `getIntegrations()`, `disconnectIntegration(platform)` — all add `Authorization: Bearer {supabaseJwt}` header
- [ ] T011 Create `main/src/lib/supabase/realtime.ts` — React hook `useTaskFeed(userId)` that subscribes to `tasks`, `task_plan_steps`, and `task_logs` Supabase Realtime channels filtered by `user_id`, returning live-updated arrays; follows event shapes from `specs/001-ai-social-agent/contracts/realtime-events.md`
- [ ] T012 Create `main/src/app/dashboard/layout.tsx` — shared dashboard layout with sidebar nav linking to: Overview (`/dashboard`), Tasks (`/dashboard/tasks`), Posts (`/dashboard/posts`), Campaigns (`/dashboard/campaigns`), Integrations (`/dashboard/integrations`), Settings (`/dashboard/settings`)

**Checkpoint**: Supabase schema live, FastAPI app starts, frontend can call backend — user story work can begin.

---

## Phase 3: User Story 1 — WhatsApp Command → Plan → Approve → Execute (Priority: P1) 🎯 MVP

**Goal**: User sends a WhatsApp message, agent generates a numbered plan, user approves, agent executes each step and reports progress — fully end-to-end.

**Independent Test**: Send a WhatsApp message "Send a test email to {email} saying hello", receive a plan, reply "yes", verify email arrives and dashboard shows task completed.

### Implementation

- [ ] T013 [US1] Create `agent-backend/tools/whatsapp_tool.py` — `WhatsAppTool` extending `BaseTool`; `send_message(to: str, body: str)` posts to Meta Graph API `/{PHONE_NUMBER_ID}/messages`; validates `X-Hub-Signature-256` on incoming payloads; includes `format_plan_message(steps: list[str]) -> str` helper
- [ ] T014 [US1] Create `agent-backend/routers/whatsapp.py` — `GET /webhook/whatsapp` for Meta verification challenge; `POST /webhook/whatsapp` validates signature, extracts `from` + `text.body`, looks up `whatsapp_sessions` by phone number, routes to orchestrator in `BackgroundTasks`, returns `200 OK` immediately
- [ ] T015 [US1] Create `agent-backend/agent/planner.py` — `generate_plan(user_message: str, connected_tools: list[str], task_id: str) -> list[PlanStep]`; calls `claude-sonnet-4-6` with system prompt that: defines agent role, lists available tools by name, requires plan output as a numbered JSON array of `{step_number, description, tool_name, tool_input}` before any tool calls
- [ ] T016 [US1] Create `agent-backend/agent/orchestrator.py` — `handle_message(phone_number: str, message_text: str)`; if session state is `idle`: create Task (pending → planning), call `planner.generate_plan()`, insert `task_plan_steps`, send plan to user via WhatsApp, set session to `awaiting_approval`; if state is `awaiting_approval`: on "yes/approve" trigger executor, on "no/cancel" mark cancelled; on other text reply with clarification
- [ ] T017 [US1] Create `agent-backend/agent/executor.py` — `execute_task(task_id: str)`; fetches all pending steps ordered by `step_number`; for each step: set step `running`, call tool via `tool_registry[step.tool_name].run(**step.tool_input)`, retry up to 3 times with exponential backoff on failure; on success update step `completed` + store result + increment `tasks.completed_steps`; on final failure update step `failed` + set `tasks.failed_step_id` + mark task `failed`; send WhatsApp progress update after each step; send summary on completion
- [ ] T018 [P] [US1] Create `agent-backend/routers/tasks.py` — `GET /tasks` (list with status filter + pagination), `GET /tasks/{id}` (with steps + logs), `POST /tasks/{id}/approve` (validate `awaiting_approval` state, trigger `executor.execute_task` in background), `POST /tasks/{id}/reject` (set `cancelled`), `GET /tasks/{id}/logs`
- [ ] T019 [US1] Create `main/src/app/api/tasks/[id]/approve/route.ts` — server-side Next.js route that proxies `POST` to agent backend `POST /tasks/{id}/approve` with the user's Supabase JWT
- [ ] T020 [US1] Create `main/src/app/api/tasks/[id]/reject/route.ts` — same pattern as T019 for rejection
- [ ] T021 [US1] Create `main/src/app/dashboard/settings/page.tsx` — form to enter and save the user's WhatsApp phone number (E.164 format); on submit, upserts `whatsapp_sessions` row linking `phone_number` to `user_id`

**Checkpoint**: Full WhatsApp → plan → approve → execute → summary flow works end-to-end. MVP is live.

---

## Phase 4: User Story 2 — Live Dashboard Task Monitoring (Priority: P2)

**Goal**: Dashboard shows real-time task status, step progress, logs, and approve/reject buttons — updating without refresh.

**Independent Test**: Trigger a long task via WhatsApp, open the dashboard, watch each step update live, then approve from the dashboard (not WhatsApp) and confirm execution starts.

### Implementation

- [ ] T022 [US2] Create `main/src/components/dashboard/TaskFeed.tsx` — uses `useTaskFeed(userId)` hook from T011; renders sorted list of `TaskCard` components ordered by `created_at` descending; shows empty state when no tasks
- [ ] T023 [US2] Create `main/src/components/dashboard/TaskCard.tsx` — displays task title, status badge (color-coded per state), progress bar (`completed_steps / total_steps`), expandable step list showing each step's status icon (pending/running spinner/checkmark/X), and `ApprovalPanel` when status is `awaiting_approval`
- [ ] T024 [US2] Create `main/src/components/dashboard/StepLog.tsx` — expandable log viewer for a task; renders `task_logs` entries grouped by step with timestamps, log level color coding (info/warning/error), and scrollable container
- [ ] T025 [US2] Create `main/src/components/dashboard/ApprovalPanel.tsx` — shown only when task is `awaiting_approval`; renders the plan steps as a numbered list, "Approve" button (calls `approvePlan()` from `lib/api/agent.ts`), "Reject" button (calls `rejectPlan()`), loading state during API call
- [ ] T026 [US2] Create `main/src/components/dashboard/StatsOverview.tsx` — summary cards showing: Active tasks count, Completed today, Failed today, Awaiting approval — derived from the live task feed data
- [ ] T027 [US2] Update `main/src/app/dashboard/tasks/page.tsx` — full-page task feed using `TaskFeed` + realtime; header with status filter tabs (All / Active / Awaiting / Completed / Failed)
- [ ] T028 [US2] Update `main/src/app/dashboard/page.tsx` — replace stub with `StatsOverview` + recent 5 tasks list using `useTaskFeed`

**Checkpoint**: Dashboard shows live task state. Approve/reject works from web. No page refresh needed.

---

## Phase 5: User Story 3 — Multi-Platform Social Post Composer (Priority: P3)

**Goal**: User composes a post once, selects platforms (LinkedIn/Instagram/Facebook), publishes or schedules — post appears on platforms within 60 seconds.

**Independent Test**: Compose a post in the dashboard, select LinkedIn (connected), publish — verify post appears on LinkedIn profile and dashboard shows it as published.

### Implementation

- [ ] T029 [US3] Create `agent-backend/tools/linkedin_tool.py` — `LinkedInTool` extending `BaseTool`; `publish_post(user_id, content, media_urls)` — fetches access token from `social_accounts`, posts to `https://api.linkedin.com/v2/ugcPosts` with author URN; returns `{post_url, post_id}`
- [ ] T030 [P] [US3] Create `agent-backend/tools/instagram_tool.py` — `InstagramTool` extending `BaseTool`; `publish_post(user_id, content, media_url)` — two-step: `POST /{ig-user-id}/media` to create container, then `POST /{ig-user-id}/media_publish`; returns `{post_id}`
- [ ] T031 [P] [US3] Create `agent-backend/tools/facebook_tool.py` — `FacebookTool` extending `BaseTool`; `publish_post(user_id, content, media_urls)` — `POST /{page-id}/feed` with page access token from `social_accounts`; returns `{post_id, post_url}`
- [ ] T032 [US3] Add `POST /posts` endpoint to `agent-backend/routers/tasks.py` — validates request body per `contracts/agent-api.md`; creates `posts` row with status `publishing`; dispatches `publish_to_platforms(post_id)` in `BackgroundTasks`; implement `publish_to_platforms()` which calls each selected platform tool in sequence, updates `posts.platform_results` and `posts.status` (published/failed)
- [ ] T033 [US3] Create `main/src/components/posts/PostComposer.tsx` — textarea for content, platform multi-select checkboxes (only shows connected platforms from integrations), optional datetime picker for scheduling, "Publish Now" / "Schedule" buttons, character count per platform limits
- [ ] T034 [US3] Create `main/src/components/posts/PostCard.tsx` — displays post preview, platform badges, status (draft/scheduled/published/failed), published timestamp, links to live posts from `platform_results`
- [ ] T035 [US3] Create `main/src/app/dashboard/posts/page.tsx` — `PostComposer` at top, list of all posts (fetched from Supabase `posts` table, sorted by `created_at` desc) below

**Checkpoint**: Posts composed in dashboard publish to all selected connected platforms.

---

## Phase 6: User Story 4 — Google Workspace Automation (Priority: P4)

**Goal**: Agent can read/write Google Sheets, send Gmail, and create Calendar events as part of task execution via WhatsApp commands.

**Independent Test**: Send WhatsApp "Read row 2 from my 'Test Sheet' and email it to {email}" — verify the email arrives with the sheet data in the body and task shows completed in dashboard.

### Implementation

- [ ] T036 [US4] Create `agent-backend/tools/gmail_tool.py` — `GmailTool` extending `BaseTool`; `send_email(user_id, to, subject, body)` — builds Gmail API service with user's OAuth token, constructs RFC 2822 message, calls `users.messages.send`; returns `{message_id}`
- [ ] T037 [P] [US4] Create `agent-backend/tools/sheets_tool.py` — `SheetsTool` extending `BaseTool`; `read_rows(user_id, spreadsheet_id, range)` calls `spreadsheets.values.get`; `append_row(user_id, spreadsheet_id, range, values)` calls `spreadsheets.values.append`; returns structured row data
- [ ] T038 [P] [US4] Create `agent-backend/tools/calendar_tool.py` — `CalendarTool` extending `BaseTool`; `create_event(user_id, title, start_datetime, end_datetime, description)` calls `events.insert` on primary calendar; returns `{event_id, event_url}`
- [ ] T039 [US4] Update `agent-backend/agent/planner.py` — add Google tools (`gmail_tool`, `sheets_tool`, `calendar_tool`) to the tool definitions passed in the Claude system prompt; ensure planner can map user intent involving emails/sheets/calendar to these tools
- [ ] T040 [US4] Create `agent-backend/agent/tool_registry.py` — dict mapping `tool_name: str → BaseTool instance`; instantiate all tools (`WhatsAppTool`, `GmailTool`, `SheetsTool`, `CalendarTool`, `LinkedInTool`, `InstagramTool`, `FacebookTool`); update `executor.py` to import and use this registry

**Checkpoint**: WhatsApp tasks involving Gmail, Sheets, and Calendar execute correctly end-to-end.

---

## Phase 7: User Story 5 — Platform Integration Setup (Priority: P5)

**Goal**: User can connect and disconnect all 6 platforms from the Integrations page using OAuth. Connected status is visible. Tokens refresh automatically.

**Independent Test**: Click "Connect Gmail", complete OAuth flow, verify Gmail shows "Connected", disconnect it, verify it shows "Disconnected" and agent cannot send emails.

### Implementation

- [ ] T041 [US5] Create `agent-backend/routers/oauth.py` — OAuth flows for all 3 providers:
  - **Google** (`GET /oauth/google/start` → redirect to Google consent; `GET /oauth/google/callback` → exchange code, store tokens in `social_accounts` for `gmail`, `google_sheets`, `google_calendar`)
  - **LinkedIn** (`GET /oauth/linkedin/start` → redirect; `GET /oauth/linkedin/callback` → store token)
  - **Meta** (`GET /oauth/meta/start` → redirect; `GET /oauth/meta/callback` → exchange for long-lived token, store for `instagram` and `facebook`)
- [ ] T042 [US5] Create `main/src/app/api/oauth/[platform]/route.ts` — Next.js API route that initiates OAuth by redirecting to `{AGENT_BACKEND_URL}/oauth/{platform}/start?user_id={userId}&redirect_uri={...}`
- [ ] T043 [US5] Add `GET /integrations` and `DELETE /integrations/{platform}` to `agent-backend/routers/oauth.py` — GET returns connection status for all 6 platforms per authenticated user; DELETE sets `status = disconnected` and clears tokens in `social_accounts`
- [ ] T044 [US5] Create `main/src/components/integrations/PlatformCard.tsx` — card per platform showing: platform icon + name, connection status badge (Connected/Disconnected/Expired), connected account identifier, "Connect" button (triggers OAuth) or "Disconnect" button (calls DELETE API), "Reconnect" when expired
- [ ] T045 [US5] Create `main/src/app/dashboard/integrations/page.tsx` — fetches integrations via `getIntegrations()`, renders a `PlatformCard` for each of the 6 platforms; handles OAuth callback result (show success/error toast on return)

**Checkpoint**: All OAuth flows work. Connect/disconnect toggles correctly. Agent uses tokens from `social_accounts`.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Reliability, UX completeness, and cross-cutting improvements across all user stories.

- [ ] T046 [P] Add token refresh logic to `agent-backend/db/supabase_client.py` — `get_valid_token(user_id, platform)` checks `token_expires_at`, refreshes via provider API if within 5 minutes of expiry, updates `social_accounts`, returns fresh token; on refresh failure sets `status = expired` and sends WhatsApp notification
- [ ] T047 [P] Add exponential backoff retry wrapper to `agent-backend/tools/base.py` — `async def run_with_retry(self, max_retries=3, **kwargs)` catches exceptions, waits `2^attempt` seconds between retries, logs each attempt to `task_logs`, raises after max retries
- [ ] T048 Create `main/src/app/dashboard/campaigns/page.tsx` — basic campaign manager: list campaigns from Supabase, create new campaign form (name, description, date range, target platforms), link tasks and posts to a campaign
- [ ] T049 [P] Add request/response logging middleware to `agent-backend/main.py` — log method, path, status, duration for every request; mask Authorization header value
- [ ] T050 [P] Add loading skeletons to `main/src/components/dashboard/TaskFeed.tsx` and `main/src/components/posts/PostComposer.tsx` for initial data load state
- [ ] T051 Add error boundary to `main/src/app/dashboard/layout.tsx` — catches unhandled render errors in any dashboard page, shows a friendly error message with retry button
- [ ] T052 Validate full quickstart.md flow end-to-end — connect Gmail, send a WhatsApp task, approve, verify task completes and dashboard updates; document any deviations from quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Requires Phase 1 complete — **BLOCKS all user story phases**
- **User Story Phases (3–7)**: All require Phase 2 complete; can then proceed in priority order or in parallel
- **Polish (Phase 8)**: Requires all desired user story phases complete

### User Story Dependencies

| Story | Phase | Depends On | Can Parallelize With |
|-------|-------|------------|----------------------|
| US1 — WhatsApp Agent | Phase 3 | Phase 2 | US2, US5 (after Phase 2) |
| US2 — Dashboard Monitoring | Phase 4 | Phase 2 + US1 (for task data) | US3, US4, US5 |
| US3 — Post Composer | Phase 5 | Phase 2 | US4, US5 |
| US4 — Google Workspace | Phase 6 | Phase 2 + US1 executor (T040) | US3, US5 |
| US5 — Platform Integration | Phase 7 | Phase 2 | US3 |

### Within Each User Story

- Models/tools before services
- Services before endpoints
- Backend endpoints before frontend components
- Components before pages
- Each story's backend complete before wiring frontend

### Parallel Opportunities

**Phase 1**: T003, T004 can run in parallel after T001
**Phase 2**: T008, T009 can run parallel after T007; T010, T011 can run parallel after T006
**Phase 3**: T018 (tasks router) parallel with T013–T017; T019, T020 parallel with each other
**Phase 5**: T030, T031 parallel after T029; T032 depends on T029-T031
**Phase 6**: T037, T038 parallel with T036; T039, T040 depend on all tools
**Phase 8**: T046, T047, T049, T050 all independently parallelizable

---

## Parallel Example: User Story 1 (WhatsApp Agent)

```bash
# After Phase 2 completes, launch Phase 3 in sequence:

# T013 + T014 can run in parallel (different files):
Task: "Create agent-backend/tools/whatsapp_tool.py"
Task: "Create agent-backend/routers/whatsapp.py"          # wait for T013

# T015 standalone:
Task: "Create agent-backend/agent/planner.py"

# T016 depends on T015 + T013:
Task: "Create agent-backend/agent/orchestrator.py"

# T017 depends on T016 + all tools from Phase 6:
Task: "Create agent-backend/agent/executor.py"

# T018 can run in parallel with T013-T017 (different files):
Task: "Add GET/POST endpoints to agent-backend/routers/tasks.py"

# T019 + T020 parallel (different files):
Task: "Create main/src/app/api/tasks/[id]/approve/route.ts"
Task: "Create main/src/app/api/tasks/[id]/reject/route.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T005)
2. Complete Phase 2: Foundational (T006–T012) — **critical gate**
3. Complete Phase 3: User Story 1 (T013–T021)
4. **STOP and VALIDATE**: Send a WhatsApp task, receive plan, approve, see it execute
5. Demo/deploy — the core value proposition is live

### Incremental Delivery

1. **Setup + Foundational** → infrastructure ready (Phase 1–2)
2. **+ US1** → WhatsApp agent working → **MVP** (Phase 3)
3. **+ US2** → Dashboard monitoring live (Phase 4)
4. **+ US3** → Post composer working (Phase 5)
5. **+ US4** → Google Workspace tools enabled (Phase 6)
6. **+ US5** → OAuth integration setup (Phase 7)
7. **+ Polish** → Production-ready (Phase 8)

### Parallel Team Strategy

With 2+ developers after Phase 2 completes:
- **Dev A**: US1 (WhatsApp agent loop) → US4 (Google tools extend executor)
- **Dev B**: US5 (OAuth + integrations) → US3 (post composer + social tools)
- **Dev C**: US2 (dashboard realtime UI) → Polish

---

## Notes

- `[P]` tasks touch different files — safe to run concurrently
- `[Story]` label maps each task to its user story for traceability
- Each user story phase is independently testable — validate before moving to the next
- The agent MUST NOT call tools before the user approves the plan (enforced in `orchestrator.py`)
- All platform API tokens come from `social_accounts` table — never hardcoded per-task
- Commit after each task or logical group; use branch `001-ai-social-agent`
