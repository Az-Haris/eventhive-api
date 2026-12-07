import { AppError } from "../../utils/AppError";
import type { IBooking } from "./booking.interface";
import { bookingsRepository } from "./bookings.repository";

const createBooking = async (bookingData: IBooking, userId: number) => {
  const { event_id, tickets_booked } = bookingData;
  const result = await bookingsRepository.getEventById(event_id);

  if (result.rowCount === 0) {
    throw new AppError(404, "event not found");
  }

  const event = result.rows[0];

  if (event.organizer_id === userId) {
    throw new AppError(403, "organizer booking own event");
  }

  if (event.date < new Date()) {
    throw new AppError(400, "event already passed");
  }

  if (event.available_seats < tickets_booked) {
    throw new AppError(400, "insufficient seats");
  }

  const totalPrice = Number(event.price) * tickets_booked;

  const updatedTicketsAvailable = event.available_seats - tickets_booked;

  const eventBookingData = {
    event_id,
    attendee_id: userId,
    tickets_booked,
    total_price: totalPrice,
    status: "confirmed",
  };

  const bookingResult = await bookingsRepository.createBooking(
    eventBookingData,
    updatedTicketsAvailable,
  );

  return bookingResult.bookingResult.rows[0];
};

const getBookings = async (userId: number) => {
  const bookingsResult = await bookingsRepository.getBookingsByUserId(userId);
  const bookings = bookingsResult.rows;

  if (bookings.length === 0) return [];

  const eventIds = [...new Set(bookings.map((b) => b.event_id))];

  const eventsResult = await bookingsRepository.getEventsByIds(eventIds);

  const eventMap = new Map(eventsResult.rows.map((e) => [e.id, e]));

  return bookings.map((b) => {
    const event = eventMap.get(b.event_id);

    return {
      id: b.id,
      event: event
        ? {
            id: event.id,
            title: event.title,
            date: event.date,
            location: event.location,
          }
        : null,
      tickets_booked: b.tickets_booked,
      total_price: b.total_price,
      status: b.status,
      created_at: b.created_at,
    };
  });
};

export const bookingsService = { createBooking, getBookings };
