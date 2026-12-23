import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { validateBody } from "../../middleware/validate.js";
import { bookingsController } from "./bookings.controller.js";
import { createBookingSchema } from "./bookings.schema.js";

export const bookingsRouter = Router();

bookingsRouter.use(requireAuth);
bookingsRouter.get("/", bookingsController.list);
bookingsRouter.post("/", validateBody(createBookingSchema), bookingsController.create);
bookingsRouter.post("/:id/accept", bookingsController.accept);
bookingsRouter.post("/:id/reject", bookingsController.reject);
bookingsRouter.post("/:id/cancel", bookingsController.cancel);
bookingsRouter.post("/:id/complete", bookingsController.complete);
