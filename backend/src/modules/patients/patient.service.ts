import { HttpError } from '../../utils/http.js';
import { mapPatientListItem } from './patient.presenter.js';
import { patientRepository, type PatientRepository } from './patient.repository.js';
import type { ListPatientsQuery, PatientInput, PatientUpdateInput } from './patient.schemas.js';

function patientNotFound() {
  return new HttpError(404, 'PATIENT_NOT_FOUND', 'Patient not found');
}

export class PatientService {
  constructor(private readonly repository: PatientRepository) {}

  async listForUser(userId: string, query: ListPatientsQuery) {
    const { items, total } = await this.repository.listForUser(userId, query);

    return {
      items: items.map(mapPatientListItem),
      page: query.page,
      limit: query.limit,
      total
    };
  }

  createForUser(userId: string, input: PatientInput) {
    return this.repository.createForUser(userId, input);
  }

  async getForUser(userId: string, patientId: string) {
    const patient = await this.repository.findByIdForUser(userId, patientId);
    if (!patient) {
      throw patientNotFound();
    }

    return patient;
  }

  async getContextForUser(userId: string, patientId: string) {
    const patient = await this.repository.findContextByIdForUser(userId, patientId);
    if (!patient) {
      throw patientNotFound();
    }

    return patient;
  }

  async updateForUser(userId: string, patientId: string, input: PatientUpdateInput) {
    await this.getForUser(userId, patientId);
    return this.repository.updateById(patientId, input);
  }

  async deleteForUser(userId: string, patientId: string) {
    const deletedCount = await this.repository.deleteByIdForUser(userId, patientId);
    if (deletedCount === 0) {
      throw patientNotFound();
    }

    return { ok: true as const };
  }
}

export const patientService = new PatientService(patientRepository);
