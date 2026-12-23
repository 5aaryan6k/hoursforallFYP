import type { AccountStatus, UserRole } from "@prisma/client";
import { env } from "../../config/env.js";
import { ConflictError, ForbiddenError, UnauthorizedError, ValidationError } from "../../lib/errors.js";
import { logger } from "../../lib/logger.js";
import { hashPassword, verifyPassword } from "../../lib/security/password.js";
import { generateToken, hashToken } from "../../lib/security/token.js";
import { authRepository } from "./auth.repository.js";
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from "./auth.schema.js";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  emailVerified: boolean;
  createdAt: Date;
  profile: {
    id: string;
    displayName: string;
    bio: string | null;
    avatarUrl: string | null;
    location: string | null;
  } | null;
}

export interface SessionMeta {
  userAgent?: string;
  ipAddress?: string;
}

function computeSessionExpiry(rememberMe: boolean): Date {
  const hours = rememberMe ? env.SESSION_TTL_HOURS : Math.min(24, env.SESSION_TTL_HOURS);
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

export const authService = {
  async register(input: RegisterInput, meta: SessionMeta = {}) {
    const existing = await authRepository.findUserByEmail(input.email);
    if (existing) {
      throw new ConflictError("An account with this email already exists");
    }

    const passwordHash = await hashPassword(input.password);
    const user = await authRepository.createUserWithProfile({
      email: input.email,
      passwordHash,
      displayName: input.displayName,
    });

    const { rawToken, tokenHash } = generateToken(32);
    const expiresAt = computeSessionExpiry(false);
    await authRepository.createSession({
      userId: user.id,
      tokenHash,
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    const verification = generateToken(32);
    await authRepository.createVerificationToken({
      userId: user.id,
      tokenHash: verification.tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    logger.info("User registered", { userId: user.id });

    return {
      user,
      sessionToken: rawToken,
      expiresAt,
      ...(env.NODE_ENV !== "production" ? { verificationToken: verification.rawToken } : {}),
    };
  },

  async login(input: LoginInput, meta: SessionMeta = {}) {
    const userRecord = await authRepository.findUserByEmail(input.email);
    if (!userRecord) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const passwordMatches = await verifyPassword(input.password, userRecord.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedError("Invalid email or password");
    }

    if (!authRepository.isAccountActive(userRecord)) {
      throw new ForbiddenError("This account is suspended or inactive");
    }

    const { rawToken, tokenHash } = generateToken(32);
    const expiresAt = computeSessionExpiry(input.rememberMe);
    await authRepository.createSession({
      userId: userRecord.id,
      tokenHash,
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    const { passwordHash: _ph, deletedAt: _da, ...safeUser } = userRecord;
    logger.info("User logged in", { userId: safeUser.id });

    return {
      user: safeUser,
      sessionToken: rawToken,
      expiresAt,
    };
  },

  async validateSession(rawToken: string): Promise<{ user: AuthenticatedUser; sessionId: string } | null> {
    const tokenHash = hashToken(rawToken);
    const session = await authRepository.findSessionByTokenHash(tokenHash);

    if (!session) {
      return null;
    }

    if (session.expiresAt <= new Date()) {
      await authRepository.deleteSessionById(session.id);
      return null;
    }

    if (!authRepository.isAccountActive(session.user)) {
      return null;
    }

    const { deletedAt: _da, ...safeUser } = session.user;
    return {
      user: safeUser,
      sessionId: session.id,
    };
  },

  async logout(sessionId: string): Promise<void> {
    await authRepository.deleteSessionById(sessionId);
  },

  async logoutAll(userId: string): Promise<void> {
    await authRepository.deleteAllUserSessions(userId);
  },

  async listSessions(userId: string) {
    return authRepository.listUserSessions(userId);
  },

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    await authRepository.deleteUserSessionById(userId, sessionId);
  },

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const userRecord = await authRepository.findUserById(userId);
    if (!userRecord) {
      throw new UnauthorizedError("Account not found");
    }

    const validCurrent = await verifyPassword(input.currentPassword, userRecord.passwordHash);
    if (!validCurrent) {
      throw new ValidationError("Current password is incorrect");
    }

    const newHash = await hashPassword(input.newPassword);
    await authRepository.updatePassword(userId, newHash);
    await authRepository.deleteAllUserSessions(userId);

    logger.info("User changed password", { userId });
  },

  async requestPasswordReset(input: ForgotPasswordInput): Promise<{ resetToken?: string }> {
    const userRecord = await authRepository.findUserByEmail(input.email);
    if (!userRecord || !authRepository.isAccountActive(userRecord)) {
      // Never reveal whether an email exists.
      return {};
    }

    const { rawToken, tokenHash } = generateToken(32);
    await authRepository.createPasswordResetToken({
      userId: userRecord.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    });

    logger.info("Password reset requested", { userId: userRecord.id });

    // In development/test, return token for local verification; in production send via email provider.
    return env.NODE_ENV === "production" ? {} : { resetToken: rawToken };
  },

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const tokenHash = hashToken(input.token);
    const tokenRecord = await authRepository.findValidPasswordResetToken(tokenHash);
    if (!tokenRecord) {
      throw new ValidationError("Reset token is invalid or has expired");
    }

    const newHash = await hashPassword(input.newPassword);
    await authRepository.updatePassword(tokenRecord.userId, newHash);
    await authRepository.markPasswordResetTokenUsed(tokenRecord.id);
    await authRepository.deleteAllUserSessions(tokenRecord.userId);

    logger.info("Password reset completed", { userId: tokenRecord.userId });
  },

  async verifyEmail(input: VerifyEmailInput): Promise<void> {
    const tokenHash = hashToken(input.token);
    const tokenRecord = await authRepository.findValidVerificationToken(tokenHash);
    if (!tokenRecord) {
      throw new ValidationError("Verification token is invalid or has expired");
    }

    await authRepository.markEmailVerified(tokenRecord.userId, tokenRecord.id);
    logger.info("Email verified", { userId: tokenRecord.userId });
  },
};
