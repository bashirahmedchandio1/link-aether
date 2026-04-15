"""Post publishing endpoint."""
import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from database import get_db
from auth import get_current_user

router = APIRouter()

VALID_PLATFORMS = {"linkedin", "instagram", "facebook"}


class CreatePostRequest(BaseModel):
    content: str
    platforms: list[str]
    media_urls: list[str] = []
    scheduled_at: str | None = None
    campaign_id: str | None = None


@router.post("", status_code=201)
async def create_post(body: CreatePostRequest, user: dict = Depends(get_current_user)):
    invalid = [p for p in body.platforms if p not in VALID_PLATFORMS]
    if invalid:
        raise HTTPException(status_code=422, detail=f"Invalid platforms: {invalid}")
    if not body.content.strip():
        raise HTTPException(status_code=422, detail="content is required")

    db = get_db()
    now = datetime.datetime.utcnow().isoformat()
    status = "scheduled" if body.scheduled_at else "publishing"

    result = db.table("posts").insert({
        "user_id": user["id"],
        "content": body.content,
        "platforms": body.platforms,
        "media_urls": body.media_urls,
        "scheduled_at": body.scheduled_at,
        "campaign_id": body.campaign_id,
        "status": status,
        "created_at": now,
        "updated_at": now,
    }).execute()

    post = result.data[0]

    if status == "publishing":
        # Fire-and-forget
        import asyncio
        from agent.post_publisher import publish_post
        asyncio.create_task(publish_post(post["id"], user["id"], body.platforms))

    return {
        "id": post["id"],
        "status": post["status"],
        "platforms": body.platforms,
        "scheduled_at": body.scheduled_at,
    }
