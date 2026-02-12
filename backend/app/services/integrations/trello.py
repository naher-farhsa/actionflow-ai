import os
import logging
import httpx
from app.models import Task

logger = logging.getLogger(__name__)


async def push_to_trello(tasks: list[Task], config: dict) -> dict:
    """Push tasks to a Trello board as cards."""
    api_key = os.getenv("TRELLO_API_KEY")
    token = os.getenv("TRELLO_TOKEN")
    list_id = config.get("list_id", os.getenv("TRELLO_LIST_ID"))

    if not all([api_key, token, list_id]):
        return {
            "provider": "trello",
            "pushed": 0,
            "message": "Trello not configured. Set TRELLO_API_KEY, TRELLO_TOKEN, and TRELLO_LIST_ID env vars.",
        }

    pushed = 0
    async with httpx.AsyncClient(timeout=30.0) as client:
        for task in tasks:
            try:
                resp = await client.post(
                    "https://api.trello.com/1/cards",
                    params={"key": api_key, "token": token},
                    json={
                        "idList": list_id,
                        "name": task.title,
                        "desc": task.description or "",
                        "due": task.deadline,
                    },
                )
                resp.raise_for_status()
                pushed += 1
            except Exception as e:
                logger.error(f"Trello push failed for task '{task.title}': {e}")

    return {
        "provider": "trello",
        "pushed": pushed,
        "message": f"Successfully pushed {pushed}/{len(tasks)} tasks to Trello.",
    }
