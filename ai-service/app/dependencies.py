from __future__ import annotations

import hmac
import logging
from typing import Annotated, cast

from fastapi import Depends, HTTPException, Request, Security, status
from fastapi.security import APIKeyHeader

from app.core.config import Settings
from app.services.reply_generation import ReplyGenerationService

logger = logging.getLogger("uvicorn.error")

_api_key_header = APIKeyHeader(name="X-Api-Key", auto_error=False)


def get_settings(request: Request) -> Settings:
    return cast(Settings, request.app.state.settings)


def get_reply_generation_service(request: Request) -> ReplyGenerationService:
    return cast(ReplyGenerationService, request.app.state.reply_generation_service)


def verify_api_key(
    provided_key: Annotated[str | None, Security(_api_key_header)],
    settings: Annotated[Settings, Depends(get_settings)],
) -> None:
    if not settings.service_api_key:
        return

    if not provided_key or not hmac.compare_digest(
        provided_key.encode(), settings.service_api_key.encode()
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing API key",
        )
