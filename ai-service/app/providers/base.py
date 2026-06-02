from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from app.schemas.generation import GenerateRequest


class GenerationError(RuntimeError):
    """Raised when an AI provider cannot generate a valid response."""


@dataclass(frozen=True, slots=True)
class GenerationResult:
    reply: str
    source: str
    warning: str | None = None


class GenerationProvider(Protocol):
    name: str

    async def generate(self, payload: GenerateRequest) -> GenerationResult:
        """Generate a reply for the given patient payload."""
