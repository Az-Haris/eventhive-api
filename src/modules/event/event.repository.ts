import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

const createEvent = async (payload: IEvent, organizerId: string) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
  } = payload;
  const result = await pool.query(
    `
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *;
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizerId,
    ],
  );
  return result.rows[0];
};

const getAllEvents = async (searchTerm?: string) => {
  const term = searchTerm?.trim() || null;

  const result = await pool.query(
    `SELECT * FROM events
    WHERE $1::text IS NULL
    OR title ILIKE '%' || $1 || '%'
    OR description ILIKE '%' || $1 || '%'
    ORDER BY created_at DESC`,
    [term],
  );

  return result.rows;
};

const getEventById = async (eventId: number) => {
  const result = await pool.query("SELECT * FROM events WHERE id = $1", [
    eventId,
  ]);
  return result;
};

const getOrganizerById = async (organizerId: number) => {
  const result = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [organizerId],
  );
  return result.rows[0];
};

const getConfirmedTicketsSold = async (eventId: number) => {
  const result = await pool.query(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
     FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return parseInt(result.rows[0].sold, 10);
};

const updateEvent = async (eventId: number, payload: Partial<IEvent>) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
  } = payload;

  const result = await pool.query(
    `
      UPDATE events
      SET title = COALESCE($1, title),
          description = COALESCE($2, description),
          category = COALESCE($3, category),
          date = COALESCE($4, date),
          location = COALESCE($5, location),
          total_seats = COALESCE($6, total_seats),
          available_seats = COALESCE($7, available_seats),
          price = COALESCE($8, price),
          updated_at = NOW()
      WHERE id = $9
      RETURNING *;
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      available_seats ?? null,
      price ?? null,
      eventId,
    ],
  );

  return result.rows[0];
};

const deleteEvent = async (eventId: number) => {
  const result = await pool.query("DELETE FROM events WHERE id = $1", [
    eventId,
  ]);
  return result;
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  getOrganizerById,
  updateEvent,
  deleteEvent,
  getConfirmedTicketsSold,
};
