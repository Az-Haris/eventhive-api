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

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  getOrganizerById,
};
