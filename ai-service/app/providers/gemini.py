from __future__ import annotations

import logging
from typing import Any

import httpx

from app.core.config import Settings
from app.providers.base import GenerationError, GenerationResult
from app.schemas.generation import GenerateRequest
from app.services.prompt_builder import build_generation_prompt

logger = logging.getLogger("uvicorn.error")


class GeminiProvider:
    name = "gemini"

    def __init__(self, settings: Settings, http_client: httpx.AsyncClient):
        self._api_key = settings.gemini_api_key
        self._base_url = settings.gemini_base_url.rstrip("/")
        self._model = settings.gemini_model
        self._http_client = http_client

    async def generate(self, payload: GenerateRequest) -> GenerationResult:
        if not self._api_key:
            raise GenerationError("GEMINI_API_KEY not configured")

        try:
            response = await self._http_client.post(
                f"{self._base_url}/models/{self._model}:generateContent",
                headers={"x-goog-api-key": self._api_key},
                json={
                    "contents": [
                        {
                            "role": "user",
                            "parts": [
                                {"text": build_generation_prompt(payload)},
                            ],
                        }
                    ]
                },
            )
            response.raise_for_status()
        except httpx.HTTPError as exc:
            raise GenerationError("Gemini request failed") from exc

        reply = self._extract_reply(response.json())
        logger.info(
            "Gemini provider returned response model=%s reply_length=%d",
            self._model,
            len(reply),
        )
        return GenerationResult(reply=reply, source=self.name)

    @staticmethod
    def _extract_reply(data: dict[str, Any]) -> str:
        try:
            parts = data["candidates"][0]["content"]["parts"]
        except (KeyError, IndexError, TypeError) as exc:
            raise GenerationError("Unexpected Gemini response structure") from exc

        text_parts = [
            part["text"].strip()
            for part in parts
            if isinstance(part, dict)
            and isinstance(part.get("text"), str)
            and part["text"].strip()
        ]
        reply = "\n".join(text_parts).strip()

        if not reply:
            raise GenerationError("Gemini response content is empty")

        return reply
