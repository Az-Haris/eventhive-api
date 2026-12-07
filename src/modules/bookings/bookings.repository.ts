import { pool } from "../../config/db";
import type { IEventBookingData } from "./booking.interface";

const getEventById = async (eventId: number) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [
    eventId,
  ]);
  return result;
};

const createBooking = async (
  bookingData: IEventBookingData,
  available_seats: number,
) => {
  const { event_id, attendee_id, tickets_booked, total_price, status } =
    bookingData;

  const bookingResult = await pool.query(
    "INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
    [
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      status,
      new Date(),
      new Date(),
    ],
  );

  const updateEventResult = await pool.query(
    "UPDATE events SET available_seats = $1, updated_at = $2 WHERE id = $3 RETURNING *",
    [available_seats, new Date(), event_id],
  );
  return { bookingResult, updateEventResult };
};

const getBookingsByUserId = async (userId: number) => {
  const result = await pool.query(
    `
        SELECT * FROM bookings WHERE attendee_id = $1 ORDER BY created_at DESC
    `,
    [userId],
  );

  return result;
};

const getEventsByIds = async (eventIds: number[]) => {
  const result = await pool.query(
    "SELECT * FROM events WHERE id = ANY($1::int[])",
    [eventIds],
  );
  return result;
};

export const bookingsRepository = {
  createBooking,
  getEventById,
  getBookingsByUserId,
  getEventsByIds,
};
