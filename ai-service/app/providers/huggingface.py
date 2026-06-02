from __future__ import annotations

import asyncio
from threading import Lock
from typing import Any

from transformers import pipeline

from app.core.config import Settings
from app.providers.base import GenerationError, GenerationResult
from app.schemas.generation import GenerateRequest
from app.services.prompt_builder import build_generation_prompt


class HuggingFaceProvider:
    name = "huggingface"

    def __init__(self, settings: Settings):
        self._model = settings.huggingface_model
        self._pipeline = None
        self._pipeline_lock = Lock()

    def _get_pipeline(self):
        if self._pipeline is None:
            with self._pipeline_lock:
                if self._pipeline is None:
                    self._pipeline = pipeline("text-generation", model=self._model)
        return self._pipeline

    async def generate(self, payload: GenerateRequest) -> GenerationResult:
        prompt = build_generation_prompt(payload)

        def _run_inference() -> list[dict[str, Any]]:
            local_pipeline = self._get_pipeline()
            return local_pipeline(
                prompt,
                max_new_tokens=180,
                do_sample=False,
                return_full_text=False,
            )

        try:
            generated = await asyncio.to_thread(_run_inference)
        except Exception as exc:
            raise GenerationError("Hugging Face generation request failed") from exc

        try:
            reply = generated[0]["generated_text"].strip()
        except (IndexError, KeyError, TypeError) as exc:
            raise GenerationError("Unexpected Hugging Face response structure") from exc

        if not reply:
            raise GenerationError("Hugging Face response content is empty")

        return GenerationResult(reply=reply, source=self.name)
