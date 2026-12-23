import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { servicesController } from "./services.controller.js";
import { createServiceSchema, updateServiceSchema } from "./services.schema.js";

export const servicesRouter = Router();

servicesRouter.get("/categories", servicesController.categories);
servicesRouter.get("/mine", requireAuth, servicesController.mine);
servicesRouter.get("/", servicesController.list);
servicesRouter.get("/:id", servicesController.getOne);
servicesRouter.post("/", requireAuth, validateBody(createServiceSchema), servicesController.create);
servicesRouter.patch("/:id", requireAuth, validateBody(updateServiceSchema), servicesController.update);
servicesRouter.delete("/:id", requireAuth, servicesController.remove);
