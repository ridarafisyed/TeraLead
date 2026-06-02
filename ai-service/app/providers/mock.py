from __future__ import annotations

from app.providers.base import GenerationResult
from app.schemas.generation import GenerateRequest


class MockProvider:
    name = "mock"

    async def generate(self, payload: GenerateRequest) -> GenerationResult:
        if payload.patientContext and payload.patientContext.medicalNotes:
            return GenerationResult(
                reply=(
                    "Mock AI reply: Thanks for sharing. Continue daily brushing and flossing. "
                    f"Given your notes ({payload.patientContext.medicalNotes}), if pain or swelling continues, contact the clinic."
                ),
                source=self.name,
            )

        return GenerationResult(
            reply=(
                "Mock AI reply: Thanks for your message. Maintain oral hygiene and "
                "book a follow-up if symptoms persist."
            ),
            source=self.name,
        )
