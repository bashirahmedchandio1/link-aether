"""WhatsApp tool — send messages back to the user via Meta Cloud API."""
import logging
import httpx
from config import settings
from tools.base import BaseTool

logger = logging.getLogger(__name__)
WA_API_URL = "https://graph.facebook.com/v21.0"


class WhatsAppTool(BaseTool):
    async def run(self, tool_input: dict) -> dict:
        to = tool_input.get("to") or tool_input.get("phone_number")
        message = tool_input.get("message") or tool_input.get("text", "")
        if not to or not message:
            raise ValueError("WhatsApp tool requires 'to' and 'message'")
        await self.send_text(to, message)
        return {"sent": True, "to": to}

    async def send_text(self, to: str, message: str) -> None:
        if not settings.whatsapp_phone_number_id or not settings.whatsapp_access_token:
            logger.warning("WhatsApp not configured — skipping send to %s", to)
            return

        url = f"{WA_API_URL}/{settings.whatsapp_phone_number_id}/messages"
        payload = {
            "messaging_product": "whatsapp",
            "to": to,
            "type": "text",
            "text": {"body": message[:4096]},
        }
        headers = {
            "Authorization": f"Bearer {settings.whatsapp_access_token}",
            "Content-Type": "application/json",
        }
        async with httpx.AsyncClient(timeout=15) as client:
            resp = await client.post(url, json=payload, headers=headers)
            if resp.status_code >= 400:
                logger.error("WhatsApp API error %s: %s", resp.status_code, resp.text)
                resp.raise_for_status()
