# Contract: WhatsApp Webhook

**Direction**: Meta Cloud API → FastAPI agent backend
**Endpoint**: `POST /webhook/whatsapp`
**Verification**: `GET /webhook/whatsapp`

---

## Verification Request (GET)

Meta sends a one-time GET during webhook setup.

**Query parameters**:
| Parameter | Value |
|-----------|-------|
| `hub.mode` | `subscribe` |
| `hub.verify_token` | Must match `WHATSAPP_VERIFY_TOKEN` env var |
| `hub.challenge` | Random string to echo back |

**Expected response**: `200 OK` with body = `hub.challenge` value (plain text)

---

## Incoming Message (POST)

**Headers**:
| Header | Description |
|--------|-------------|
| `X-Hub-Signature-256` | HMAC-SHA256 of request body, keyed with `WHATSAPP_APP_SECRET` |
| `Content-Type` | `application/json` |

**Signature validation** (MUST be performed before processing):
```
expected = "sha256=" + hmac_sha256(WHATSAPP_APP_SECRET, raw_body_bytes).hexdigest()
assert X-Hub-Signature-256 == expected
```

**Payload structure** (text message from user):
```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "WHATSAPP_BUSINESS_ACCOUNT_ID",
      "changes": [
        {
          "value": {
            "messaging_product": "whatsapp",
            "metadata": {
              "display_phone_number": "15550001234",
              "phone_number_id": "PHONE_NUMBER_ID"
            },
            "contacts": [
              {
                "profile": { "name": "User Name" },
                "wa_id": "15559998888"
              }
            ],
            "messages": [
              {
                "from": "15559998888",
                "id": "wamid.UNIQUE_MESSAGE_ID",
                "timestamp": "1234567890",
                "text": { "body": "Post our product launch on LinkedIn" },
                "type": "text"
              }
            ]
          },
          "field": "messages"
        }
      ]
    }
  ]
}
```

**Expected response**: `200 OK` immediately (before processing begins). Processing runs in background.

**Key fields to extract**:
- `from`: sender phone number (E.164, no `+`) → look up `whatsapp_sessions.phone_number`
- `messages[0].text.body`: the user's message text
- `messages[0].type`: only process `type = "text"`; ignore others

---

## Outgoing Message (POST to Meta)

**Endpoint**: `POST https://graph.facebook.com/v21.0/{PHONE_NUMBER_ID}/messages`

**Headers**:
| Header | Value |
|--------|-------|
| `Authorization` | `Bearer {WHATSAPP_ACCESS_TOKEN}` |
| `Content-Type` | `application/json` |

**Payload** (text message to user):
```json
{
  "messaging_product": "whatsapp",
  "recipient_type": "individual",
  "to": "15559998888",
  "type": "text",
  "text": {
    "preview_url": false,
    "body": "Here's my plan:\n\n1. Draft LinkedIn post\n2. Publish post\n3. Log to sheet\n\nReply YES to approve or NO to cancel."
  }
}
```

**Message length limit**: 4096 characters. Plans exceeding this must be truncated with a note.

---

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Invalid signature | Return `403 Forbidden`, do not process |
| Non-text message type | Return `200 OK`, send WhatsApp reply: "Please send text messages only" |
| No matching session (unknown number) | Return `200 OK`, send reply: "Your number is not registered. Visit the dashboard to link your WhatsApp." |
| Meta API error on send | Log error, retry once after 5 seconds |
