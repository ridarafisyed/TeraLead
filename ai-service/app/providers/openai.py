from __future__ import annotations

from typing import Any

import httpx

from app.core.config import Settings
from app.providers.base import GenerationError, GenerationResult
from app.schemas.generation import GenerateRequest
from app.services.prompt_builder import build_generation_prompt

OPENAI_TEMPERATURE = 0.2


class OpenAIProvider:
    name = "openai"

    def __init__(self, settings: Settings, http_client: httpx.AsyncClient):
        self._api_key = settings.openai_api_key
        self._base_url = settings.openai_base_url.rstrip("/")
        self._model = settings.openai_model
        self._http_client = http_client

    async def generate(self, payload: GenerateRequest) -> GenerationResult:
        if not self._api_key:
            raise GenerationError("OPENAI_API_KEY not configured")

        try:
            response = await self._http_client.post(
                f"{self._base_url}/chat/completions",
                headers={"Authorization": f"Bearer {self._api_key}"},
                json={
                    "model": self._model,
                    "messages": [
                        {"role": "user", "content": build_generation_prompt(payload)}
                    ],
                    "temperature": OPENAI_TEMPERATURE,
                },
            )
            response.raise_for_status()
        except httpx.HTTPError as exc:
            raise GenerationError("OpenAI request failed") from exc

        return GenerationResult(reply=self._extract_reply(response.json()), source=self.name)

    @staticmethod
    def _extract_reply(data: dict[str, Any]) -> str:
        try:
            reply = data["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise GenerationError("Unexpected OpenAI response structure") from exc

        if not isinstance(reply, str) or not reply.strip():
            raise GenerationError("OpenAI response content is empty")

        return reply.strip()
