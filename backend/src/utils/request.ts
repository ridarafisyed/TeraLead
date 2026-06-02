import type { Request } from 'express';
import { HttpError } from './http.js';
import type { JwtPayload } from './jwt.js';

export function requireAuthContext(req: Request): JwtPayload {
  if (!req.auth) {
    throw new HttpError(401, 'UNAUTHORIZED', 'Authentication context is missing');
  }

  return req.auth;
}

export function getSingleParam(value: string | string[] | undefined, name: string): string {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }

  if (typeof value === 'string') {
    return value;
  }

  throw new HttpError(400, 'VALIDATION_ERROR', `Missing route parameter: ${name}`);
}
