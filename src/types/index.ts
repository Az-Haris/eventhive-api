export type Role = "attendee" | "organizer";

export const USER_ROLE = {
  ATTENDEE: "attendee" as Role,
  ORGANIZER: "organizer" as Role,
} as const;
