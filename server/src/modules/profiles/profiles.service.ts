import { NotFoundError } from "../../lib/errors.js";
import { profilesRepository } from "./profiles.repository.js";
import type { AddSkillInput, UpdateProfileInput } from "./profiles.schema.js";

export const profilesService = {
  async getMyProfile(userId: string) {
    const user = await profilesRepository.getProfileByUserId(userId);
    if (!user) {
      throw new NotFoundError("Profile not found");
    }
    return user;
  },

  async getPublicProfile(userId: string) {
    const user = await profilesRepository.getProfileByUserId(userId);
    if (!user) {
      throw new NotFoundError("User profile not found");
    }
    const reviewCount = user.reviewsReceived.length;
    const averageRating =
      reviewCount > 0
        ? Number((user.reviewsReceived.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(2))
        : null;

    return {
      id: user.id,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      profile: user.profile,
      skills: user.skills,
      reputation: {
        averageRating,
        reviewCount,
      },
    };
  },

  async updateMyProfile(userId: string, input: UpdateProfileInput) {
    return profilesRepository.upsertProfile(userId, input);
  },

  async addSkill(userId: string, input: AddSkillInput) {
    return profilesRepository.addSkill(userId, input);
  },

  async removeSkill(userId: string, skillId: string) {
    const result = await profilesRepository.deleteSkill(userId, skillId);
    if (result.count === 0) {
      throw new NotFoundError("Skill not found");
    }
  },
};
