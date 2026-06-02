from __future__ import annotations

import httpx

from app.core.config import Settings
from app.providers.base import GenerationProvider
from app.providers.gemini import GeminiProvider
from app.providers.huggingface import HuggingFaceProvider
from app.providers.mock import MockProvider
from app.providers.openai import OpenAIProvider


def build_generation_providers(
    settings: Settings,
    http_client: httpx.AsyncClient,
) -> tuple[GenerationProvider, ...]:
    mock_provider = MockProvider()

    if settings.ai_provider == "openai":
        return (OpenAIProvider(settings=settings, http_client=http_client), mock_provider)

    if settings.ai_provider == "gemini":
        return (GeminiProvider(settings=settings, http_client=http_client), mock_provider)

    if settings.ai_provider == "huggingface":
        return (HuggingFaceProvider(settings=settings), mock_provider)

    return (mock_provider,)
