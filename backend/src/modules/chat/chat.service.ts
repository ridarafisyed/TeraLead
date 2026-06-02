import type { AiProvider } from '../../providers/aiProvider.js';
import { aiProvider } from '../../providers/index.js';
import { HttpError } from '../../utils/http.js';
import { patientRepository, type PatientRepository } from '../patients/patient.repository.js';
import type { CreateChatInput, ListMessagesQuery } from './chat.schemas.js';
import { chatRepository, type ChatRepository } from './chat.repository.js';

function patientNotFound() {
  return new HttpError(404, 'PATIENT_NOT_FOUND', 'Patient not found');
}

function compact(values: Array<string | null | undefined>) {
  return values.map((value) => value?.trim()).filter((value): value is string => Boolean(value));
}

export class ChatService {
  constructor(
    private readonly repository: ChatRepository,
    private readonly patients: PatientRepository,
    private readonly provider: AiProvider
  ) {}

  async listMessagesForPatient(userId: string, patientId: string, query: ListMessagesQuery) {
    const patient = await this.patients.findByIdForUser(userId, patientId);
    if (!patient) {
      throw patientNotFound();
    }

    return {
      items: await this.repository.listMessages(patientId, query.limit)
    };
  }

  async createReply(userId: string, input: CreateChatInput) {
    const patient = await this.patients.findContextByIdForUser(userId, input.patientId);
    if (!patient) {
      throw patientNotFound();
    }

    await this.repository.createUserMessage(input.patientId, input.message);

    const generated = await this.provider.generate({
      message: input.message,
      patientContext: {
        name: patient.name,
        medicalNotes: patient.medicalNotes,
        activeConditions: compact(
          patient.medicalHistory.map((entry) =>
            entry.status && entry.status !== 'active'
              ? `${entry.condition.name} (${entry.status})`
              : entry.condition.name
          )
        ),
        allergies: compact(
          patient.allergies.map((entry) => {
            const details = compact([entry.severity, entry.reaction]).join(', ');
            return details ? `${entry.allergy.name} (${details})` : entry.allergy.name;
          })
        ),
        medications: compact(
          patient.currentMedications.map((entry) =>
            compact([entry.medicineName, entry.dosage, entry.frequency]).join(' | ')
          )
        ),
        recentTreatments: compact([
          ...patient.treatmentPlans.flatMap((plan) => {
            const itemSummaries = plan.items.map((item) =>
              item.toothNumber ? `${item.procedureName} on tooth ${item.toothNumber}` : item.procedureName
            );
            const planHeader = compact([plan.title, plan.status]).join(' - ');
            return itemSummaries.length > 0 ? itemSummaries : planHeader ? [planHeader] : [];
          }),
          ...patient.consultations.map((entry) => entry.treatmentPlan)
        ]),
        latestDiagnosis: patient.consultations[0]?.diagnosis ?? null,
        doctorNotes: patient.consultations[0]?.clinicalNotes ?? patient.notes ?? null,
        upcomingAppointments: compact(
          patient.appointments.map((appointment) => {
            const dateLabel = appointment.appointmentDate.toISOString().slice(0, 10);
            return compact([dateLabel, appointment.reasonForVisit, appointment.status]).join(' | ');
          })
        )
      }
    });

    await this.repository.createAiMessage(input.patientId, generated.reply);

    return generated;
  }
}

export const chatService = new ChatService(chatRepository, patientRepository, aiProvider);
