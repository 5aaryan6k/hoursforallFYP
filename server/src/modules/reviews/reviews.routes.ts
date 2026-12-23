import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { reviewsController } from "./reviews.controller.js";
import { createReviewSchema } from "./reviews.schema.js";

export const reviewsRouter = Router();

reviewsRouter.get("/user/:userId", reviewsController.listForUser);
reviewsRouter.post("/", requireAuth, validateBody(createReviewSchema), reviewsController.create);
