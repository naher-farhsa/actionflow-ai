import httpx
from app.config import get_settings

settings = get_settings()


async def chat_completion(system_prompt: str, user_message: str) -> str:
    """Send a chat completion request to Ollama and return the response text."""
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{settings.ollama_base_url}/api/chat",
            json={
                "model": settings.ollama_model,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message},
                ],
                "stream": False,
                "format": "json",
                "options": {
                    "temperature": 0.1,
                },
            },
        )
        response.raise_for_status()
        data = response.json()
        return data["message"]["content"]


async def check_health() -> bool:
    """Check if Ollama is reachable and the configured model is available."""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{settings.ollama_base_url}/api/tags")
            resp.raise_for_status()
            models = [m["name"] for m in resp.json().get("models", [])]
            # Check if model name matches (with or without :latest tag)
            return any(
                settings.ollama_model in name for name in models
            )
    except Exception:
        return False
