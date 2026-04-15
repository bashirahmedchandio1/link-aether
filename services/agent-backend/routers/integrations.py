"""Platform integration status endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from database import get_db
from auth import get_current_user
import datetime

router = APIRouter()

ALL_PLATFORMS = [
    "gmail",
    "google_sheets",
    "google_calendar",
    "linkedin",
    "instagram",
    "facebook",
]


@router.get("")
async def list_integrations(user: dict = Depends(get_current_user)):
    db = get_db()
    result = (
        db.table("social_accounts")
        .select("platform, status, account_identifier, token_expires_at")
        .eq("user_id", user["id"])
        .neq("status", "disconnected")
        .execute()
    )
    connected = {row["platform"]: row for row in (result.data or [])}

    integrations = []
    for platform in ALL_PLATFORMS:
        if platform in connected:
            row = connected[platform]
            integrations.append(
                {
                    "platform": platform,
                    "status": row["status"],
                    "account_identifier": row["account_identifier"],
                    "token_expires_at": row["token_expires_at"],
                }
            )
        else:
            integrations.append(
                {
                    "platform": platform,
                    "status": "disconnected",
                    "account_identifier": None,
                    "token_expires_at": None,
                }
            )

    return {"integrations": integrations}


@router.delete("/{platform}")
async def disconnect_integration(
    platform: str, user: dict = Depends(get_current_user)
):
    if platform not in ALL_PLATFORMS:
        raise HTTPException(status_code=404, detail=f"Unknown platform: {platform}")

    db = get_db()
    db.table("social_accounts").update(
        {"status": "disconnected", "updated_at": datetime.datetime.utcnow().isoformat()}
    ).eq("user_id", user["id"]).eq("platform", platform).execute()

    return {"platform": platform, "status": "disconnected"}
