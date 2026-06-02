from __future__ import annotations

import logging
from typing import Annotated

from fastapi import APIRouter, Depends

from app.dependencies import get_reply_generation_service, verify_api_key
from app.schemas.generation import GenerateRequest, GenerateResponse, HealthResponse
from app.services.reply_generation import ReplyGenerationService

router = APIRouter()
logger = logging.getLogger("uvicorn.error")


@router.get("/health", response_model=HealthResponse, tags=["health"])
def health() -> HealthResponse:
    return HealthResponse(ok=True, service="ai-service")


@router.post(
    "/generate",
    response_model=GenerateResponse,
    tags=["generation"],
    dependencies=[Depends(verify_api_key)],
)
async def generate(
    payload: GenerateRequest,
    service: Annotated[ReplyGenerationService, Depends(get_reply_generation_service)],
) -> GenerateResponse:
    result = await service.generate_reply(payload)
    logger.info(
        "AI generate completed source=%s warning=%s message_length=%d patient_context=%s",
        result.source,
        result.warning or "none",
        len(payload.message),
        "yes" if payload.patientContext else "no",
    )
    return GenerateResponse(
        reply=result.reply,
        source=result.source,
        warning=result.warning,
    )
