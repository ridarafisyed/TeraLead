import { Prisma } from '@prisma/client';
import { HttpError } from './http.js';

function buildConflictMessage(target: unknown): string {
  if (!Array.isArray(target) || target.length === 0) {
    return 'A record with the same unique value already exists';
  }

  const fields = target.map((item) => String(item)).join(', ');
  return `A record with the same ${fields} already exists`;
}

export function normalizePrismaError(error: unknown): unknown {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return error;
  }

  switch (error.code) {
    case 'P2002':
      return new HttpError(409, 'RESOURCE_CONFLICT', buildConflictMessage(error.meta?.target));
    case 'P2025':
      return new HttpError(404, 'RESOURCE_NOT_FOUND', 'The requested resource was not found');
    default:
      return error;
  }
}
