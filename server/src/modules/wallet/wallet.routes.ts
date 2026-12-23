import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { walletController } from "./wallet.controller.js";

export const walletRouter = Router();

walletRouter.get("/me", requireAuth, walletController.getMe);
