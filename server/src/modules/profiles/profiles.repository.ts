import { AccountStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import type { AddSkillInput, UpdateProfileInput } from "./profiles.schema.js";

export const profilesRepository = {
  getProfileByUserId(userId: string) {
    return prisma.user.findFirst({
      where: {
        id: userId,
        status: AccountStatus.ACTIVE,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        profile: true,
        skills: {
          orderBy: { createdAt: "desc" },
        },
        reviewsReceived: {
          select: {
            rating: true,
          },
        },
      },
    });
  },

  upsertProfile(userId: string, data: UpdateProfileInput) {
    const avatarUrl = data.avatarUrl === "" ? null : data.avatarUrl ?? null;
    return prisma.userProfile.upsert({
      where: { userId },
      update: {
        displayName: data.displayName,
        bio: data.bio ?? null,
        location: data.location ?? null,
        interests: data.interests ?? null,
        avatarUrl,
      },
      create: {
        userId,
        displayName: data.displayName,
        bio: data.bio ?? null,
        location: data.location ?? null,
        interests: data.interests ?? null,
        avatarUrl,
      },
    });
  },

  addSkill(userId: string, data: AddSkillInput) {
    return prisma.userSkill.upsert({
      where: {
        userId_name_direction: {
          userId,
          name: data.name,
          direction: data.direction,
        },
      },
      update: {
        proficiency: data.proficiency,
        experience: data.experience ?? null,
      },
      create: {
        userId,
        name: data.name,
        direction: data.direction,
        proficiency: data.proficiency,
        experience: data.experience ?? null,
      },
    });
  },

  deleteSkill(userId: string, skillId: string) {
    return prisma.userSkill.deleteMany({
      where: {
        id: skillId,
        userId,
      },
    });
  },
};
