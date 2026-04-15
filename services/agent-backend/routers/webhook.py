"""WhatsApp webhook: verification + incoming message handler."""
import hashlib
import hmac
import asyncio
import logging
from fastapi import APIRouter, Request, HTTPException, Query
from config import settings
from database import get_db
from agent.orchestrator import handle_whatsapp_message

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/whatsapp")
async def verify_webhook(
    hub_mode: str = Query(alias="hub.mode", default=""),
    hub_verify_token: str = Query(alias="hub.verify_token", default=""),
    hub_challenge: str = Query(alias="hub.challenge", default=""),
):
    if hub_mode == "subscribe" and hub_verify_token == settings.whatsapp_verify_token:
        return int(hub_challenge)
    raise HTTPException(status_code=403, detail="Verification failed")


@router.post("/whatsapp")
async def receive_message(request: Request):
    # Validate HMAC signature
    body_bytes = await request.body()
    signature = request.headers.get("X-Hub-Signature-256", "")
    if settings.whatsapp_app_secret:
        expected = "sha256=" + hmac.new(
            settings.whatsapp_app_secret.encode(),
            body_bytes,
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(signature, expected):
            raise HTTPException(status_code=403, detail="Invalid signature")

    payload = await request.json()
    try:
        entry = payload["entry"][0]
        changes = entry["changes"][0]
        value = changes["value"]
        messages = value.get("messages", [])
        if not messages:
            return {"status": "no_messages"}

        msg = messages[0]
        if msg.get("type") != "text":
            return {"status": "non_text_ignored"}

        from_number = msg["from"]
        text_body = msg["text"]["body"]

        # Fire-and-forget: look up user and create task
        asyncio.create_task(
            handle_whatsapp_message(from_number=from_number, text=text_body)
        )
        return {"status": "accepted"}
    except (KeyError, IndexError) as exc:
        logger.warning("Malformed webhook payload: %s", exc)
        return {"status": "ignored"}
