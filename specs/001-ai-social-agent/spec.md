# Feature Specification: Agentic AI Social Media Marketing Dashboard

**Feature Branch**: `001-ai-social-agent`
**Created**: 2026-04-15
**Status**: Draft
**Input**: User description: "Agentic AI Social Media Marketing Dashboard with the googleapis(gmail, google sheets, calender) and linkedin, instagram, facebook, whatsapp this will be 24/7 AI Agentic Operator We'll also build a Whatsapp chatbot that will talk with user and when user give a task to the chatbot it will plan first and then give plan to the user and user will approve the agent will start doing the plan"

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - WhatsApp Command → Plan → Approve → Execute (Priority: P1)

A business user sends a natural language marketing task via WhatsApp (e.g., "Post about our new product launch on LinkedIn and send follow-up emails to this week's leads"). The AI agent interprets the request, generates a numbered step-by-step execution plan, and sends it back to the user on WhatsApp. The user reviews the plan and replies "yes" to approve or "no" to cancel. Upon approval, the agent executes each step sequentially, reports progress after each step, and sends a final summary when complete.

**Why this priority**: This is the core value proposition of the entire product. Every other feature supports this flow. Without it, the product does not exist.

**Independent Test**: Can be tested end-to-end with a single WhatsApp conversation — send a task, receive a plan, approve it, and verify all steps complete with a summary reply.

**Acceptance Scenarios**:

1. **Given** a connected user sends "Post our weekly update to LinkedIn and log it in our tracking sheet" via WhatsApp, **When** the AI agent receives the message, **Then** the agent replies within 30 seconds with a numbered plan listing each action it will take (e.g., "1. Draft LinkedIn post, 2. Publish post, 3. Add row to tracking sheet") and asks for approval.
2. **Given** the agent has sent a plan, **When** the user replies "yes" or "approve", **Then** the agent begins executing steps, sends a progress update after each step, and sends a final summary message when all steps complete.
3. **Given** the agent has sent a plan, **When** the user replies "no" or "cancel", **Then** the agent confirms cancellation and takes no further action.
4. **Given** the agent is executing a plan and a step fails (e.g., platform API error), **When** the failure occurs, **Then** the agent notifies the user on WhatsApp of the specific failure, stops execution, and marks the task as failed in the dashboard.
5. **Given** a user sends an ambiguous message the agent cannot parse into a clear plan, **When** the agent processes it, **Then** the agent replies asking for clarification rather than generating a plan.

---

### User Story 2 - Live Dashboard Task Monitoring (Priority: P2)

A business user opens the web dashboard and sees a real-time feed of all agent tasks. Each task shows its current state (planning, awaiting approval, executing, completed, failed), the steps involved, which step is currently running, and a full log of outputs from each completed step. The user can also approve or reject pending plans directly from the dashboard as an alternative to WhatsApp.

**Why this priority**: Dashboard visibility gives users confidence in what the agent is doing and enables teams to monitor activity without being tied to WhatsApp.

**Independent Test**: Can be tested by triggering a long-running task and watching the dashboard update in real time without refreshing the page.

**Acceptance Scenarios**:

1. **Given** an agent task is executing, **When** a user opens the dashboard tasks page, **Then** they see the task with its current step highlighted, completed steps checked off, and failed steps marked — all without refreshing the page.
2. **Given** a task is in "awaiting approval" state, **When** a user views it on the dashboard, **Then** they see the full plan and can click "Approve" or "Reject" buttons as an alternative to WhatsApp reply.
3. **Given** a task has completed, **When** a user views its log, **Then** they see a timestamped entry for each step showing what action was taken and what result was returned.

---

### User Story 3 - Multi-Platform Social Post Composer (Priority: P3)

A user can compose a social media post from the dashboard and publish it simultaneously to any combination of LinkedIn, Instagram, and Facebook. The user writes the content once, selects target platforms, and publishes or schedules it. The agent handles platform-specific publishing.

**Why this priority**: Core recurring use case for any marketing team — compose once, publish everywhere — which drives daily engagement with the product.

**Independent Test**: Can be tested by composing a post and publishing to at least one connected platform, then verifying it appears on that platform.

**Acceptance Scenarios**:

1. **Given** a user has LinkedIn and Instagram connected, **When** they compose a post and select both platforms and click publish, **Then** the post is published to both platforms and the dashboard shows confirmation.
2. **Given** a user wants to schedule a post for a future time, **When** they set a publish date/time and confirm, **Then** the system schedules and publishes it automatically at that time without further user action.
3. **Given** a user has published posts, **When** they view the Posts section, **Then** they see each post listed with its status (published/scheduled), target platforms, and timestamp.

