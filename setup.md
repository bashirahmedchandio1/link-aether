# Link-Aether — API Keys Setup Guide

This guide walks you through obtaining every credential in `services/agent-backend/.env`.

---

## 1. Supabase

> Used for: database, auth, realtime subscriptions

### Steps

1. Go to [supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New project** → choose your organisation → give it a name (e.g. `link-aether`) → set a strong database password → pick a region → click **Create new project**.
3. Wait ~2 minutes for the project to spin up.
4. In the sidebar go to **Project Settings → API**.

| Key in `.env` | Where to find it |
|---|---|
| `SUPABASE_URL` | **Project URL** field (e.g. `https://abcxyz.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Under **Project API keys** → `service_role` (click the eye to reveal) |
| `SUPABASE_JWT_SECRET` | **Project Settings → API → JWT Settings** → `JWT Secret` |

> **Warning:** Never expose `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_JWT_SECRET` to the browser. They are backend-only.

### Run the database migration

1. In Supabase sidebar go to **SQL Editor**.
2. Click **New query**.
3. Paste the entire contents of `services/agent-backend/migration.sql`.
4. Click **Run**.

### Enable Realtime

1. Go to **Database → Replication**.
2. Under **Supabase Realtime** make sure the `tasks`, `task_plan_steps`, and `task_logs` tables are toggled ON.

---

## 2. Anthropic (Claude API)

> Used for: AI plan generation with `claude-sonnet-4-6`

### Steps

1. Go to [console.anthropic.com](https://console.anthropic.com) and sign in.
2. In the sidebar click **API Keys**.
3. Click **Create Key** → give it a name (e.g. `link-aether-dev`) → click **Create**.
4. Copy the key immediately — it is only shown once.

| Key in `.env` | Value |
|---|---|
| `ANTHROPIC_API_KEY` | The `sk-ant-...` key you just copied |

> **Billing:** Anthropic requires a credit card for API access. Add one under **Billing** before the key will work.

---

## 3. WhatsApp — Meta Cloud API

> Used for: receiving user commands and sending replies via WhatsApp

This is a multi-step process inside [Meta for Developers](https://developers.facebook.com).

### 3a. Create a Meta App

1. Go to [developers.facebook.com](https://developers.facebook.com) → **My Apps** → **Create App**.
2. Choose **Business** as the app type → click **Next**.
3. Give it a name (e.g. `Link-Aether`) and enter your contact email → click **Create app**.

### 3b. Add the WhatsApp product

1. On the app dashboard scroll down and find **WhatsApp** → click **Set up**.
2. You will land on the **WhatsApp → Getting started** page.

### 3c. Get your credentials

| Key in `.env` | Where to find it |
|---|---|
| `WHATSAPP_PHONE_NUMBER_ID` | **WhatsApp → Getting started** → **From** phone number → the number ID shown in the API call example |
| `WHATSAPP_ACCESS_TOKEN` | Same page → **Temporary access token** (valid 24h for testing). For production, generate a **System User token** via **Business Settings → System Users** |
| `WHATSAPP_APP_SECRET` | **App Settings → Basic** → **App secret** (click Show) |
| `WHATSAPP_VERIFY_TOKEN` | Make up any random string (e.g. `my-secret-webhook-token-123`). You will enter the same value in the Meta webhook config. |

### 3d. Configure the webhook

> You need a public URL. For local dev use [ngrok](https://ngrok.com): `ngrok http 8000`

1. In the Meta dashboard go to **WhatsApp → Configuration**.
2. Under **Webhook** click **Edit**.
3. **Callback URL:** `https://your-ngrok-url.ngrok.io/webhook/whatsapp`
4. **Verify token:** paste the same random string you put in `WHATSAPP_VERIFY_TOKEN`.
5. Click **Verify and save**.
6. Under **Webhook fields** click **Manage** and subscribe to the `messages` field.

### 3e. Add a test phone number

On **WhatsApp → Getting started** you get one free sandbox number. To send from it to your real phone:

1. Under **To** add your personal WhatsApp number.
2. Click **Send message** to verify it.

For production you need to apply for a permanent phone number under **WhatsApp → Phone numbers → Add phone number**.

---

## 4. Google OAuth (Gmail, Sheets, Calendar)

> Used for: sending emails, reading/writing spreadsheets, creating calendar events

### 4a. Create a Google Cloud project

1. Go to [console.cloud.google.com](https://console.cloud.google.com).
2. Click the project selector (top bar) → **New Project** → give it a name → **Create**.

### 4b. Enable the APIs you need

1. In the sidebar go to **APIs & Services → Library**.
2. Search for and **Enable** each of:
   - `Gmail API`
   - `Google Sheets API`
   - `Google Calendar API`

### 4c. Configure the OAuth consent screen

1. Go to **APIs & Services → OAuth consent screen**.
2. Choose **External** → **Create**.
3. Fill in:
   - **App name:** Link-Aether
   - **User support email:** your email
   - **Developer contact email:** your email
4. Click **Save and continue** through the Scopes and Test users screens (you can leave Scopes empty for now).
5. On **Test users** add any Google accounts you'll test with.
6. Click **Back to dashboard**.

### 4d. Create OAuth credentials

1. Go to **APIs & Services → Credentials** → **Create Credentials → OAuth client ID**.
2. **Application type:** Web application.
3. **Name:** Link-Aether Local.
4. **Authorised redirect URIs** — add all three:
   - `http://localhost:3000/api/auth/google/callback`
   - `http://localhost:3000/api/auth/google/gmail`
   - `http://localhost:3000/api/auth/google/sheets`
   - `http://localhost:3000/api/auth/google/calendar`
5. Click **Create** → a popup shows your credentials.

| Key in `.env` | Value |
|---|---|
| `GOOGLE_CLIENT_ID` | **Your Client ID** (ends in `.apps.googleusercontent.com`) |
| `GOOGLE_CLIENT_SECRET` | **Your Client Secret** |
| `GOOGLE_REDIRECT_URI` | `http://localhost:3000/api/auth/google/callback` |

---

## 5. LinkedIn OAuth

> Used for: publishing posts to LinkedIn profiles and company pages

### Steps

1. Go to [linkedin.com/developers](https://www.linkedin.com/developers/) → **Create app**.
2. Fill in:
   - **App name:** Link-Aether
   - **LinkedIn Page:** your company page (create one if needed)
   - **App logo:** any image
3. Click **Create app**.
4. Go to the **Auth** tab of your app.
5. Under **OAuth 2.0 settings → Authorized redirect URLs** add:
   - `http://localhost:3000/api/auth/linkedin/callback`
6. Save.
7. Go to the **Products** tab and request access to:
   - **Share on LinkedIn** (for posting)
   - **Sign In with LinkedIn using OpenID Connect** (for profile info)

| Key in `.env` | Where to find it |
|---|---|
| `LINKEDIN_CLIENT_ID` | **Auth** tab → **Client ID** |
| `LINKEDIN_CLIENT_SECRET` | **Auth** tab → **Primary Client Secret** (click the eye) |
| `LINKEDIN_REDIRECT_URI` | `http://localhost:3000/api/auth/linkedin/callback` |

> **Note:** LinkedIn product access can take a few minutes to be approved (usually instant for Share on LinkedIn).

---

## 6. Meta — Instagram & Facebook

> Used for: publishing posts to Instagram Business accounts and Facebook Pages

Instagram and Facebook both use the same Meta App you created in Step 3 (WhatsApp). You just need to add more products.

### 6a. Add Facebook Login product

1. In your Meta App dashboard scroll to **Add products** → find **Facebook Login** → click **Set up**.
2. Choose **Web** → enter `http://localhost:3000` as the site URL → save.
3. Go to **Facebook Login → Settings**.
4. Under **Valid OAuth Redirect URIs** add:
   - `http://localhost:3000/api/auth/meta/callback`
5. Save changes.

### 6b. Add Instagram Graph API product

1. Back on the dashboard scroll to **Add products** → find **Instagram Graph API** → click **Set up**.
2. Follow the prompts to connect a Facebook Page that is linked to an Instagram Business account.

### 6c. Request permissions

Go to **App Review → Permissions and Features** and request:
- `pages_manage_posts` — publish to Facebook Pages
- `instagram_basic` — read Instagram account info
- `instagram_content_publish` — publish to Instagram

> For development and testing you can use the **Graph API Explorer** with a user token. Production use requires App Review.

### 6d. Get your credentials

| Key in `.env` | Where to find it |
|---|---|
| `META_APP_ID` | **App Settings → Basic** → **App ID** |
| `META_APP_SECRET` | **App Settings → Basic** → **App secret** (click Show) |
| `META_REDIRECT_URI` | `http://localhost:3000/api/auth/meta/callback` |

> **Note:** `META_APP_SECRET` is the same as `WHATSAPP_APP_SECRET`. They refer to the same Meta App.

---

## Final `.env` file

Once you have all the values, create `services/agent-backend/.env`:

```env
# Supabase
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
SUPABASE_JWT_SECRET=your-jwt-secret

# Anthropic
ANTHROPIC_API_KEY=sk-ant-api03-...

# WhatsApp
WHATSAPP_VERIFY_TOKEN=my-secret-webhook-token-123
WHATSAPP_APP_SECRET=abc123metasecret
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_ACCESS_TOKEN=EAABwzLixnjYBO...

# Google
GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# LinkedIn
LINKEDIN_CLIENT_ID=78abc123def456
LINKEDIN_CLIENT_SECRET=AbCdEfGhIjKlMn
LINKEDIN_REDIRECT_URI=http://localhost:3000/api/auth/linkedin/callback

# Meta (Instagram + Facebook — same app as WhatsApp)
META_APP_ID=987654321098765
META_APP_SECRET=abc123metasecret
META_REDIRECT_URI=http://localhost:3000/api/auth/meta/callback

# App
APP_ENV=development
FRONTEND_URL=http://localhost:3000
```

---

## Quick-start commands

```bash
# 1. Start the frontend
cd main
npm install
cp .env.local.example .env.local   # add Supabase anon key + agent URL
npm run dev                         # http://localhost:3000

# 2. Start the agent backend
cd services/agent-backend
python -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                # fill in all keys above
uvicorn main:app --reload           # http://localhost:8000

# 3. Expose backend for WhatsApp webhook (local dev only)
ngrok http 8000
# Copy the https://xxxx.ngrok.io URL → paste into Meta webhook config

# 4. Run backend tests
cd services/agent-backend
pytest
```

---

## Supabase frontend env

The Next.js frontend also needs a `.env.local` in the `main/` directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...   # from Project Settings → API → anon key
NEXT_PUBLIC_AGENT_API_URL=http://localhost:8000
```

The **anon key** (not service role key) goes here — it is safe to expose to the browser.

---

## Cost summary

| Service | Free tier | Paid |
|---|---|---|
| Supabase | 500 MB DB, 2 GB bandwidth | From $25/mo |
| Anthropic | $5 free credit on signup | Pay-as-you-go (~$0.003/1K tokens) |
| Meta (WhatsApp) | 1,000 free conversations/month | ~$0.005–0.09 per conversation |
| Google APIs | Generous free quotas | Rarely needed for small usage |
| LinkedIn API | Free for approved products | Free |
| ngrok | Free 1 tunnel (random URL) | $10/mo for static domain |
