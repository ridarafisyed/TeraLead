import { apiRequest } from '@/lib/api';
import type { PaginatedPatients, Patient } from './types';
import type { PatientFormValues } from './patientSchema';

type ListPatientsOptions = {
  limit?: number;
  page?: number;
  q?: string;
};

export function listPatients(options: ListPatientsOptions = {}) {
  const params = new URLSearchParams();
  params.set('page', String(options.page ?? 1));
  params.set('limit', String(options.limit ?? 10));

  if (options.q?.trim()) {
    params.set('q', options.q.trim());
  }

  return apiRequest<PaginatedPatients>(`/patients?${params.toString()}`);
}

export function getPatient(id: string) {
  return apiRequest<Patient>(`/patients/${id}`);
}

export function createPatient(payload: PatientFormValues) {
  return apiRequest<Patient>('/patients', { method: 'POST', body: payload });
}

export function updatePatient(id: string, payload: Partial<PatientFormValues>) {
  return apiRequest<Patient>(`/patients/${id}`, { method: 'PUT', body: payload });
}

export function deletePatient(id: string) {
  return apiRequest<{ ok: true }>(`/patients/${id}`, { method: 'DELETE' });
}
