import { ProficiencyLevel, SkillDirection } from "@prisma/client";
import { z } from "zod";

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(100),
  bio: z.string().trim().max(1000).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  interests: z.string().trim().max(500).optional().nullable(),
  avatarUrl: z.string().trim().url("Avatar URL must be a valid URL").max(500).optional().nullable().or(z.literal("")),
});

export const addSkillSchema = z.object({
  name: z.string().trim().min(2, "Skill name must be at least 2 characters").max(80),
  direction: z.nativeEnum(SkillDirection).default(SkillDirection.OFFERED),
  proficiency: z.nativeEnum(ProficiencyLevel).default(ProficiencyLevel.INTERMEDIATE),
  experience: z.string().trim().max(255).optional().nullable(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AddSkillInput = z.infer<typeof addSkillSchema>;
