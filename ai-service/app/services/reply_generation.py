from __future__ import annotations

import logging
from collections.abc import Sequence

from app.providers.base import GenerationError, GenerationProvider, GenerationResult
from app.schemas.generation import GenerateRequest

logger = logging.getLogger("uvicorn.error")


class ReplyGenerationService:
    def __init__(self, providers: Sequence[GenerationProvider]):
        if not providers:
            raise ValueError("At least one AI provider must be configured")
        self._providers = tuple(providers)

    async def generate_reply(self, payload: GenerateRequest) -> GenerationResult:
        last_error: GenerationError | None = None

        for index, provider in enumerate(self._providers):
            try:
                result = await provider.generate(payload)
                if result.source == "mock":
                    if index == 0:
                        return GenerationResult(
                            reply=result.reply,
                            source=result.source,
                            warning="AI service is running in mock mode, so this draft came from the local mock provider.",
                        )

                    return GenerationResult(
                        reply=result.reply,
                        source=result.source,
                        warning="The configured AI provider was unavailable, so this draft came from the local mock fallback.",
                    )

                return result
            except GenerationError as exc:
                last_error = exc
                next_provider = self._next_provider_name(index)
                if next_provider is not None:
                    logger.warning(
                        "%s generation failed, falling back to %s: %s",
                        provider.name,
                        next_provider,
                        exc,
                    )

        raise RuntimeError("All configured AI providers failed") from last_error

    def _next_provider_name(self, index: int) -> str | None:
        next_index = index + 1
        if next_index >= len(self._providers):
            return None
        return self._providers[next_index].name
