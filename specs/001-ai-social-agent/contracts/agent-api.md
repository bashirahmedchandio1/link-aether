# Contract: Agent Backend API

**Direction**: Next.js frontend → FastAPI agent backend
**Base URL**: `AGENT_BACKEND_URL` env var (e.g., `http://localhost:8000` for local dev)
**Auth**: All endpoints require `Authorization: Bearer {supabase_jwt}` header. The backend validates the JWT against Supabase's JWKS endpoint.

---

## Endpoints

### `GET /tasks`

List tasks for the authenticated user.

**Query parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `status` | `string` | (all) | Filter by status: `pending`, `planning`, `awaiting_approval`, `executing`, `completed`, `failed`, `cancelled` |
| `limit` | `int` | `20` | Number of results |
| `offset` | `int` | `0` | Pagination offset |

**Response `200 OK`**:
```json
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Post product launch on LinkedIn",
      "original_message": "Post our product launch on LinkedIn and log to sheet",
      "status": "awaiting_approval",
      "triggered_via": "whatsapp",
      "total_steps": 3,
      "completed_steps": 0,
      "created_at": "2026-04-15T10:00:00Z",
      "updated_at": "2026-04-15T10:00:05Z",
      "steps": [
        {
          "id": "uuid",
          "step_number": 1,
          "description": "Draft LinkedIn post about product launch",
          "tool_name": "linkedin_tool",
          "status": "pending"
        }
      ]
    }
  ],
  "total": 42,
  "limit": 20,
  "offset": 0
}
```

---

### `GET /tasks/{task_id}`

Get full detail for a single task including all steps and logs.

**Response `200 OK`**:
```json
{
  "id": "uuid",
  "title": "...",
  "status": "executing",
  "steps": [ /* full step objects with result, error_message */ ],
  "logs": [
    {
      "id": "uuid",
      "step_id": "uuid",
      "level": "info",
      "event": "step_started",
      "message": "Running: Draft LinkedIn post",
      "created_at": "2026-04-15T10:00:10Z"
    }
  ]
}
```

**Response `404 Not Found`**: Task not found or belongs to different user.

---

### `POST /tasks/{task_id}/approve`

Approve a task plan from the web dashboard (equivalent to WhatsApp "yes").

**Request body**: empty

**Response `200 OK`**:
```json
{ "status": "executing", "message": "Task approved. Execution started." }
```

**Response `409 Conflict`**: Task is not in `awaiting_approval` state.

---

### `POST /tasks/{task_id}/reject`

Reject a task plan from the web dashboard (equivalent to WhatsApp "no").

**Request body**: empty

**Response `200 OK`**:
```json
{ "status": "cancelled", "message": "Task cancelled." }
```

**Response `409 Conflict`**: Task is not in `awaiting_approval` state.

---

### `GET /tasks/{task_id}/logs`

Get all log entries for a task, ordered by `created_at` ascending.

**Response `200 OK`**:
```json
{
  "logs": [ /* task_logs rows */ ]
}
```

---

### `POST /posts`

Publish or schedule a post to one or more social platforms.

**Request body**:
```json
{
  "content": "Excited to announce our product launch! 🚀",
  "platforms": ["linkedin", "instagram"],
  "media_urls": [],
  "scheduled_at": null,
  "campaign_id": null
}
```

**Response `201 Created`**:
```json
{
  "id": "uuid",
  "status": "publishing",
  "platforms": ["linkedin", "instagram"],
  "scheduled_at": null
}
```

**Response `422 Unprocessable Entity`**: Missing required fields or invalid platform name.

---

### `GET /integrations`

Get connection status for all platforms for the authenticated user.

**Response `200 OK`**:
```json
{
  "integrations": [
    {
      "platform": "gmail",
      "status": "connected",
      "account_identifier": "user@gmail.com",
      "token_expires_at": "2026-05-15T10:00:00Z"
    },
    {
      "platform": "linkedin",
      "status": "disconnected",
      "account_identifier": null,
      "token_expires_at": null
    }
  ]
}
```

---

### `DELETE /integrations/{platform}`

Disconnect a platform integration.

**Response `200 OK`**:
```json
{ "platform": "linkedin", "status": "disconnected" }
```

---

## Error Response Format

All error responses follow:
```json
{
  "error": "human_readable_error_code",
  "message": "Detailed description of the error",
  "detail": {}
}
```

**Common HTTP status codes**:
| Code | Meaning |
|------|---------|
| `400` | Bad request (invalid input) |
| `401` | Missing or invalid JWT |
| `403` | Forbidden (resource belongs to another user) |
| `404` | Resource not found |
| `409` | Conflict (invalid state transition) |
| `422` | Validation error |
| `500` | Internal server error |
