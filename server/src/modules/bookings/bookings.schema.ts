import { z } from "zod";

export const createBookingSchema = z.object({
  serviceId: z.string().min(1, "Service ID is required"),
  proposedCredits: z.coerce.number().int().min(1).max(100).optional(),
  scheduledFor: z.string().datetime().optional().nullable(),
  message: z.string().trim().max(1000).optional().nullable(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
