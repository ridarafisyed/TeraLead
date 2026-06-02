import type { CookieOptions, Request, Response } from 'express';
import { Router } from 'express';
import { env } from '../../config/env.js';
import { requireAuth } from '../../middleware/auth.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { HttpError } from '../../utils/http.js';
import { validate } from '../../middleware/validate.js';
import { authSchema } from './auth.schemas.js';
import { authService } from './auth.service.js';

function accessTokenCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000
  };
}

function refreshTokenCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/auth',
    maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000
  };
}

function setAuthCookies(res: Response, token: string, refreshToken: string) {
  res.cookie('token', token, accessTokenCookieOptions());
  res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions());
}

function clearAuthCookies(res: Response) {
  res.clearCookie('token', accessTokenCookieOptions());
  res.clearCookie('refreshToken', { ...refreshTokenCookieOptions(), maxAge: 0 });
}

export const authRouter = Router();

authRouter.post(
  '/register',
  validate(authSchema),
  asyncHandler(async (req, res) => {
    const { token, refreshToken, email } = await authService.register(req.body);
    setAuthCookies(res, token, refreshToken);
    res.status(201).json({ email });
  })
);

authRouter.post(
  '/login',
  validate(authSchema),
  asyncHandler(async (req, res) => {
    const { token, refreshToken, email } = await authService.login(req.body);
    setAuthCookies(res, token, refreshToken);
    res.json({ email });
  })
);

authRouter.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken as string | undefined;
    if (!refreshToken) {
      throw new HttpError(401, 'MISSING_REFRESH_TOKEN', 'No refresh token provided');
    }

    const { token, refreshToken: newRefreshToken, email } = await authService.refresh(refreshToken);
    setAuthCookies(res, token, newRefreshToken);
    res.json({ email });
  })
);

authRouter.post(
  '/logout',
  asyncHandler(async (req: Request, res) => {
    const refreshToken = req.cookies?.refreshToken as string | undefined;
    await authService.logout(refreshToken);
    clearAuthCookies(res);
    res.json({ ok: true });
  })
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ email: req.auth!.email });
  })
);
