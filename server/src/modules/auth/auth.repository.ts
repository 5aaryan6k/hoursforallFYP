import { AccountStatus, CreditTransactionType, type Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";

const userSelect = {
  id: true,
  email: true,
  role: true,
  status: true,
  emailVerified: true,
  createdAt: true,
  profile: {
    select: {
      id: true,
      displayName: true,
      bio: true,
      avatarUrl: true,
      location: true,
    },
  },
} satisfies Prisma.UserSelect;

export const authRepository = {
  findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      select: {
        ...userSelect,
        passwordHash: true,
        deletedAt: true,
      },
    });
  },

  findUserById(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...userSelect,
        passwordHash: true,
        deletedAt: true,
      },
    });
  },

  async createUserWithProfile(data: { email: string; passwordHash: string; displayName: string }) {
    return prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          passwordHash: data.passwordHash,
          profile: {
            create: {
              displayName: data.displayName,
            },
          },
          wallet: {
            create: {
              availableCredits: 5,
              lockedCredits: 0,
              totalEarned: 5,
              totalSpent: 0,
            },
          },
        },
        select: {
          ...userSelect,
          wallet: { select: { id: true } },
        },
      });

      if (user.wallet) {
        await tx.creditTransaction.create({
          data: {
            walletId: user.wallet.id,
            userId: user.id,
            type: CreditTransactionType.INITIAL_ALLOCATION,
            amount: 5,
            balanceAfter: 5,
            lockedAfter: 0,
            idempotencyKey: `welcome-${user.id}`,
            referenceType: "SYSTEM",
            note: "Initial welcome credit allocation",
          },
        });
      }

      const { wallet: _w, ...safeUser } = user;
      return safeUser;
    });
  },

  createSession(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    userAgent?: string;
    ipAddress?: string;
  }) {
    return prisma.session.create({
      data,
    });
  },

  findSessionByTokenHash(tokenHash: string) {
    return prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            ...userSelect,
            deletedAt: true,
          },
        },
      },
    });
  },

  deleteSessionById(sessionId: string) {
    return prisma.session.deleteMany({
      where: { id: sessionId },
    });
  },

  deleteUserSessionById(userId: string, sessionId: string) {
    return prisma.session.deleteMany({
      where: { id: sessionId, userId },
    });
  },

  deleteExpiredUserSessions(userId: string) {
    return prisma.session.deleteMany({
      where: {
        userId,
        expiresAt: { lte: new Date() },
      },
    });
  },

  deleteAllUserSessions(userId: string) {
    return prisma.session.deleteMany({
      where: { userId },
    });
  },

  listUserSessions(userId: string) {
    return prisma.session.findMany({
      where: {
        userId,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        userAgent: true,
        ipAddress: true,
        createdAt: true,
        expiresAt: true,
      },
    });
  },

  updatePassword(userId: string, passwordHash: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  },

  createPasswordResetToken(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return prisma.passwordResetToken.create({ data });
  },

  findValidPasswordResetToken(tokenHash: string) {
    return prisma.passwordResetToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  },

  markPasswordResetTokenUsed(id: string) {
    return prisma.passwordResetToken.update({
      where: { id },
      data: { usedAt: new Date() },
    });
  },

  createVerificationToken(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return prisma.verificationToken.create({ data });
  },

  findValidVerificationToken(tokenHash: string) {
    return prisma.verificationToken.findFirst({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  },

  markEmailVerified(userId: string, tokenId: string) {
    return prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { emailVerified: true },
      }),
      prisma.verificationToken.update({
        where: { id: tokenId },
        data: { usedAt: new Date() },
      }),
    ]);
  },

  isAccountActive(user: { status: AccountStatus; deletedAt: Date | null }): boolean {
    return user.status === AccountStatus.ACTIVE && user.deletedAt === null;
  },
};
