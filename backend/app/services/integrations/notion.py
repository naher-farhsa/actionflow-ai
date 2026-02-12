import os
import logging
import httpx
from app.models import Task

logger = logging.getLogger(__name__)


async def push_to_notion(tasks: list[Task], config: dict) -> dict:
    """Push tasks to a Notion database as pages."""
    token = os.getenv("NOTION_API_KEY")
    database_id = config.get("database_id", os.getenv("NOTION_DATABASE_ID"))

    if not all([token, database_id]):
        return {
            "provider": "notion",
            "pushed": 0,
            "message": "Notion not configured. Set NOTION_API_KEY and NOTION_DATABASE_ID env vars.",
        }

    pushed = 0
    async with httpx.AsyncClient(timeout=30.0) as client:
        for task in tasks:
            try:
                resp = await client.post(
                    "https://api.notion.com/v1/pages",
                    headers={
                        "Authorization": f"Bearer {token}",
                        "Notion-Version": "2022-06-28",
                        "Content-Type": "application/json",
                    },
                    json={
                        "parent": {"database_id": database_id},
                        "properties": {
                            "Name": {
                                "title": [{"text": {"content": task.title}}]
                            },
                            "Owner": {
                                "rich_text": [
                                    {"text": {"content": task.owner or "Unassigned"}}
                                ]
                            },
                            "Priority": {
                                "select": {"name": task.priority.value.capitalize()}
                            },
                            "Status": {
                                "select": {"name": task.status.value.replace("_", " ").title()}
                            },
                        },
                    },
                )
                resp.raise_for_status()
                pushed += 1
            except Exception as e:
                logger.error(f"Notion push failed for task '{task.title}': {e}")

    return {
        "provider": "notion",
        "pushed": pushed,
        "message": f"Successfully pushed {pushed}/{len(tasks)} tasks to Notion.",
    }
