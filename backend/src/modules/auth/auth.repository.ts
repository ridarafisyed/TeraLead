import { randomBytes } from 'crypto';
import type { User } from '@prisma/client';
import { prisma } from '../../db/prisma.js';

export class AuthRepository {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  }

  create(email: string, passwordHash: string): Promise<User> {
    return prisma.user.create({ data: { email, passwordHash } });
  }

  generateRefreshToken(): string {
    return randomBytes(32).toString('hex');
  }

  createRefreshToken(userId: string, token: string, expiresAt: Date) {
    return prisma.refreshToken.create({ data: { userId, token, expiresAt } });
  }

  findRefreshToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true }
    });
  }

  deleteRefreshToken(token: string) {
    return prisma.refreshToken.delete({ where: { token } }).catch(() => null);
  }

  deleteExpiredTokensForUser(userId: string) {
    return prisma.refreshToken.deleteMany({
      where: { userId, expiresAt: { lt: new Date() } }
    });
  }
}

export const authRepository = new AuthRepository();
