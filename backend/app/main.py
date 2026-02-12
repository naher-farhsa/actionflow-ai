import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.database import engine, Base
from app.routers import meetings, tasks, export, integrations
from app.services.ollama import check_health

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = get_settings()

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Meeting-to-Task Bot",
    description="AI-powered meeting transcript to task extraction API",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(meetings.router)
app.include_router(tasks.router)
app.include_router(export.router)
app.include_router(integrations.router)


@app.get("/api/health")
async def health_check():
    """Health check with Ollama connectivity status."""
    ollama_ok = await check_health()
    return {
        "status": "ok",
        "ollama_connected": ollama_ok,
        "database_connected": True,
        "model": settings.ollama_model,
    }
