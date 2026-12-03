import { z } from "zod";

export const createEventSchema = z.object({
  body: z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    category: z.string().min(1, "Category is required"),
    date: z.string().refine((date) => !isNaN(Date.parse(date)), {
      message: "Invalid date format",
    }),
    location: z.string().min(1, "Location is required"),
    total_seats: z
      .number()
      .int()
      .positive("Total seats must be a positive integer"),
    price: z.number().nonnegative("Price must be a non-negative number"),
  }),
});
