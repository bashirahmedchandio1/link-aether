"""Publishes a post to one or more social platforms."""
import datetime
import logging
from database import get_db
from tools.linkedin_tool import LinkedInTool
from tools.instagram_tool import InstagramTool
from tools.facebook_tool import FacebookTool

logger = logging.getLogger(__name__)

PLATFORM_TOOLS = {
    "linkedin": LinkedInTool,
    "instagram": InstagramTool,
    "facebook": FacebookTool,
}


async def publish_post(post_id: str, user_id: str, platforms: list[str]) -> None:
    db = get_db()

    post_result = db.table("posts").select("*").eq("id", post_id).single().execute()
    post = post_result.data
    if not post:
        logger.error("Post %s not found", post_id)
        return

    accounts_result = (
        db.table("social_accounts")
        .select("*")
        .eq("user_id", user_id)
        .eq("status", "connected")
        .execute()
    )
    accounts = {row["platform"]: row for row in (accounts_result.data or [])}

    platform_results: dict = {}
    all_ok = True

    for platform in platforms:
        tool_cls = PLATFORM_TOOLS.get(platform)
        if not tool_cls:
            logger.warning("No tool for platform %s", platform)
            continue
        try:
            tool = tool_cls(user_id=user_id, accounts=accounts)
            result = await tool.run({"action": "post", "content": post["content"]})
            platform_results[platform] = result
        except Exception as exc:  # noqa: BLE001
            logger.exception("Failed to publish to %s: %s", platform, exc)
            platform_results[platform] = {"error": str(exc)}
            all_ok = False

    db.table("posts").update({
        "status": "published" if all_ok else "failed",
        "published_at": datetime.datetime.utcnow().isoformat() if all_ok else None,
        "platform_results": platform_results,
        "updated_at": datetime.datetime.utcnow().isoformat(),
    }).eq("id", post_id).execute()
