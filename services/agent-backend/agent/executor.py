"""Executes task steps one by one, updating Supabase as it goes."""
import datetime
import logging
from database import get_db
from tools.gmail_tool import GmailTool
from tools.sheets_tool import SheetsTool
from tools.calendar_tool import CalendarTool
from tools.linkedin_tool import LinkedInTool
from tools.instagram_tool import InstagramTool
from tools.facebook_tool import FacebookTool
from tools.whatsapp_tool import WhatsAppTool

logger = logging.getLogger(__name__)

TOOL_MAP = {
    "gmail_tool": GmailTool,
    "sheets_tool": SheetsTool,
    "calendar_tool": CalendarTool,
    "linkedin_tool": LinkedInTool,
    "instagram_tool": InstagramTool,
    "facebook_tool": FacebookTool,
    "whatsapp_tool": WhatsAppTool,
}


def _log(task_id: str, user_id: str, event: str, message: str, level: str = "info", step_id: str | None = None):
    db = get_db()
    db.table("task_logs").insert({
        "task_id": task_id,
        "user_id": user_id,
        "step_id": step_id,
        "level": level,
        "event": event,
        "message": message,
    }).execute()


async def execute_task(task_id: str, user_id: str) -> None:
    """Run all pending steps for a task in order."""
    db = get_db()

    steps_result = (
        db.table("task_plan_steps")
        .select("*")
        .eq("task_id", task_id)
        .order("step_number")
        .execute()
    )
    steps = steps_result.data or []

    # Load user's social accounts for tool auth
    accounts_result = (
        db.table("social_accounts")
        .select("*")
        .eq("user_id", user_id)
        .eq("status", "connected")
        .execute()
    )
    accounts = {row["platform"]: row for row in (accounts_result.data or [])}

    _log(task_id, user_id, "execution_started", f"Starting execution of {len(steps)} steps")

    for step in steps:
        if step["status"] in ("completed", "skipped"):
            continue

        step_id = step["id"]
        tool_name = step["tool_name"]
        tool_input = step["tool_input"] or {}

        # Mark running
        db.table("task_plan_steps").update({
            "status": "running",
            "started_at": datetime.datetime.utcnow().isoformat(),
        }).eq("id", step_id).execute()
        _log(task_id, user_id, "step_started", f"Step {step['step_number']}: {step['description']}", step_id=step_id)

        tool_cls = TOOL_MAP.get(tool_name)
        if not tool_cls:
            error = f"Unknown tool: {tool_name}"
            _log(task_id, user_id, "tool_error", error, level="error", step_id=step_id)
            db.table("task_plan_steps").update({
                "status": "failed",
                "error_message": error,
                "completed_at": datetime.datetime.utcnow().isoformat(),
            }).eq("id", step_id).execute()
            await _mark_task_failed(task_id, user_id, step_id)
            return

        try:
            tool = tool_cls(user_id=user_id, accounts=accounts)
            result = await tool.run(tool_input)
            db.table("task_plan_steps").update({
                "status": "completed",
                "result": result,
                "completed_at": datetime.datetime.utcnow().isoformat(),
            }).eq("id", step_id).execute()
            db.table("tasks").update({
                "completed_steps": step["step_number"],
                "updated_at": datetime.datetime.utcnow().isoformat(),
            }).eq("id", task_id).execute()
            _log(task_id, user_id, "step_completed", f"Step {step['step_number']} done", step_id=step_id)
        except Exception as exc:  # noqa: BLE001
            error = str(exc)
            logger.exception("Step %s failed: %s", step_id, error)
            _log(task_id, user_id, "step_failed", f"Step {step['step_number']} failed: {error}", level="error", step_id=step_id)
            db.table("task_plan_steps").update({
                "status": "failed",
                "error_message": error,
                "completed_at": datetime.datetime.utcnow().isoformat(),
            }).eq("id", step_id).execute()
            await _mark_task_failed(task_id, user_id, step_id)
            return

    # All steps done
    db.table("tasks").update({
        "status": "completed",
        "completed_at": datetime.datetime.utcnow().isoformat(),
        "summary": "All steps completed successfully.",
    }).eq("id", task_id).execute()
    _log(task_id, user_id, "task_completed", "Task completed successfully")


async def _mark_task_failed(task_id: str, user_id: str, failed_step_id: str) -> None:
    db = get_db()
    db.table("tasks").update({
        "status": "failed",
        "failed_step_id": failed_step_id,
        "completed_at": datetime.datetime.utcnow().isoformat(),
        "summary": "Task failed. Check logs for details.",
    }).eq("id", task_id).execute()
    _log(task_id, user_id, "task_failed", "Task execution failed", level="error")
