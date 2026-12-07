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

export const bookingsService = { createBooking };
