import { ServiceStatus } from "@prisma/client";
import { z } from "zod";

export const createServiceSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  title: z.string().trim().min(4, "Title must be at least 4 characters").max(140),
  description: z.string().trim().min(15, "Description must be at least 15 characters").max(4000),
  requirements: z.string().trim().max(1500).optional().nullable(),
  creditValue: z.coerce.number().int().min(1, "Credit value must be at least 1").max(100),
  durationMinutes: z.coerce.number().int().min(15).max(480).default(60),
  availability: z.string().trim().max(255).optional().nullable(),
  status: z.nativeEnum(ServiceStatus).default(ServiceStatus.PUBLISHED),
});

export const updateServiceSchema = createServiceSchema.partial();

export const listServicesQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  categoryId: z.string().optional(),
  minCredits: z.coerce.number().int().min(1).optional(),
  maxCredits: z.coerce.number().int().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type ListServicesQuery = z.infer<typeof listServicesQuerySchema>;
