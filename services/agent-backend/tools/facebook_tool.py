"""Facebook tool — publish posts to a Facebook Page via Meta Graph API."""
import logging
import httpx
from tools.base import BaseTool

logger = logging.getLogger(__name__)
GRAPH_API = "https://graph.facebook.com/v21.0"


class FacebookTool(BaseTool):
    async def run(self, tool_input: dict) -> dict:
        account = self.get_account("facebook")
        access_token = account["access_token"]
        metadata = account.get("platform_metadata", {})
        page_id = metadata.get("page_id") or account.get("account_identifier")

        if not page_id:
            raise ValueError("Facebook account is missing page_id in platform_metadata")

        action = tool_input.get("action", "post")
        if action == "post":
            return await self._create_post(access_token, page_id, tool_input)
        raise ValueError(f"Unknown facebook action: {action}")

    async def _create_post(self, token: str, page_id: str, tool_input: dict) -> dict:
        message = tool_input.get("content", "")
        link = tool_input.get("link")

        payload: dict = {
            "message": message,
            "access_token": token,
        }
        if link:
            payload["link"] = link

        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(f"{GRAPH_API}/{page_id}/feed", data=payload)
            if resp.status_code >= 400:
                logger.error("Facebook API error %s: %s", resp.status_code, resp.text)
                resp.raise_for_status()
            post_id = resp.json().get("id")
            return {"post_id": post_id, "published": True}
