import bcrypt from 'bcrypt';
import { env } from '../../config/env.js';
import { HttpError } from '../../utils/http.js';
import { signToken } from '../../utils/jwt.js';
import type { AuthInput } from './auth.schemas.js';
import { authRepository, type AuthRepository } from './auth.repository.js';

export class AuthService {
  constructor(private readonly repository: AuthRepository) {}

  private refreshTokenExpiry(): Date {
    const d = new Date();
    d.setDate(d.getDate() + env.REFRESH_TOKEN_EXPIRES_DAYS);
    return d;
  }

  private async issueTokenPair(user: { id: string; email: string }) {
    const token = signToken({ sub: user.id, email: user.email });
    const rawRefreshToken = this.repository.generateRefreshToken();

    // Lazy-clean stale tokens for this user before adding a new one
    await this.repository.deleteExpiredTokensForUser(user.id);
    await this.repository.createRefreshToken(user.id, rawRefreshToken, this.refreshTokenExpiry());

    return { token, refreshToken: rawRefreshToken, email: user.email };
  }

  async register(input: AuthInput) {
    const existing = await this.repository.findByEmail(input.email);
    if (existing) {
      throw new HttpError(409, 'EMAIL_IN_USE', 'Email is already registered');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.repository.create(input.email, passwordHash);
    return this.issueTokenPair(user);
  }

  async login(input: AuthInput) {
    const user = await this.repository.findByEmail(input.email);
    if (!user) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
    }

    return this.issueTokenPair(user);
  }

  async refresh(refreshToken: string) {
    const stored = await this.repository.findRefreshToken(refreshToken);

    if (!stored) {
      throw new HttpError(401, 'INVALID_REFRESH_TOKEN', 'Invalid or expired session');
    }

    if (stored.expiresAt < new Date()) {
      await this.repository.deleteRefreshToken(refreshToken);
      throw new HttpError(401, 'REFRESH_TOKEN_EXPIRED', 'Session expired, please log in again');
    }

    // Rotate: delete the used token before issuing new ones
    await this.repository.deleteRefreshToken(refreshToken);
    return this.issueTokenPair(stored.user);
  }

  async logout(refreshToken: string | undefined) {
    if (refreshToken) {
      await this.repository.deleteRefreshToken(refreshToken);
    }
  }
}

export const authService = new AuthService(authRepository);
