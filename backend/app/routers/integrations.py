from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Task
from app.schemas import IntegrationPush, IntegrationResult
from app.services.integrations.jira import push_to_jira
from app.services.integrations.trello import push_to_trello
from app.services.integrations.notion import push_to_notion

router = APIRouter(prefix="/api/integrations", tags=["integrations"])

PROVIDERS = {
    "jira": push_to_jira,
    "trello": push_to_trello,
    "notion": push_to_notion,
}


@router.post("/{provider}", response_model=IntegrationResult)
async def push_tasks(
    provider: str,
    payload: IntegrationPush,
    db: Session = Depends(get_db),
):
    """Push selected tasks to an external tool (Jira, Trello, or Notion)."""
    if provider not in PROVIDERS:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown provider '{provider}'. Supported: {list(PROVIDERS.keys())}",
        )

    tasks = db.query(Task).filter(Task.id.in_(payload.task_ids)).all()
    if not tasks:
        raise HTTPException(status_code=404, detail="No matching tasks found")

    result = await PROVIDERS[provider](tasks, payload.config)
    return IntegrationResult(**result)
