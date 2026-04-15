# Developer Quickstart: Agentic AI Social Media Marketing Dashboard

**Branch**: `001-ai-social-agent` | **Date**: 2026-04-15

---

## Prerequisites

- Node.js 20+
- Python 3.11+
- Supabase account + project
- Meta Developer account (WhatsApp Business API)
- Google Cloud project (OAuth 2.0 credentials)
- LinkedIn Developer account

---

## 1. Clone & Install

```bash
# From repo root
cd main && npm install

# Agent backend
cd ../agent-backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

---

## 2. Supabase Setup

1. Create a new Supabase project at supabase.com
2. Go to **SQL Editor** and run the full migration from `specs/001-ai-social-agent/data-model.md`
3. In **Project Settings → API**, copy:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (for agent backend — keep secret)
4. Enable Realtime for `tasks`, `task_plan_steps`, `task_logs` tables

---

## 3. Frontend Environment

Create `main/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_AGENT_BACKEND_URL=http://localhost:8000
```

---

## 4. Agent Backend Environment

Create `agent-backend/.env`:

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Anthropic
ANTHROPIC_API_KEY=sk-ant-...

# WhatsApp (Meta Cloud API)
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
WHATSAPP_ACCESS_TOKEN=your-permanent-token
WHATSAPP_APP_SECRET=your-app-secret
WHATSAPP_VERIFY_TOKEN=any-random-string-you-choose

# Google OAuth App
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# LinkedIn OAuth App
LINKEDIN_CLIENT_ID=your-linkedin-client-id
LINKEDIN_CLIENT_SECRET=your-linkedin-client-secret

# Meta (Facebook/Instagram) OAuth App
META_APP_ID=your-meta-app-id
META_APP_SECRET=your-meta-app-secret

# CORS: comma-separated allowed origins
ALLOWED_ORIGINS=http://localhost:3000
```

---

## 5. WhatsApp Webhook Setup

1. Go to **Meta Developers → Your App → WhatsApp → Configuration**
2. Set webhook URL to: `https://your-backend-domain.com/webhook/whatsapp`
3. Set verify token to match `WHATSAPP_VERIFY_TOKEN` in your `.env`
4. Subscribe to `messages` field
5. For local development, use [ngrok](https://ngrok.com): `ngrok http 8000`

---

## 6. Google OAuth Setup

1. Go to **Google Cloud Console → APIs & Services → Credentials**
2. Create an OAuth 2.0 Client ID (Web application)
3. Add authorized redirect URI: `http://localhost:8000/oauth/google/callback`
4. Enable APIs: Gmail API, Google Sheets API, Google Calendar API
5. Copy Client ID and Secret to `agent-backend/.env`

---

## 7. Run Development Servers

```bash
# Terminal 1: Next.js frontend
cd main && npm run dev
# → http://localhost:3000

# Terminal 2: FastAPI agent backend
cd agent-backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
# → http://localhost:8000
# → API docs at http://localhost:8000/docs
```

---

## 8. Register a WhatsApp Number

In the dashboard at `http://localhost:3000/dashboard/settings`:
1. Enter your WhatsApp phone number (E.164 format, e.g., `+15559998888`)
2. Save — this creates a `whatsapp_sessions` row linking your number to your account

---

## 9. Test the Full Flow

1. Connect at least one integration at `/dashboard/integrations` (start with Gmail)
2. Send a WhatsApp message from your registered number:
   > "Send a test email to myemail@gmail.com saying hello from the agent"
3. The bot should reply with a plan within 30 seconds
4. Reply "yes" to approve
5. Check the dashboard at `/dashboard/tasks` for live step updates
6. Check your email for the test message

---

## Project Scripts

| Command | Description |
|---------|-------------|
| `cd main && npm run dev` | Start Next.js dev server |
| `cd main && npm run build` | Build for production |
| `cd main && npm run lint` | Run ESLint |
| `cd agent-backend && uvicorn main:app --reload` | Start FastAPI with hot reload |
| `cd agent-backend && pytest` | Run backend tests |

---

## Architecture Diagram

```
Browser (Next.js)
      │
      ├─ Supabase Realtime (WebSocket) ──→ Live task feed
      │
      └─ REST calls ──→ FastAPI agent backend
                              │
                    ┌─────────┴─────────┐
                    │                   │
               Supabase DB         External APIs
               (tasks, logs)       (WhatsApp, Gmail,
                                    Sheets, LinkedIn...)
```
