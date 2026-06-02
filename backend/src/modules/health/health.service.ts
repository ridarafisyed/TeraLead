import { prisma } from '../../db/prisma.js';
import { env } from '../../config/env.js';

export class HealthService {
  async getStatus() {
    await prisma.$queryRaw`SELECT 1`;

    return {
      ok: true,
      service: 'backend',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: 'up',
        aiService: env.AI_SERVICE_URL ? 'configured' : 'mock-fallback'
      }
    };
  }
}

export const healthService = new HealthService();
