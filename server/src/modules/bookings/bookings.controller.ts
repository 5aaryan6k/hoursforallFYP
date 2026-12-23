import type { Request, Response } from "express";
import type { CreateBookingInput } from "./bookings.schema.js";
import { bookingsService } from "./bookings.service.js";

export const bookingsController = {
  async list(req: Request, res: Response): Promise<void> {
    const data = await bookingsService.listForUser(req.user!.id);
    res.status(200).json({ success: true, data });
  },

  async create(req: Request, res: Response): Promise<void> {
    const body = req.body as CreateBookingInput;
    const booking = await bookingsService.create(req.user!.id, body);
    res.status(201).json({ success: true, data: { booking } });
  },

  async accept(req: Request, res: Response): Promise<void> {
    const booking = await bookingsService.accept(String(req.params.id ?? ""), req.user!.id);
    res.status(200).json({ success: true, data: { booking } });
  },

  async reject(req: Request, res: Response): Promise<void> {
    const booking = await bookingsService.reject(String(req.params.id ?? ""), req.user!.id);
    res.status(200).json({ success: true, data: { booking } });
  },

  async cancel(req: Request, res: Response): Promise<void> {
    const booking = await bookingsService.cancel(String(req.params.id ?? ""), req.user!.id);
    res.status(200).json({ success: true, data: { booking } });
  },

  async complete(req: Request, res: Response): Promise<void> {
    const booking = await bookingsService.complete(String(req.params.id ?? ""), req.user!.id);
    res.status(200).json({ success: true, data: { booking } });
  },
};
