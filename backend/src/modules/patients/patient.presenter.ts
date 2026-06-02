import type { Prisma } from '@prisma/client';

export const patientListInclude = {
  _count: {
    select: {
      messages: true
    }
  },
  messages: {
    orderBy: { createdAt: 'desc' },
    take: 1,
    select: {
      content: true,
      createdAt: true
    }
  }
} satisfies Prisma.PatientInclude;

export type PatientListRecord = Prisma.PatientGetPayload<{
  include: typeof patientListInclude;
}>;

export function mapPatientListItem({ _count, messages, ...patient }: PatientListRecord) {
  return {
    ...patient,
    messageCount: _count.messages,
    lastMessageAt: messages[0]?.createdAt ?? null,
    lastMessagePreview: messages[0]?.content ?? null
  };
}
