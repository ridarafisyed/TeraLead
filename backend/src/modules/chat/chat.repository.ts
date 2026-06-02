import { MessageRole, type Message } from '@prisma/client';
import { prisma } from '../../db/prisma.js';

export class ChatRepository {
  listMessages(patientId: string, limit: number): Promise<Message[]> {
    return prisma.message.findMany({
      where: { patientId },
      orderBy: { createdAt: 'asc' },
      take: limit
    });
  }

  createUserMessage(patientId: string, content: string): Promise<Message> {
    return prisma.message.create({
      data: {
        patientId,
        role: MessageRole.USER,
        content
      }
    });
  }

  createAiMessage(patientId: string, content: string): Promise<Message> {
    return prisma.message.create({
      data: {
        patientId,
        role: MessageRole.AI,
        content
      }
    });
  }
}

export const chatRepository = new ChatRepository();
