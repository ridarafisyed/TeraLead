import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { logger } from '../config/logger.js';
import { HttpError } from '../utils/http.js';
import { normalizePrismaError } from '../utils/prismaErrors.js';

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'NOT_FOUND', 'Route not found'));
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  const normalizedError = normalizePrismaError(err);

  if (normalizedError instanceof ZodError) {
    return res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: normalizedError.issues.map((i) => i.message).join(', ') }
    });
  }

  if (normalizedError instanceof HttpError) {
    return res.status(normalizedError.statusCode).json({
      error: { code: normalizedError.code, message: normalizedError.message }
    });
  }

  logger.error({ err: normalizedError, path: req.path }, 'Unhandled error');
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' }
  });
}
