import { AccountStatus, UserRole } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConflictError, ForbiddenError, UnauthorizedError } from "../../src/lib/errors.js";
import { hashPassword } from "../../src/lib/security/password.js";
import { authRepository } from "../../src/modules/auth/auth.repository.js";
import { authService } from "../../src/modules/auth/auth.service.js";

vi.mock("../../src/modules/auth/auth.repository.js", () => ({
  authRepository: {
    findUserByEmail: vi.fn(),
    findUserById: vi.fn(),
    createUserWithProfile: vi.fn(),
    createSession: vi.fn(),
    findSessionByTokenHash: vi.fn(),
    deleteSessionById: vi.fn(),
    deleteAllUserSessions: vi.fn(),
    listUserSessions: vi.fn(),
    updatePassword: vi.fn(),
    createPasswordResetToken: vi.fn(),
    findValidPasswordResetToken: vi.fn(),
    markPasswordResetTokenUsed: vi.fn(),
    createVerificationToken: vi.fn(),
    findValidVerificationToken: vi.fn(),
    markEmailVerified: vi.fn(),
    isAccountActive: vi.fn(
      (user: { status: AccountStatus; deletedAt: Date | null }) =>
        user.status === AccountStatus.ACTIVE && user.deletedAt === null
    ),
  },
}));

describe("authService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a new user and creates a session", async () => {
    vi.mocked(authRepository.findUserByEmail).mockResolvedValue(null);
    vi.mocked(authRepository.createUserWithProfile).mockResolvedValue({
      id: "user_1",
      email: "alex@example.com",
      role: UserRole.USER,
      status: AccountStatus.ACTIVE,
      emailVerified: false,
      createdAt: new Date(),
      profile: {
        id: "prof_1",
        displayName: "Alex",
        bio: null,
        avatarUrl: null,
        location: null,
      },
    });

    const result = await authService.register({
      email: "alex@example.com",
      displayName: "Alex",
      password: "Password123",
    });

    expect(result.user.email).toBe("alex@example.com");
    expect(result.sessionToken).toBeTruthy();
    expect(authRepository.createSession).toHaveBeenCalledTimes(1);
    expect(authRepository.createVerificationToken).toHaveBeenCalledTimes(1);
  });

  it("rejects duplicate email registration", async () => {
    vi.mocked(authRepository.findUserByEmail).mockResolvedValue({
      id: "user_1",
      email: "alex@example.com",
      passwordHash: "hash",
      role: UserRole.USER,
      status: AccountStatus.ACTIVE,
      emailVerified: true,
      createdAt: new Date(),
      deletedAt: null,
      profile: null,
    });

    await expect(
      authService.register({
        email: "alex@example.com",
        displayName: "Alex",
        password: "Password123",
      })
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("logs in a valid active user and rejects wrong passwords", async () => {
    const passwordHash = await hashPassword("Password123");
    vi.mocked(authRepository.findUserByEmail).mockResolvedValue({
      id: "user_1",
      email: "alex@example.com",
      passwordHash,
      role: UserRole.USER,
      status: AccountStatus.ACTIVE,
      emailVerified: true,
      createdAt: new Date(),
      deletedAt: null,
      profile: null,
    });

    const success = await authService.login({
      email: "alex@example.com",
      password: "Password123",
      rememberMe: false,
    });
    expect(success.sessionToken).toBeTruthy();

    await expect(
      authService.login({
        email: "alex@example.com",
        password: "WrongPassword",
        rememberMe: false,
      })
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rejects suspended accounts on login", async () => {
    const passwordHash = await hashPassword("Password123");
    vi.mocked(authRepository.findUserByEmail).mockResolvedValue({
      id: "user_1",
      email: "suspended@example.com",
      passwordHash,
      role: UserRole.USER,
      status: AccountStatus.SUSPENDED,
      emailVerified: true,
      createdAt: new Date(),
      deletedAt: null,
      profile: null,
    });

    await expect(
      authService.login({
        email: "suspended@example.com",
        password: "Password123",
        rememberMe: false,
      })
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});
