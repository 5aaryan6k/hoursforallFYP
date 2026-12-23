import { CreditTransactionType, type Prisma } from "@prisma/client";
import { NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";

export const walletService = {
  async getMyWallet(userId: string) {
    const wallet = await prisma.creditWallet.findUnique({
      where: { userId },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" },
          take: 30,
        },
      },
    });

    if (!wallet) {
      return prisma.creditWallet.create({
        data: {
          userId,
          availableCredits: 0,
          lockedCredits: 0,
        },
        include: {
          transactions: true,
        },
      });
    }

    return wallet;
  },

  async lockCreditsInTx(
    tx: Prisma.TransactionClient,
    params: {
      userId: string;
      amount: number;
      idempotencyKey: string;
      referenceType: string;
      referenceId: string;
      note?: string;
    }
  ) {
    if (params.amount <= 0 || !Number.isInteger(params.amount)) {
      throw new ValidationError("Credit amount must be a positive integer");
    }

    const existingTx = await tx.creditTransaction.findUnique({
      where: { idempotencyKey: params.idempotencyKey },
    });
    if (existingTx) {
      return existingTx;
    }

    const updated = await tx.creditWallet.updateMany({
      where: {
        userId: params.userId,
        availableCredits: { gte: params.amount },
      },
      data: {
        availableCredits: { decrement: params.amount },
        lockedCredits: { increment: params.amount },
      },
    });

    if (updated.count === 0) {
      throw new ValidationError("Insufficient available credits to lock for this booking");
    }

    const wallet = await tx.creditWallet.findUnique({ where: { userId: params.userId } });
    if (!wallet) {
      throw new NotFoundError("Wallet not found");
    }

    return tx.creditTransaction.create({
      data: {
        walletId: wallet.id,
        userId: params.userId,
        type: CreditTransactionType.LOCK,
        amount: -params.amount,
        balanceAfter: wallet.availableCredits,
        lockedAfter: wallet.lockedCredits,
        idempotencyKey: params.idempotencyKey,
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        note: params.note ?? "Credits locked for accepted booking",
      },
    });
  },

  async refundLockedCreditsInTx(
    tx: Prisma.TransactionClient,
    params: {
      userId: string;
      amount: number;
      idempotencyKey: string;
      referenceType: string;
      referenceId: string;
      note?: string;
    }
  ) {
    if (params.amount <= 0 || !Number.isInteger(params.amount)) {
      throw new ValidationError("Credit amount must be a positive integer");
    }

    const existingTx = await tx.creditTransaction.findUnique({
      where: { idempotencyKey: params.idempotencyKey },
    });
    if (existingTx) {
      return existingTx;
    }

    const updated = await tx.creditWallet.updateMany({
      where: {
        userId: params.userId,
        lockedCredits: { gte: params.amount },
      },
      data: {
        lockedCredits: { decrement: params.amount },
        availableCredits: { increment: params.amount },
      },
    });

    if (updated.count === 0) {
      throw new ValidationError("Unable to refund locked credits: insufficient locked balance");
    }

    const wallet = await tx.creditWallet.findUnique({ where: { userId: params.userId } });
    if (!wallet) {
      throw new NotFoundError("Wallet not found");
    }

    return tx.creditTransaction.create({
      data: {
        walletId: wallet.id,
        userId: params.userId,
        type: CreditTransactionType.REFUND,
        amount: params.amount,
        balanceAfter: wallet.availableCredits,
        lockedAfter: wallet.lockedCredits,
        idempotencyKey: params.idempotencyKey,
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        note: params.note ?? "Locked credits refunded after cancellation",
      },
    });
  },

  async releaseCreditsToProviderInTx(
    tx: Prisma.TransactionClient,
    params: {
      requesterId: string;
      providerId: string;
      amount: number;
      idempotencyKeyPrefix: string;
      referenceType: string;
      referenceId: string;
      note?: string;
    }
  ) {
    if (params.amount <= 0 || !Number.isInteger(params.amount)) {
      throw new ValidationError("Credit amount must be a positive integer");
    }

    const spendKey = `${params.idempotencyKeyPrefix}-spend`;
    const earnKey = `${params.idempotencyKeyPrefix}-earn`;

    const existingSpend = await tx.creditTransaction.findUnique({
      where: { idempotencyKey: spendKey },
    });
    if (existingSpend) {
      return existingSpend;
    }

    const requesterUpdated = await tx.creditWallet.updateMany({
      where: {
        userId: params.requesterId,
        lockedCredits: { gte: params.amount },
      },
      data: {
        lockedCredits: { decrement: params.amount },
        totalSpent: { increment: params.amount },
      },
    });

    if (requesterUpdated.count === 0) {
      throw new ValidationError("Requester does not have enough locked credits to settle");
    }

    const requesterWallet = await tx.creditWallet.findUnique({ where: { userId: params.requesterId } });
    if (!requesterWallet) {
      throw new NotFoundError("Requester wallet not found");
    }

    await tx.creditTransaction.create({
      data: {
        walletId: requesterWallet.id,
        userId: params.requesterId,
        type: CreditTransactionType.RELEASE,
        amount: -params.amount,
        balanceAfter: requesterWallet.availableCredits,
        lockedAfter: requesterWallet.lockedCredits,
        idempotencyKey: spendKey,
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        note: params.note ?? "Credits released to provider on completion",
      },
    });

    const providerWallet = await tx.creditWallet.upsert({
      where: { userId: params.providerId },
      update: {
        availableCredits: { increment: params.amount },
        totalEarned: { increment: params.amount },
      },
      create: {
        userId: params.providerId,
        availableCredits: params.amount,
        lockedCredits: 0,
        totalEarned: params.amount,
        totalSpent: 0,
      },
    });

    return tx.creditTransaction.create({
      data: {
        walletId: providerWallet.id,
        userId: params.providerId,
        type: CreditTransactionType.RELEASE,
        amount: params.amount,
        balanceAfter: providerWallet.availableCredits,
        lockedAfter: providerWallet.lockedCredits,
        idempotencyKey: earnKey,
        referenceType: params.referenceType,
        referenceId: params.referenceId,
        note: params.note ?? "Credits earned from completed booking",
      },
    });
  },
};
