import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { profilesController } from "./profiles.controller.js";
import { addSkillSchema, updateProfileSchema } from "./profiles.schema.js";

export const profilesRouter = Router();

profilesRouter.get("/me", requireAuth, profilesController.getMe);
profilesRouter.put("/me", requireAuth, validateBody(updateProfileSchema), profilesController.updateMe);
profilesRouter.post("/me/skills", requireAuth, validateBody(addSkillSchema), profilesController.addSkill);
profilesRouter.delete("/me/skills/:skillId", requireAuth, profilesController.removeSkill);
profilesRouter.get("/:userId", profilesController.getByUserId);
