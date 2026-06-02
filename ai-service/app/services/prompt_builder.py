from __future__ import annotations

from typing import Final

from app.schemas.generation import GenerateRequest

SYSTEM_PROMPT: Final[str] = (
    "You are a helpful dental clinic assistant. Keep answers concise, safe, and "
    "non-diagnostic."
)


def _as_sentence(text: str) -> str:
    cleaned = text.strip()
    if cleaned.endswith((".", "!", "?")):
        return cleaned   
    return f"{cleaned}."


def _join_list(values: list[str]) -> str:
    return "; ".join(value.strip() for value in values if value.strip())


def build_generation_prompt(payload: GenerateRequest) -> str:
    prompt_parts = [SYSTEM_PROMPT, f"Patient message: {_as_sentence(payload.message)}"]

    if payload.patientContext:
        prompt_parts.append(f"Patient name: {payload.patientContext.name.strip()}")
        if payload.patientContext.medicalNotes:
            prompt_parts.append(
                f"Notes: {_as_sentence(payload.patientContext.medicalNotes)}"
            )
        if payload.patientContext.activeConditions:
            prompt_parts.append(
                f"Active conditions: {_as_sentence(_join_list(payload.patientContext.activeConditions))}"
            )
        if payload.patientContext.allergies:
            prompt_parts.append(
                f"Allergies: {_as_sentence(_join_list(payload.patientContext.allergies))}"
            )
        if payload.patientContext.medications:
            prompt_parts.append(
                f"Current medications: {_as_sentence(_join_list(payload.patientContext.medications))}"
            )
        if payload.patientContext.recentTreatments:
            prompt_parts.append(
                f"Recent treatments: {_as_sentence(_join_list(payload.patientContext.recentTreatments))}"
            )
        if payload.patientContext.latestDiagnosis:
            prompt_parts.append(
                f"Latest diagnosis: {_as_sentence(payload.patientContext.latestDiagnosis)}"
            )
        if payload.patientContext.doctorNotes:
            prompt_parts.append(
                f"Doctor notes: {_as_sentence(payload.patientContext.doctorNotes)}"
            )
        if payload.patientContext.upcomingAppointments:
            prompt_parts.append(
                f"Upcoming appointments: {_as_sentence(_join_list(payload.patientContext.upcomingAppointments))}"
            )

    return " ".join(prompt_parts)
