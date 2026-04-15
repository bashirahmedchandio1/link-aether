"""Task management endpoints: list, detail, approve, reject, logs."""
import asyncio
from fastapi import APIRouter, Depends, HTTPException, Query
from database import get_db
from auth import get_current_user
from agent.orchestrator import run_task_async

router = APIRouter()


@router.get("")
async def list_tasks(
    status: str | None = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user: dict = Depends(get_current_user),
):
    db = get_db()
    query = (
        db.table("tasks")
        .select("*, task_plan_steps(*)")
        .eq("user_id", user["id"])
        .order("created_at", desc=True)
        .range(offset, offset + limit - 1)
    )
    if status:
        query = query.eq("status", status)

    result = query.execute()
    count_result = (
        db.table("tasks")
        .select("id", count="exact")
        .eq("user_id", user["id"])
        .execute()
    )
    tasks_data = result.data or []
    # Reshape: pull steps out
    for task in tasks_data:
        task["steps"] = task.pop("task_plan_steps", [])

    return {
        "tasks": tasks_data,
        "total": count_result.count or 0,
        "limit": limit,
        "offset": offset,
    }


@router.get("/{task_id}")
async def get_task(task_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    result = (
        db.table("tasks")
        .select("*, task_plan_steps(*), task_logs(*)")
        .eq("id", task_id)
        .eq("user_id", user["id"])
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Task not found")

    task = result.data
    task["steps"] = task.pop("task_plan_steps", [])
    task["logs"] = task.pop("task_logs", [])
    return task


@router.post("/{task_id}/approve")
async def approve_task(task_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    result = (
        db.table("tasks")
        .select("id, status")
        .eq("id", task_id)
        .eq("user_id", user["id"])
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Task not found")

    task = result.data
    if task["status"] != "awaiting_approval":
        raise HTTPException(
            status_code=409,
            detail=f"Task is in state '{task['status']}', expected 'awaiting_approval'",
        )

    db.table("tasks").update({"status": "executing"}).eq("id", task_id).execute()

    # Fire-and-forget execution in background
    asyncio.create_task(run_task_async(task_id, user["id"]))

    return {"status": "executing", "message": "Task approved. Execution started."}


@router.post("/{task_id}/reject")
async def reject_task(task_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    result = (
        db.table("tasks")
        .select("id, status")
        .eq("id", task_id)
        .eq("user_id", user["id"])
        .single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Task not found")

    task = result.data
    if task["status"] != "awaiting_approval":
        raise HTTPException(
            status_code=409,
            detail=f"Task is in state '{task['status']}', expected 'awaiting_approval'",
        )

    import datetime
    db.table("tasks").update(
        {"status": "cancelled", "completed_at": datetime.datetime.utcnow().isoformat()}
    ).eq("id", task_id).execute()

    return {"status": "cancelled", "message": "Task cancelled."}


@router.get("/{task_id}/logs")
async def get_task_logs(task_id: str, user: dict = Depends(get_current_user)):
    db = get_db()
    # Verify task ownership
    task_result = (
        db.table("tasks")
        .select("id")
        .eq("id", task_id)
        .eq("user_id", user["id"])
        .single()
        .execute()
    )
    if not task_result.data:
        raise HTTPException(status_code=404, detail="Task not found")

    logs_result = (
        db.table("task_logs")
        .select("*")
        .eq("task_id", task_id)
        .order("created_at", desc=False)
        .execute()
    )
    return {"logs": logs_result.data or []}
