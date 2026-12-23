import type { Request, Response } from "express";
import { listServicesQuerySchema, type CreateServiceInput, type UpdateServiceInput } from "./services.schema.js";
import { servicesService } from "./services.service.js";
import { ValidationError } from "../../lib/errors.js";

export const servicesController = {
  async categories(_req: Request, res: Response): Promise<void> {
    const categories = await servicesService.listCategories();
    res.status(200).json({ success: true, data: { categories } });
  },

  async list(req: Request, res: Response): Promise<void> {
    const parsed = listServicesQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new ValidationError("Invalid search filters", parsed.error.issues);
    }
    const result = await servicesService.listPublished(parsed.data);
    res.status(200).json({ success: true, data: result });
  },

  async mine(req: Request, res: Response): Promise<void> {
    const services = await servicesService.listMine(req.user!.id);
    res.status(200).json({ success: true, data: { services } });
  },

  async getOne(req: Request, res: Response): Promise<void> {
    const id = String(req.params.id ?? "");
    const service = await servicesService.getById(id);
    res.status(200).json({ success: true, data: { service } });
  },

  async create(req: Request, res: Response): Promise<void> {
    const body = req.body as CreateServiceInput;
    const service = await servicesService.create(req.user!.id, body);
    res.status(201).json({ success: true, data: { service } });
  },

  async update(req: Request, res: Response): Promise<void> {
    const id = String(req.params.id ?? "");
    const body = req.body as UpdateServiceInput;
    const service = await servicesService.update(id, req.user!.id, body);
    res.status(200).json({ success: true, data: { service } });
  },

  async remove(req: Request, res: Response): Promise<void> {
    const id = String(req.params.id ?? "");
    await servicesService.remove(id, req.user!.id);
    res.status(200).json({ success: true, data: { message: "Service deleted" } });
  },
};
