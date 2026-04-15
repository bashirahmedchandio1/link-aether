"""Instagram tool — publish to Business/Creator accounts via Meta Graph API."""
import logging
import httpx
from tools.base import BaseTool

logger = logging.getLogger(__name__)
GRAPH_API = "https://graph.facebook.com/v21.0"


class InstagramTool(BaseTool):
    async def run(self, tool_input: dict) -> dict:
        account = self.get_account("instagram")
        access_token = account["access_token"]
        metadata = account.get("platform_metadata", {})
        ig_user_id = metadata.get("ig_user_id") or account.get("account_identifier")

        if not ig_user_id:
            raise ValueError("Instagram account is missing ig_user_id in platform_metadata")

        action = tool_input.get("action", "post")
        if action == "post":
            return await self._publish_post(access_token, ig_user_id, tool_input)
        raise ValueError(f"Unknown instagram action: {action}")

    async def _publish_post(self, token: str, ig_user_id: str, tool_input: dict) -> dict:
        caption = tool_input.get("content", "")
        image_url = tool_input.get("image_url")

        params = {"access_token": token}

        async with httpx.AsyncClient(timeout=30) as client:
            # Step 1: Create media container
            container_data: dict = {"caption": caption, **params}
            if image_url:
                container_data["image_url"] = image_url
            else:
                # Reels or carousel require media_type — default to IMAGE
                container_data["media_type"] = "IMAGE"

            cont_resp = await client.post(
                f"{GRAPH_API}/{ig_user_id}/media", params=container_data
            )
            cont_resp.raise_for_status()
            container_id = cont_resp.json().get("id")

            # Step 2: Publish
            pub_resp = await client.post(
                f"{GRAPH_API}/{ig_user_id}/media_publish",
                params={"creation_id": container_id, **params},
            )
            pub_resp.raise_for_status()
            media_id = pub_resp.json().get("id")
            return {"media_id": media_id, "published": True}
