from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Meeting, Task, MeetingSource
from app.schemas import (
    MeetingCreate,
    MeetingResponse,
    MeetingListItem,
)
from app.services.extractor import extract_tasks

router = APIRouter(prefix="/api/meetings", tags=["meetings"])


@router.post("", response_model=MeetingResponse)
async def create_meeting(payload: MeetingCreate, db: Session = Depends(get_db)):
    """Create a meeting, then run AI task extraction on the transcript."""
    meeting = Meeting(
        title=payload.title or "Untitled Meeting",
        transcript=payload.transcript,
        source=MeetingSource(payload.source),
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    # Run AI extraction
    try:
        result = await extract_tasks(payload.transcript)
        for t in result.tasks:
            task = Task(
                title=t.title,
                description=t.description,
                owner=t.owner,
                deadline=t.deadline,
                priority=t.priority,
                meeting_id=meeting.id,
            )
            db.add(task)
        db.commit()
        db.refresh(meeting)
    except Exception as e:
        # Meeting is saved even if extraction fails
        pass

    return meeting


@router.get("", response_model=list[MeetingListItem])
def list_meetings(db: Session = Depends(get_db)):
    """List all meetings with task count."""
    meetings = db.query(Meeting).order_by(Meeting.created_at.desc()).all()
    result = []
    for m in meetings:
        result.append(
            MeetingListItem(
                id=m.id,
                title=m.title,
                source=m.source.value,
                created_at=m.created_at,
                task_count=len(m.tasks),
            )
        )
    return result


@router.get("/{meeting_id}", response_model=MeetingResponse)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Get a single meeting with its tasks."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    return meeting


@router.delete("/{meeting_id}")
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Delete a meeting and all its tasks."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    db.delete(meeting)
    db.commit()
    return {"detail": "Meeting deleted"}


@router.post("/{meeting_id}/extract", response_model=MeetingResponse)
async def re_extract_tasks(meeting_id: int, db: Session = Depends(get_db)):
    """Re-run AI extraction on an existing meeting (replaces old tasks)."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    # Delete existing tasks
    db.query(Task).filter(Task.meeting_id == meeting_id).delete()
    db.commit()

    result = await extract_tasks(meeting.transcript)
    for t in result.tasks:
        task = Task(
            title=t.title,
            description=t.description,
            owner=t.owner,
            deadline=t.deadline,
            priority=t.priority,
            meeting_id=meeting.id,
        )
        db.add(task)
    db.commit()
    db.refresh(meeting)
    return meeting
