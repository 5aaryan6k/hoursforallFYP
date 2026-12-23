import { BookingStatus, ServiceStatus } from "@prisma/client";
import { ForbiddenError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import { walletService } from "../wallet/wallet.service.js";
import type { CreateBookingInput } from "./bookings.schema.js";

const bookingInclude = {
  service: {
    select: {
      id: true,
      title: true,
      creditValue: true,
      durationMinutes: true,
    },
  },
  requester: {
    select: {
      id: true,
      profile: { select: { displayName: true, avatarUrl: true } },
    },
  },
  provider: {
    select: {
      id: true,
      profile: { select: { displayName: true, avatarUrl: true } },
    },
  },
  reviews: {
    select: {
      id: true,
      reviewerId: true,
      rating: true,
      comment: true,
    },
  },
};

export const bookingsService = {
  async listForUser(userId: string) {
    const [incoming, outgoing] = await Promise.all([
      prisma.booking.findMany({
        where: { providerId: userId },
        include: bookingInclude,
        orderBy: { createdAt: "desc" },
      }),
      prisma.booking.findMany({
        where: { requesterId: userId },
        include: bookingInclude,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return { incoming, outgoing };
  },

  async create(requesterId: string, input: CreateBookingInput) {
    const service = await prisma.service.findFirst({
      where: {
        id: input.serviceId,
        deletedAt: null,
        status: ServiceStatus.PUBLISHED,
      },
    });

    if (!service) {
      throw new NotFoundError("Published service not found");
    }

    if (service.providerId === requesterId) {
      throw new ValidationError("You cannot book your own service");
    }

    const agreedCredits = input.proposedCredits ?? service.creditValue;
    const wallet = await prisma.creditWallet.findUnique({ where: { userId: requesterId } });
    if (!wallet || wallet.availableCredits < agreedCredits) {
      throw new ValidationError("Insufficient available credits to request this service");
    }

    return prisma.booking.create({
      data: {
        serviceId: service.id,
        requesterId,
        providerId: service.providerId,
        agreedCredits,
        scheduledFor: input.scheduledFor ? new Date(input.scheduledFor) : null,
        message: input.message ?? null,
        status: BookingStatus.PENDING,
      },
      include: bookingInclude,
    });
  },

  async accept(bookingId: string, providerId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: bookingId } });
      if (!booking) {
        throw new NotFoundError("Booking not found");
      }
      if (booking.providerId !== providerId) {
        throw new ForbiddenError("Only the service provider can accept this booking");
      }

      const transitioned = await tx.booking.updateMany({
        where: { id: bookingId, status: BookingStatus.PENDING },
        data: { status: BookingStatus.ACCEPTED },
      });

      if (transitioned.count === 0) {
        throw new ValidationError("Only pending bookings can be accepted");
      }

      await walletService.lockCreditsInTx(tx, {
        userId: booking.requesterId,
        amount: booking.agreedCredits,
        idempotencyKey: `booking-lock-${booking.id}`,
        referenceType: "BOOKING",
        referenceId: booking.id,
        note: `Locked ${booking.agreedCredits} credits for booking ${booking.id}`,
      });

      return tx.booking.findUnique({ where: { id: bookingId }, include: bookingInclude });
    });
  },

  async reject(bookingId: string, providerId: string) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) {
      throw new NotFoundError("Booking not found");
    }
    if (booking.providerId !== providerId) {
      throw new ForbiddenError("Only the service provider can reject this booking");
    }
    if (booking.status !== BookingStatus.PENDING) {
      throw new ValidationError("Only pending bookings can be rejected");
    }

    return prisma.booking.update({
      where: { id: bookingId },
      data: { status: BookingStatus.REJECTED },
      include: bookingInclude,
    });
  },

  async cancel(bookingId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: bookingId } });
      if (!booking) {
        throw new NotFoundError("Booking not found");
      }
      if (booking.requesterId !== userId && booking.providerId !== userId) {
        throw new ForbiddenError("You are not a participant in this booking");
      }
      if (booking.status !== BookingStatus.PENDING && booking.status !== BookingStatus.ACCEPTED) {
        throw new ValidationError("This booking can no longer be cancelled");
      }

      const previousStatus = booking.status;
      const transitioned = await tx.booking.updateMany({
        where: { id: bookingId, status: previousStatus },
        data: { status: BookingStatus.CANCELLED, cancelledAt: new Date() },
      });

      if (transitioned.count === 0) {
        throw new ValidationError("Booking status changed concurrently, please retry");
      }

      if (previousStatus === BookingStatus.ACCEPTED) {
        await walletService.refundLockedCreditsInTx(tx, {
          userId: booking.requesterId,
          amount: booking.agreedCredits,
          idempotencyKey: `booking-refund-${booking.id}`,
          referenceType: "BOOKING",
          referenceId: booking.id,
          note: `Refunded ${booking.agreedCredits} credits after booking cancellation`,
        });
      }

      return tx.booking.findUnique({ where: { id: bookingId }, include: bookingInclude });
    });
  },

  async complete(bookingId: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: bookingId } });
      if (!booking) {
        throw new NotFoundError("Booking not found");
      }
      if (booking.requesterId !== userId && booking.providerId !== userId) {
        throw new ForbiddenError("You are not a participant in this booking");
      }

      const transitioned = await tx.booking.updateMany({
        where: { id: bookingId, status: BookingStatus.ACCEPTED },
        data: { status: BookingStatus.COMPLETED, completedAt: new Date() },
      });

      if (transitioned.count === 0) {
        throw new ValidationError("Only accepted bookings can be marked as completed");
      }

      await walletService.releaseCreditsToProviderInTx(tx, {
        requesterId: booking.requesterId,
        providerId: booking.providerId,
        amount: booking.agreedCredits,
        idempotencyKeyPrefix: `booking-release-${booking.id}`,
        referenceType: "BOOKING",
        referenceId: booking.id,
        note: `Settled ${booking.agreedCredits} credits for completed booking`,
      });

      return tx.booking.findUnique({ where: { id: bookingId }, include: bookingInclude });
    });
  },
};
