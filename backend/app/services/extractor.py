import json
import logging
from app.services.ollama import chat_completion
from app.schemas import ExtractedTask, ExtractionResult
from app.config import get_settings

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a meeting analysis AI. Your job is to extract actionable tasks from meeting transcripts.

Analyze the transcript and return a JSON object with a single key "tasks" containing an array of task objects.

Each task object MUST have these fields:
- "title": string — clear, concise action item (imperative verb form)
- "description": string or null — additional context from the meeting
- "owner": string or null — the person responsible (extract names mentioned)
- "deadline": string or null — any mentioned deadline or timeframe (e.g. "by Friday", "next week", "March 15")
- "priority": string — one of "low", "medium", "high", "critical" (infer from urgency words like ASAP, urgent, critical, important)

Rules:
1. Extract ONLY actionable tasks, not general discussions or opinions
2. Each task should be a single, clear action item
3. If no owner is mentioned, set owner to null
4. If no deadline is mentioned, set deadline to null
5. Default priority to "medium" unless urgency is indicated
6. Combine related sub-actions into one task where logical
7. Use imperative verbs: "Update...", "Create...", "Review...", "Send..."

Return ONLY the JSON object. No additional text or explanation.

Example output:
{"tasks": [{"title": "Update the API documentation", "description": "Include the new authentication endpoints", "owner": "Sarah", "deadline": "by Friday", "priority": "high"}, {"title": "Set up CI/CD pipeline", "description": null, "owner": "Mike", "deadline": "next week", "priority": "medium"}]}
"""

MAX_RETRIES = 2


async def extract_tasks(transcript: str) -> ExtractionResult:
    """Extract structured tasks from a meeting transcript using Ollama."""
    settings = get_settings()

    for attempt in range(MAX_RETRIES + 1):
        try:
            raw_response = await chat_completion(
                system_prompt=SYSTEM_PROMPT,
                user_message=f"Extract tasks from this meeting transcript:\n\n{transcript}",
            )

            parsed = json.loads(raw_response)

            # Handle both {"tasks": [...]} and direct [...]
            if isinstance(parsed, list):
                task_list = parsed
            elif isinstance(parsed, dict) and "tasks" in parsed:
                task_list = parsed["tasks"]
            else:
                raise ValueError(f"Unexpected JSON structure: {type(parsed)}")

            tasks = [ExtractedTask(**t) for t in task_list]

            return ExtractionResult(
                tasks=tasks,
                model_used=settings.ollama_model,
            )

        except (json.JSONDecodeError, ValueError, KeyError) as e:
            logger.warning(
                f"Task extraction attempt {attempt + 1} failed: {e}"
            )
            if attempt == MAX_RETRIES:
                logger.error("All extraction attempts failed, returning empty list")
                return ExtractionResult(
                    tasks=[],
                    model_used=settings.ollama_model,
                )

    # Should not reach here, but just in case
    return ExtractionResult(tasks=[], model_used=settings.ollama_model)
