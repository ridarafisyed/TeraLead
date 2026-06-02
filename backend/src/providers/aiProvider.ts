export type AiReplySource = 'ai-service' | 'gemini' | 'huggingface' | 'mock' | 'openai';

export type AiGenerateInput = {
  message: string;
  patientContext?: {
    name: string;
    medicalNotes?: string | null;
    activeConditions?: string[];
    allergies?: string[];
    medications?: string[];
    recentTreatments?: string[];
    latestDiagnosis?: string | null;
    doctorNotes?: string | null;
    upcomingAppointments?: string[];
  };
};

export type AiGenerateResult = {
  reply: string;
  source: AiReplySource;
  warning?: string;
};

export interface AiProvider {
  generate(input: AiGenerateInput): Promise<AiGenerateResult>;
}
