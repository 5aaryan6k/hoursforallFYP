import type { Request, Response } from "express";
import { walletService } from "./wallet.service.js";

export const walletController = {
  async getMe(req: Request, res: Response): Promise<void> {
    const wallet = await walletService.getMyWallet(req.user!.id);
    res.status(200).json({
      success: true,
      data: { wallet },
    });
  },
};
