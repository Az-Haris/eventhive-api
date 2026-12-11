import { AppError } from "../../utils/AppError";
import type { IEvent } from "./event.interface";
import { eventRepository } from "./event.repository";

const createEvent = async (payload: IEvent, organizerId: string) => {
  const available_seats = payload.total_seats;

  const result = await eventRepository.createEvent(
    {
      ...payload,
      available_seats,
    },
    organizerId,
  );

  return result;
};

const getAllEvents = async (searchTerm?: string) => {
  const result = await eventRepository.getAllEvents(searchTerm);

  return result;
};

const getEventById = async (eventId: number) => {
  const eventResult = await eventRepository.getEventById(eventId);
  if (eventResult.rowCount === 0) {
    throw new AppError(404, "event not found");
  }

  const organizerResult = await eventRepository.getOrganizerById(
    eventResult.rows[0].organizer_id,
  );

  return { ...eventResult.rows[0], organizer: organizerResult };
};

const updateEvent = async (
  eventId: number,
  organizerId: string,
  payload: Partial<IEvent>,
) => {
  const eventResult = await eventRepository.getEventById(eventId);

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "event not found");
  }

  if (eventResult.rows[0].organizer_id !== organizerId) {
    throw new AppError(403, "not the owner");
  }

  if (payload.total_seats !== undefined) {
    const ticketsSold = await eventRepository.getConfirmedTicketsSold(eventId);

    if (payload.total_seats < ticketsSold) {
      throw new AppError(400, "below tickets sold");
    }
    payload.available_seats = payload.total_seats - ticketsSold;
  }

  const updatedEvent = { ...eventResult.rows[0], ...payload };

  const result = await eventRepository.updateEvent(eventId, updatedEvent);

  return result;
};

const deleteEvent = async (eventId: number, organizerId: string) => {
  const eventResult = await eventRepository.getEventById(eventId);

  if (eventResult.rowCount === 0) {
    throw new AppError(404, "event not found");
  }

  if (eventResult.rows[0].organizer_id !== organizerId) {
    throw new AppError(403, "not the owner");
  }

  if (eventResult.rows[0].available_seats !== eventResult.rows[0].total_seats) {
    throw new AppError(400, "event has confirmed bookings");
  }
  const result = await eventRepository.deleteEvent(eventId);

  if (result.rowCount === 0) {
    throw new AppError(500, "failed to delete event");
  }
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