---

### User Story 4 - Google Workspace Automation (Priority: P4)

The agent can read from and write to Google Sheets, send emails via Gmail, and create events in Google Calendar as part of executing tasks. For example, the agent reads a list of leads from a Sheet, sends personalized emails via Gmail, and adds a Calendar reminder — all in one task execution.

**Why this priority**: Google Workspace is the backbone of most business workflows. Without it, many real-world marketing tasks cannot be automated end-to-end.

**Independent Test**: Can be tested by creating a task that reads one row from a Sheet and sends one Gmail — verifying the data was read correctly and the email arrived.

**Acceptance Scenarios**:

1. **Given** the agent has a task to "send follow-up emails to this week's leads from the Q2 sheet", **When** executing, **Then** the agent reads the specified sheet, composes personalized emails, and sends them via Gmail — logging how many were sent.
2. **Given** a task requires adding a row to a Sheet, **When** the agent completes that step, **Then** the new row appears in the Google Sheet with the correct data within 60 seconds.
3. **Given** a task includes scheduling a follow-up, **When** the agent creates a Calendar event, **Then** the event appears on the user's Google Calendar with the correct title, date, and description.

---

### User Story 5 - Platform Integration Setup (Priority: P5)

A user can connect their social media accounts and Google Workspace to Link-Aether from the Integrations page using standard OAuth authorization flows. Connected integrations are visible with their status. Users can disconnect or reconnect platforms at any time.

**Why this priority**: Prerequisite for all automation to work, but set up once and rarely revisited — lower daily impact than operational features.

**Independent Test**: Can be tested by connecting one platform (e.g., Gmail) and verifying the agent can send a test email through it.

**Acceptance Scenarios**:

1. **Given** a user clicks "Connect Gmail", **When** they complete the OAuth authorization flow, **Then** Gmail shows as "Connected" on the Integrations page and the agent can send emails on their behalf.
2. **Given** a platform is already connected, **When** a user clicks "Disconnect", **Then** the integration is removed and the agent can no longer take actions on that platform until reconnected.
3. **Given** an OAuth token has expired, **When** the agent attempts to use that platform, **Then** the user is notified in the dashboard and via WhatsApp that reauthorization is needed, and the task step is paused rather than silently failed.

---

### Edge Cases

- What happens when the user sends a WhatsApp message while another task is executing? The agent queues the new request and informs the user it will process it after the current task completes.
- What happens if a social platform API is unavailable during execution? The agent retries up to 3 times with increasing delays, then marks that step as failed and notifies the user, completing remaining steps if possible.
- What happens if the user's referenced Google Sheet does not exist or has no matching data? The agent reports the specific issue in its WhatsApp message and pauses that step, asking the user for clarification.
- What happens if the user approves a plan but then closes WhatsApp? The agent continues execution server-side and sends the summary when the user reconnects — no client session is required for execution.
- What happens if an agent task runs longer than 30 minutes? The task is flagged as "stalled" on the dashboard and the user is notified on WhatsApp with the last known completed step.
- What happens if two team members trigger tasks that would both post to the same platform page at the same time? The second task queues behind the first to prevent duplicate or conflicting posts.

---

## Requirements *(mandatory)*

### Functional Requirements

**WhatsApp Agent Core**

- **FR-001**: The system MUST receive incoming WhatsApp messages via a secure webhook and begin processing within 10 seconds.
- **FR-002**: The system MUST interpret natural language marketing commands and generate a structured, numbered execution plan.
- **FR-003**: The system MUST send the generated plan to the user on WhatsApp and wait for explicit approval before executing any action.
- **FR-004**: The system MUST recognize "yes" and "approve" as approval responses, and "no" and "cancel" as rejection responses — any other reply triggers a clarification request.
- **FR-005**: The system MUST execute approved plans step by step, sending a WhatsApp progress update after each step completes or fails.
- **FR-006**: The system MUST send a completion summary to the user on WhatsApp when all steps finish, including count of steps completed and any failures.
- **FR-007**: The system MUST operate 24 hours a day, 7 days a week without manual intervention.

**Dashboard**

