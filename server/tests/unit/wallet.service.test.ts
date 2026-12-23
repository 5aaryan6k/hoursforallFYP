import { CreditTransactionType, type Prisma } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";
import { ValidationError } from "../../src/lib/errors.js";
import { walletService } from "../../src/modules/wallet/wallet.service.js";

function createMockTx(options: { available: number; locked: number }) {
  let available = options.available;
  let locked = options.locked;

  return {
    creditTransaction: {
      findUnique: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        id: "tx_1",
        ...data,
      })),
    },
    creditWallet: {
      updateMany: vi.fn().mockImplementation(async ({ where }: { where: Record<string, unknown> }) => {
        const minAvailable = (where.availableCredits as { gte?: number } | undefined)?.gte;
        const minLocked = (where.lockedCredits as { gte?: number } | undefined)?.gte;
        if (minAvailable !== undefined && available < minAvailable) {
          return { count: 0 };
        }
        if (minLocked !== undefined && locked < minLocked) {
          return { count: 0 };
        }
        if (minAvailable !== undefined) {
          available -= minAvailable;
          locked += minAvailable;
        }
        if (minLocked !== undefined) {
          locked -= minLocked;
        }
        return { count: 1 };
      }),
      findUnique: vi.fn().mockImplementation(async () => ({
        id: "wallet_1",
        availableCredits: available,
        lockedCredits: locked,
      })),
      upsert: vi.fn().mockResolvedValue({
        id: "wallet_provider",
        availableCredits: 5,
        lockedCredits: 0,
      }),
    },
  } as unknown as Prisma.TransactionClient;
}

describe("walletService", () => {
  it("locks credits when available balance is sufficient", async () => {
    const tx = createMockTx({ available: 5, locked: 0 });
    const result = await walletService.lockCreditsInTx(tx, {
      userId: "user_1",
      amount: 2,
      idempotencyKey: "lock-1",
      referenceType: "BOOKING",
      referenceId: "booking_1",
    });

    expect(result.type).toBe(CreditTransactionType.LOCK);
    expect(result.amount).toBe(-2);
    expect(result.balanceAfter).toBe(3);
    expect(result.lockedAfter).toBe(2);
  });

  it("rejects locking credits when available balance is insufficient", async () => {
    const tx = createMockTx({ available: 1, locked: 0 });

    await expect(
      walletService.lockCreditsInTx(tx, {
        userId: "user_1",
        amount: 3,
        idempotencyKey: "lock-2",
        referenceType: "BOOKING",
        referenceId: "booking_2",
      })
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("returns existing transaction on duplicate idempotency key", async () => {
    const tx = createMockTx({ available: 5, locked: 0 });
    vi.mocked(tx.creditTransaction.findUnique).mockResolvedValueOnce({
      id: "tx_existing",
      walletId: "wallet_1",
      userId: "user_1",
      type: CreditTransactionType.LOCK,
      amount: -2,
      balanceAfter: 3,
      lockedAfter: 2,
      idempotencyKey: "lock-dup",
      referenceType: "BOOKING",
      referenceId: "booking_1",
      note: null,
      createdAt: new Date(),
    });

    const result = await walletService.lockCreditsInTx(tx, {
      userId: "user_1",
      amount: 2,
      idempotencyKey: "lock-dup",
      referenceType: "BOOKING",
      referenceId: "booking_1",
    });

    expect(result.id).toBe("tx_existing");
    expect(tx.creditWallet.updateMany).not.toHaveBeenCalled();
  });
});
