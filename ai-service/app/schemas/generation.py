from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field


class PatientContext(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    medicalNotes: str | None = Field(default=None, max_length=5000)
    activeConditions: list[str] = Field(default_factory=list, max_length=10)
    allergies: list[str] = Field(default_factory=list, max_length=10)
    medications: list[str] = Field(default_factory=list, max_length=10)
    recentTreatments: list[str] = Field(default_factory=list, max_length=10)
    latestDiagnosis: str | None = Field(default=None, max_length=1000)
    doctorNotes: str | None = Field(default=None, max_length=5000)
    upcomingAppointments: list[str] = Field(default_factory=list, max_length=10)


class GenerateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    message: str = Field(min_length=1, max_length=5000)
    patientContext: PatientContext | None = None


class GenerateResponse(BaseModel):
    reply: str
    source: str
    warning: str | None = None


class HealthResponse(BaseModel):
    ok: bool
    service: str
