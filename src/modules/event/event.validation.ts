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

export const updateEventSchema = z.object({
  body: z
    .object(
      {
        title: z.string().trim().min(1, "title cannot be empty"),
        description: z.string().trim().min(1, "description cannot be empty"),
        category: z.string().trim().min(1, "category cannot be empty"),
        date: z.iso.datetime({ offset: true }),
        location: z.string().trim().min(1, "location cannot be empty"),
        total_seats: z.number().int().positive(),
        price: z.number().nonnegative(),
      },
      {
        error: (issue) =>
          issue.input === undefined ? "empty body" : "invalid body",
      },
    )
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one updatable field is required",
    }),
});
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
