import { z } from "zod";

export const createBookingSchema = z.object({
  body: z.object({
    event_id: z
      .number()
      .int("Event ID must be an integer")
      .min(1, "Event ID is required"),
    tickets_booked: z
      .number()
      .int("Tickets booked must be an integer")
      .positive("Tickets booked must be a positive integer")
      .brand<"PositiveInteger">(),
  }),
});
