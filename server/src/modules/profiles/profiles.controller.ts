import type { Request, Response } from "express";
import { profilesService } from "./profiles.service.js";
import type { AddSkillInput, UpdateProfileInput } from "./profiles.schema.js";

export const profilesController = {
  async getMe(req: Request, res: Response): Promise<void> {
    const profile = await profilesService.getMyProfile(req.user!.id);
    res.status(200).json({ success: true, data: { profile } });
  },

  async updateMe(req: Request, res: Response): Promise<void> {
    const body = req.body as UpdateProfileInput;
    const profile = await profilesService.updateMyProfile(req.user!.id, body);
    res.status(200).json({ success: true, data: { profile } });
  },

  async getByUserId(req: Request, res: Response): Promise<void> {
    const userId = String(req.params.userId ?? "");
    const profile = await profilesService.getPublicProfile(userId);
    res.status(200).json({ success: true, data: { profile } });
  },

  async addSkill(req: Request, res: Response): Promise<void> {
    const body = req.body as AddSkillInput;
    const skill = await profilesService.addSkill(req.user!.id, body);
    res.status(201).json({ success: true, data: { skill } });
  },

  async removeSkill(req: Request, res: Response): Promise<void> {
    const skillId = String(req.params.skillId ?? "");
    await profilesService.removeSkill(req.user!.id, skillId);
    res.status(200).json({ success: true, data: { message: "Skill removed" } });
  },
};
