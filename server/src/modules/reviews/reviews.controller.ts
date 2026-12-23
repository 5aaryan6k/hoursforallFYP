import type { Request, Response } from "express";
import type { CreateReviewInput } from "./reviews.schema.js";
import { reviewsService } from "./reviews.service.js";

export const reviewsController = {
  async create(req: Request, res: Response): Promise<void> {
    const body = req.body as CreateReviewInput;
    const review = await reviewsService.create(req.user!.id, body);
    res.status(201).json({ success: true, data: { review } });
  },

  async listForUser(req: Request, res: Response): Promise<void> {
    const userId = String(req.params.userId ?? "");
    const data = await reviewsService.listForUser(userId);
    res.status(200).json({ success: true, data });
  },
};
