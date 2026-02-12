import os
import logging
import httpx
from app.models import Task

logger = logging.getLogger(__name__)


async def push_to_jira(tasks: list[Task], config: dict) -> dict:
    """Push tasks to Jira via REST API v3."""
    token = os.getenv("JIRA_API_TOKEN")
    email = os.getenv("JIRA_EMAIL")
    domain = os.getenv("JIRA_DOMAIN")  # e.g. yourteam.atlassian.net
    project_key = config.get("project_key", os.getenv("JIRA_PROJECT_KEY", "MEET"))

    if not all([token, email, domain]):
        return {
            "provider": "jira",
            "pushed": 0,
            "message": "Jira not configured. Set JIRA_API_TOKEN, JIRA_EMAIL, and JIRA_DOMAIN env vars.",
        }

    pushed = 0
    async with httpx.AsyncClient(timeout=30.0) as client:
        for task in tasks:
            try:
                resp = await client.post(
                    f"https://{domain}/rest/api/3/issue",
                    auth=(email, token),
                    json={
                        "fields": {
                            "project": {"key": project_key},
                            "summary": task.title,
                            "description": {
                                "type": "doc",
                                "version": 1,
                                "content": [
                                    {
                                        "type": "paragraph",
                                        "content": [
                                            {
                                                "text": task.description or task.title,
                                                "type": "text",
                                            }
                                        ],
                                    }
                                ],
                            },
                            "issuetype": {"name": "Task"},
                        }
                    },
                )
                resp.raise_for_status()
                pushed += 1
            except Exception as e:
                logger.error(f"Jira push failed for task '{task.title}': {e}")

    return {
        "provider": "jira",
        "pushed": pushed,
        "message": f"Successfully pushed {pushed}/{len(tasks)} tasks to Jira project {project_key}.",
    }
