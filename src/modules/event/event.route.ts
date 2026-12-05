import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../types";
import { validateRequest } from "../../middleware/validateRequest";
import { createEventSchema, updateEventSchema } from "./event.validation";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.ORGANIZER),
  validateRequest(createEventSchema),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);

router.get("/:id", eventController.getEventById);

router.patch(
  "/:id",
  auth(USER_ROLE.ORGANIZER),
  validateRequest(updateEventSchema),
  eventController.updateEvent,
);

router.delete("/:id", auth(USER_ROLE.ORGANIZER), eventController.deleteEvent);

export const eventRoute = router;
