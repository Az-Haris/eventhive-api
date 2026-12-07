import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../types";
import { bookingsController } from "./bookings.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { createBookingSchema } from "./bookings.validation";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.ATTENDEE, USER_ROLE.ORGANIZER),
  validateRequest(createBookingSchema),
  bookingsController.createBooking,
);

router.get(
  "/",
  auth(USER_ROLE.ATTENDEE, USER_ROLE.ORGANIZER),
  bookingsController.getBookings,
);

router.patch(
  "/:id/cancel",
  auth(USER_ROLE.ATTENDEE, USER_ROLE.ORGANIZER),
  bookingsController.cancelBooking,
);

export const bookingsRouter = router;
