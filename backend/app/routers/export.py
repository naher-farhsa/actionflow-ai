import csv
import io
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse, JSONResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Task

router = APIRouter(prefix="/api/export", tags=["export"])


@router.get("/{meeting_id}")
def export_tasks(
    meeting_id: int,
    format: str = Query("json", regex="^(json|csv)$"),
    db: Session = Depends(get_db),
):
    """Export tasks for a meeting as JSON or CSV."""
    tasks = (
        db.query(Task)
        .filter(Task.meeting_id == meeting_id)
        .order_by(Task.created_at)
        .all()
    )

    if not tasks:
        raise HTTPException(status_code=404, detail="No tasks found for this meeting")

    task_dicts = [
        {
            "id": t.id,
            "title": t.title,
            "description": t.description or "",
            "owner": t.owner or "Unassigned",
            "deadline": t.deadline or "None",
            "priority": t.priority.value if hasattr(t.priority, 'value') else t.priority,
            "status": t.status.value if hasattr(t.status, 'value') else t.status,
        }
        for t in tasks
    ]

    if format == "csv":
        output = io.StringIO()
        writer = csv.DictWriter(output, fieldnames=task_dicts[0].keys())
        writer.writeheader()
        writer.writerows(task_dicts)
        output.seek(0)
        return StreamingResponse(
            iter([output.getvalue()]),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename=meeting_{meeting_id}_tasks.csv"
            },
        )

    return JSONResponse(
        content={"meeting_id": meeting_id, "tasks": task_dicts},
        headers={
            "Content-Disposition": f"attachment; filename=meeting_{meeting_id}_tasks.json"
        },
    )
