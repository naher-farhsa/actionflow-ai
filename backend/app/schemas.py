from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ---------- Task ----------
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    owner: Optional[str] = None
    deadline: Optional[str] = None
    priority: str = "medium"
    status: str = "todo"


class TaskCreate(TaskBase):
    meeting_id: int


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    owner: Optional[str] = None
    deadline: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None


class TaskResponse(TaskBase):
    id: int
    meeting_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ---------- Meeting ----------
class MeetingCreate(BaseModel):
    title: Optional[str] = Field(default="Untitled Meeting", max_length=255)
    transcript: str = Field(..., min_length=10)
    source: str = "text"


class MeetingResponse(BaseModel):
    id: int
    title: str
    transcript: str
    source: str
    created_at: datetime
    tasks: list[TaskResponse] = []

    class Config:
        from_attributes = True


class MeetingListItem(BaseModel):
    id: int
    title: str
    source: str
    created_at: datetime
    task_count: int = 0

    class Config:
        from_attributes = True


# ---------- Extraction ----------
class ExtractedTask(BaseModel):
    title: str
    description: Optional[str] = None
    owner: Optional[str] = None
    deadline: Optional[str] = None
    priority: str = "medium"


class ExtractionResult(BaseModel):
    tasks: list[ExtractedTask]
    model_used: str


# ---------- Integration ----------
class IntegrationPush(BaseModel):
    task_ids: list[int]
    config: dict = {}


class IntegrationResult(BaseModel):
    provider: str
    pushed: int
    message: str


# ---------- Health ----------
class HealthResponse(BaseModel):
    status: str
    ollama_connected: bool
    database_connected: bool
    model: str
