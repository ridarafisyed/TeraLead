from __future__ import annotations

import logging
import os
from dataclasses import dataclass
from functools import lru_cache
from typing import Final

from dotenv import load_dotenv

logger = logging.getLogger(__name__)

load_dotenv()

DEFAULT_OPENAI_BASE_URL: Final[str] = "https://api.openai.com/v1"
DEFAULT_OPENAI_MODEL: Final[str] = "gpt-4o-mini"
DEFAULT_GEMINI_BASE_URL: Final[str] = (
    "https://generativelanguage.googleapis.com/v1beta"
)
DEFAULT_GEMINI_MODEL: Final[str] = "gemini-2.5-flash"
DEFAULT_TIMEOUT_SECONDS: Final[float] = 8.0
DEFAULT_HUGGINGFACE_MODEL: Final[str] = (
    "Wildstash/dental-ai-clinical-decision-support"
)
SUPPORTED_AI_PROVIDERS: Final[frozenset[str]] = frozenset(
    {"mock", "openai", "gemini", "huggingface"}
)


def _read_env(name: str, default: str) -> str:
    raw_value = os.getenv(name)
    if raw_value is None:
        return default

    cleaned = raw_value.strip()
    if cleaned:
        return cleaned

    return default


def _safe_parse_timeout(raw_value: str | None, default: float) -> float:
    if raw_value is None:
        return default

    try:
        parsed = float(raw_value)
    except ValueError:
        logger.warning(
            "Invalid REQUEST_TIMEOUT value '%s'. Falling back to %.1f seconds.",
            raw_value,
            default,
        )
        return default

    if parsed <= 0:
        logger.warning(
            "REQUEST_TIMEOUT must be > 0 but got %.3f. Falling back to %.1f seconds.",
            parsed,
            default,
        )
        return default

    return parsed


@dataclass(frozen=True, slots=True)
class Settings:
    ai_provider: str
    service_api_key: str
    openai_api_key: str
    openai_base_url: str
    openai_model: str
    gemini_api_key: str
    gemini_base_url: str
    gemini_model: str
    huggingface_model: str
    request_timeout: float

    @classmethod
    def from_env(cls) -> "Settings":
        provider = os.getenv("AI_PROVIDER", "mock").strip().lower()
        if provider not in SUPPORTED_AI_PROVIDERS:
            logger.warning(
                "Unsupported AI_PROVIDER '%s'. Falling back to 'mock'.",
                provider,
            )
            provider = "mock"

        service_api_key = _read_env("AI_SERVICE_API_KEY", "")
        if not service_api_key:
            logger.warning(
                "AI_SERVICE_API_KEY is not set. The /generate endpoint is unprotected."
            )

        return cls(
            ai_provider=provider,
            service_api_key=service_api_key,
            openai_api_key=_read_env("OPENAI_API_KEY", ""),
            openai_base_url=_read_env(
                "OPENAI_BASE_URL",
                DEFAULT_OPENAI_BASE_URL,
            ),
            openai_model=_read_env("OPENAI_MODEL", DEFAULT_OPENAI_MODEL),
            gemini_api_key=_read_env(
                "GEMINI_API_KEY",
                _read_env("GOOGLE_API_KEY", ""),
            ),
            gemini_base_url=_read_env(
                "GEMINI_BASE_URL",
                DEFAULT_GEMINI_BASE_URL,
            ),
            gemini_model=_read_env("GEMINI_MODEL", DEFAULT_GEMINI_MODEL),
            huggingface_model=_read_env(
                "HUGGINGFACE_MODEL",
                DEFAULT_HUGGINGFACE_MODEL,
            ),
            request_timeout=_safe_parse_timeout(
                os.getenv("REQUEST_TIMEOUT"),
                default=DEFAULT_TIMEOUT_SECONDS,
            ),
        )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings.from_env()
