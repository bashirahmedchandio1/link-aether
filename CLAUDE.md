# link-aether Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-15

## Active Technologies

- TypeScript 5 + Next.js 16 (frontend), Python 3.11+ (agent backend) + Next.js 16, React 19, Supabase (auth + Postgres + Realtime), FastAPI, Anthropic SDK (claude-sonnet-4-6), googleapis (Python), httpx, python-dotenv (001-ai-social-agent)

## Project Structure

```text
src/
tests/
```

## Commands

cd src [ONLY COMMANDS FOR ACTIVE TECHNOLOGIES][ONLY COMMANDS FOR ACTIVE TECHNOLOGIES] pytest [ONLY COMMANDS FOR ACTIVE TECHNOLOGIES][ONLY COMMANDS FOR ACTIVE TECHNOLOGIES] ruff check .

## Code Style

TypeScript 5 + Next.js 16 (frontend), Python 3.11+ (agent backend): Follow standard conventions

## Recent Changes

- 001-ai-social-agent: Added TypeScript 5 + Next.js 16 (frontend), Python 3.11+ (agent backend) + Next.js 16, React 19, Supabase (auth + Postgres + Realtime), FastAPI, Anthropic SDK (claude-sonnet-4-6), googleapis (Python), httpx, python-dotenv

<!-- MANUAL ADDITIONS START -->
## Project Overview

Link-Aether is a 24/7 AI Social Media Marketing Dashboard. Two services:
- `main/` — Next.js 16 frontend (TypeScript, Tailwind v4, Supabase SSR)
- `agent-backend/` — FastAPI Python service (AI agent, WhatsApp webhook, platform tools)

Shared data layer: Supabase (Postgres + Realtime)

## Dev Commands

```bash
# Frontend
cd main && npm run dev          # localhost:3000
cd main && npm run build
cd main && npm run lint

# Agent backend
cd agent-backend
source venv/bin/activate
uvicorn main:app --reload       # localhost:8000
pytest
```

## Key Design Rules

- Agent MUST generate a plan and wait for user approval before executing any tool
- Task state transitions are strictly enforced (see specs/001-ai-social-agent/data-model.md)
- All OAuth tokens stored encrypted in Supabase social_accounts table
- Dashboard task feed uses Supabase Realtime — no polling
- Agent backend uses service role key; frontend uses anon key + JWT

## Spec & Contracts

- Full spec: `specs/001-ai-social-agent/spec.md`
- Data model + SQL: `specs/001-ai-social-agent/data-model.md`
- API contracts: `specs/001-ai-social-agent/contracts/`
- Dev setup: `specs/001-ai-social-agent/quickstart.md`
<!-- MANUAL ADDITIONS END -->
