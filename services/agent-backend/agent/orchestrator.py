"""Orchestrates the full agent flow: WhatsApp message → plan → approval → execute."""
import datetime
import logging
from database import get_db
from agent.planner import generate_plan
from agent.executor import execute_task
from tools.whatsapp_tool import WhatsAppTool

logger = logging.getLogger(__name__)


async def handle_whatsapp_message(from_number: str, text: str) -> None:
    """Entry point for an incoming WhatsApp message."""
    db = get_db()

    # 1. Find user by phone number
    session_result = (
        db.table("whatsapp_sessions")
        .select("*, user_id")
        .eq("phone_number", from_number)
        .single()
        .execute()
    )
    if not session_result.data:
        logger.warning("No session for phone %s — user must register first", from_number)
        wa = WhatsAppTool(user_id="", accounts={})
        await wa.send_text(
            from_number,
            "Hi! Please register your WhatsApp number in the Link-Aether dashboard first.",
        )
        return

    session = session_result.data
    user_id = session["user_id"]

    # 2. Handle "yes"/"no" approval replies
    lowered = text.strip().lower()
    if lowered in ("yes", "y", "approve", "ok", "sure"):
        await _handle_approval(session, user_id, approved=True)
        return
    if lowered in ("no", "n", "cancel", "reject", "stop"):
        await _handle_approval(session, user_id, approved=False)
        return

    # 3. New task request — create task record
    task_result = db.table("tasks").insert({
        "user_id": user_id,
        "title": text[:80],
        "original_message": text,
        "status": "planning",
        "triggered_via": "whatsapp",
    }).execute()
    task = task_result.data[0]
    task_id = task["id"]

    # Update session state
    db.table("whatsapp_sessions").update({
        "current_task_id": task_id,
        "state": "awaiting_approval",
        "updated_at": datetime.datetime.utcnow().isoformat(),
    }).eq("id", session["id"]).execute()

    wa = WhatsAppTool(user_id=user_id, accounts={})
    await wa.send_text(from_number, "Got it! Let me put together a plan... ⏳")

    try:
        # 4. Get connected platforms
        accounts_result = (
            db.table("social_accounts")
            .select("platform")
            .eq("user_id", user_id)
            .eq("status", "connected")
            .execute()
        )
        connected = [r["platform"] for r in (accounts_result.data or [])]

        # 5. Generate plan with Claude
        plan = await generate_plan(user_message=text, connected_platforms=connected)

        # 6. Store steps
        steps_to_insert = [
            {
                "task_id": task_id,
                "user_id": user_id,
                "step_number": s["step_number"],
                "description": s["description"],
                "tool_name": s["tool_name"],
                "tool_input": s.get("tool_input", {}),
                "status": "pending",
            }
            for s in plan["steps"]
        ]
        db.table("task_plan_steps").insert(steps_to_insert).execute()

        # 7. Update task: awaiting_approval
        db.table("tasks").update({
            "title": plan["title"],
            "status": "awaiting_approval",
            "total_steps": len(plan["steps"]),
            "updated_at": datetime.datetime.utcnow().isoformat(),
        }).eq("id", task_id).execute()

        # 8. Send plan summary to user
        plan_lines = [f"*{plan['title']}*\n\nHere's my plan:"]
        for s in plan["steps"]:
            plan_lines.append(f"  {s['step_number']}. {s['description']}")
        plan_lines.append("\nReply *yes* to approve or *no* to cancel.")
        await wa.send_text(from_number, "\n".join(plan_lines))

    except Exception as exc:  # noqa: BLE001
        logger.exception("Planning failed for task %s: %s", task_id, exc)
        db.table("tasks").update({
            "status": "failed",
            "summary": "Planning failed. Please try again.",
            "completed_at": datetime.datetime.utcnow().isoformat(),
        }).eq("id", task_id).execute()
        await wa.send_text(
            from_number,
            "Sorry, I ran into an error creating your plan. Please try again.",
        )


async def _handle_approval(session: dict, user_id: str, approved: bool) -> None:
    db = get_db()
    task_id = session.get("current_task_id")
    wa = WhatsAppTool(user_id=user_id, accounts={})
    from_number = session["phone_number"]

    if not task_id:
        await wa.send_text(from_number, "No active task to approve. Send me a task first!")
        return

    task_result = (
        db.table("tasks")
        .select("id, status")
        .eq("id", task_id)
        .single()
        .execute()
    )
    task = task_result.data
    if not task or task["status"] != "awaiting_approval":
        await wa.send_text(from_number, "There's no pending plan to approve right now.")
        return

    if approved:
        db.table("tasks").update({"status": "executing"}).eq("id", task_id).execute()
        db.table("whatsapp_sessions").update({
            "state": "idle",
            "updated_at": datetime.datetime.utcnow().isoformat(),
        }).eq("id", session["id"]).execute()
        await wa.send_text(from_number, "✅ Approved! I'll get started right away.")
        await execute_task(task_id=task_id, user_id=user_id)
    else:
        db.table("tasks").update({
            "status": "cancelled",
            "completed_at": datetime.datetime.utcnow().isoformat(),
        }).eq("id", task_id).execute()
        db.table("whatsapp_sessions").update({
            "current_task_id": None,
            "state": "idle",
            "updated_at": datetime.datetime.utcnow().isoformat(),
        }).eq("id", session["id"]).execute()
        await wa.send_text(from_number, "❌ Task cancelled. Send me a new task whenever you're ready.")


async def run_task_async(task_id: str, user_id: str) -> None:
    """Called when task is approved from the dashboard."""
    await execute_task(task_id=task_id, user_id=user_id)
