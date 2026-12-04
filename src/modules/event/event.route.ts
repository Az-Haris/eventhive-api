import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../types";

const router = Router();

router.post("/", auth(USER_ROLE.ORGANIZER), eventController.createEvent);

router.get("/", eventController.getAllEvents);

router.get("/:id", eventController.getEventById);

export const eventRoute = router;
