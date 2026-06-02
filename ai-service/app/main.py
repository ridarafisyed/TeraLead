from __future__ import annotations

from contextlib import asynccontextmanager
import logging

import httpx
from fastapi import FastAPI

from app.api.routes import router
from app.core.config import get_settings
from app.providers.factory import build_generation_providers
from app.services.reply_generation import ReplyGenerationService

logger = logging.getLogger("uvicorn.error")


def _configured_model_name(settings) -> str:
    if settings.ai_provider == "gemini":
        return settings.gemini_model
    if settings.ai_provider == "openai":
        return settings.openai_model
    if settings.ai_provider == "huggingface":
        return settings.huggingface_model
    return "mock"


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    http_client = httpx.AsyncClient(timeout=settings.request_timeout)

    app.state.settings = settings
    app.state.reply_generation_service = ReplyGenerationService(
        build_generation_providers(settings=settings, http_client=http_client)
    )

    logger.info(
        "AI service configured provider=%s model=%s timeout_seconds=%.1f",
        settings.ai_provider,
        _configured_model_name(settings),
        settings.request_timeout,
    )

    try:
        yield
    finally:
        await http_client.aclose()


def create_app() -> FastAPI:
    app = FastAPI(title="ai-service", lifespan=lifespan)
    app.include_router(router)
    return app


app = create_app()
