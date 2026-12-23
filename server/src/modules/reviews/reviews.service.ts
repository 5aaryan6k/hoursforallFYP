import { BookingStatus } from "@prisma/client";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "../../lib/errors.js";
import { prisma } from "../../lib/prisma.js";
import type { CreateReviewInput } from "./reviews.schema.js";

export const reviewsService = {
  async create(reviewerId: string, input: CreateReviewInput) {
    const booking = await prisma.booking.findUnique({
      where: { id: input.bookingId },
    });

    if (!booking) {
      throw new NotFoundError("Booking not found");
    }

    if (booking.requesterId !== reviewerId && booking.providerId !== reviewerId) {
      throw new ForbiddenError("You can only review bookings you participated in");
    }

    if (booking.status !== BookingStatus.COMPLETED) {
      throw new ValidationError("Reviews can only be submitted after a booking is completed");
    }

    const revieweeId = booking.requesterId === reviewerId ? booking.providerId : booking.requesterId;

    const existing = await prisma.review.findUnique({
      where: {
        bookingId_reviewerId: {
          bookingId: booking.id,
          reviewerId,
        },
      },
    });

    if (existing) {
      throw new ConflictError("You have already submitted a review for this booking");
    }

    return prisma.review.create({
      data: {
        bookingId: booking.id,
        reviewerId,
        revieweeId,
        rating: input.rating,
        comment: input.comment ?? null,
      },
    });
  },

  async listForUser(userId: string) {
    const reviews = await prisma.review.findMany({
      where: { revieweeId: userId },
      include: {
        reviewer: {
          select: {
            id: true,
            profile: { select: { displayName: true, avatarUrl: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const count = reviews.length;
    const averageRating =
      count > 0 ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(2)) : null;

    return {
      averageRating,
      count,
      reviews,
    };
  },
};
