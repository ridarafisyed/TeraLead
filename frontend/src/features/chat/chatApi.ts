import { apiRequest } from '@/lib/api';

export type Message = {
  id: string;
  patientId: string;
  role: 'USER' | 'AI';
  content: string;
  createdAt: string;
};

export type MessageListResponse = {
  items: Message[];
};

export type SendChatResponse = {
  reply: string;
  source: 'ai-service' | 'gemini' | 'huggingface' | 'mock' | 'openai';
  warning?: string;
};

export function listMessages(patientId: string, limit = 50) {
  return apiRequest<MessageListResponse>(`/patients/${patientId}/messages?limit=${limit}`);
}

export function sendChat(payload: { patientId: string; message: string }) {
  return apiRequest<SendChatResponse>('/chat', { method: 'POST', body: payload });
}
