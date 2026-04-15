"""LinkedIn tool — publish posts via LinkedIn API v2."""
import logging
import httpx
from tools.base import BaseTool

logger = logging.getLogger(__name__)
LI_API = "https://api.linkedin.com/v2"


class LinkedInTool(BaseTool):
    async def run(self, tool_input: dict) -> dict:
        account = self.get_account("linkedin")
        access_token = account["access_token"]
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json",
            "X-Restli-Protocol-Version": "2.0.0",
        }

        action = tool_input.get("action", "post")
        if action == "post":
            return await self._create_post(headers, account, tool_input)
        raise ValueError(f"Unknown linkedin action: {action}")

    async def _create_post(self, headers: dict, account: dict, tool_input: dict) -> dict:
        metadata = account.get("platform_metadata", {})
        author_urn = metadata.get("person_urn") or f"urn:li:person:{account['account_identifier']}"

        body = {
            "author": author_urn,
            "lifecycleState": "PUBLISHED",
            "specificContent": {
                "com.linkedin.ugc.ShareContent": {
                    "shareCommentary": {"text": tool_input.get("content", "")},
                    "shareMediaCategory": "NONE",
                }
            },
            "visibility": {
                "com.linkedin.ugc.MemberNetworkVisibility": tool_input.get(
                    "visibility", "PUBLIC"
                )
            },
        }

        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(f"{LI_API}/ugcPosts", json=body, headers=headers)
            if resp.status_code >= 400:
                logger.error("LinkedIn API error %s: %s", resp.status_code, resp.text)
                resp.raise_for_status()
            post_id = resp.headers.get("x-restli-id", "")
            return {"post_id": post_id, "published": True}