- **FR-008**: The dashboard MUST display a real-time task feed showing task status and step progress without requiring a page refresh.
- **FR-009**: The dashboard MUST allow users to approve or reject pending agent plans from the web interface as an alternative to WhatsApp.
- **FR-010**: Each task in the dashboard MUST show a detailed log of every step with timestamps, actions taken, and results.
- **FR-011**: The dashboard MUST include a post composer for creating and publishing content to one or more connected social platforms simultaneously.
- **FR-012**: The dashboard MUST support post scheduling — publishing content at a user-specified future date and time automatically.
- **FR-013**: The dashboard MUST provide an Integrations page showing connection status for each platform with connect and disconnect controls.

**Google Workspace**

- **FR-014**: The system MUST read data from any Google Sheet accessible to the connected account.
- **FR-015**: The system MUST append rows to Google Sheets as part of task execution.
- **FR-016**: The system MUST compose and send emails via the connected Gmail account.
- **FR-017**: The system MUST create Google Calendar events with a title, date/time, and description.

**Social Media**

- **FR-018**: The system MUST publish posts to LinkedIn (personal profile or company page) via the connected account.
- **FR-019**: The system MUST publish posts to Instagram via the connected Business or Creator account.
- **FR-020**: The system MUST publish posts to a Facebook page via the connected account.
- **FR-021**: The system MUST store all OAuth tokens securely and refresh them automatically before expiry.

**Reliability & Observability**

- **FR-022**: The system MUST retry failed integration steps up to 3 times with exponential backoff before marking a step as failed.
- **FR-023**: The system MUST log every agent action, tool invocation, and result to persistent storage for audit purposes.
- **FR-024**: The system MUST notify the user — via both WhatsApp and the dashboard — whenever any task step fails.

### Key Entities

- **Task**: A user-initiated automation job — tracks status lifecycle (pending → planning → awaiting_approval → executing → completed/failed), originating message, and associated plan steps.
- **Task Plan Step**: A single atomic action within a task (e.g., "Send email to lead@company.com") — has an order index, status, action type, inputs, and result output.
- **Task Log Entry**: A timestamped record of what the agent did at each step — linked to a task and step, includes action details and outcome.
- **Social Account**: A connected platform credential per user — stores platform name, account identifier, OAuth tokens (encrypted at rest), token expiry, and connection status.
- **Campaign**: A named marketing initiative grouping related posts and tasks — has a name, description, date range, and target platforms.
- **Post**: A piece of content published or scheduled for social platforms — has content body, optional media, target platforms, publish time, and status (draft/scheduled/published).
- **WhatsApp Session**: Tracks conversation state per phone number — stores the current task being discussed and approval-pending context.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users receive a complete, actionable execution plan on WhatsApp within 30 seconds of sending a task message.
- **SC-002**: Agent tasks with up to 5 steps complete end-to-end within 5 minutes of user approval under normal platform conditions.
- **SC-003**: The dashboard reflects task status changes within 3 seconds of each step completing — verified by observation without page refresh.
- **SC-004**: 95% of WhatsApp commands containing a clear action (post, email, update sheet) result in a correctly structured plan on the first attempt.
- **SC-005**: Users can connect all 6 platforms (Gmail, Google Sheets, Google Calendar, LinkedIn, Instagram, Facebook) from the Integrations page in under 10 minutes total setup time.
- **SC-006**: Posts published from the dashboard appear on the target social platform within 60 seconds of the publish action.
- **SC-007**: The system processes incoming WhatsApp messages at any hour with less than 1 hour of unplanned downtime per calendar month.
- **SC-008**: All task execution history is retained and viewable in the dashboard for a minimum of 90 days.
- **SC-009**: Approving or rejecting an agent plan from both WhatsApp and the dashboard results in correct behavior 100% of the time — both methods are fully functional.

---

## Assumptions

- Users have an active Meta Business WhatsApp API account (or equivalent WhatsApp Business API provider) to send and receive messages programmatically.
- Users have a Google account with appropriate permissions for Gmail, Sheets, and Calendar — personal or Workspace accounts are both supported.
- Users have business, creator, or page accounts on LinkedIn, Instagram, and Facebook that permit API-based publishing.
- The system handles one active task per WhatsApp conversation thread at a time; conversation memory is scoped to the current task context.
- Mobile push notifications and email notifications for the web dashboard are out of scope for v1 — all user notifications are delivered via WhatsApp.
- Image and video attachment support in the post composer is in scope, but AI-generated image creation is out of scope for v1.
- Each user connects and manages their own platform accounts; shared team social accounts will be supported in a future version.
- The existing Supabase-based authentication system is reused for user identity — no additional auth provider is required.
- The AI model interpreting commands and generating plans is accessed via API and requires no custom training for v1.
