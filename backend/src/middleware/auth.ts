import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/http.js';
import { verifyToken } from '../utils/jwt.js';

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const cookieToken = req.cookies?.token as string | undefined;
  const header = req.headers.authorization;
  const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  const rawToken = cookieToken ?? bearerToken;

  if (!rawToken) {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Missing or invalid authorization'));
  }

  try {
    req.auth = verifyToken(rawToken);
    next();
  } catch {
    next(new HttpError(401, 'UNAUTHORIZED', 'Invalid or expired token'));
  }
}
