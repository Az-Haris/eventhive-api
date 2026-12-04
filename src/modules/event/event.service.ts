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

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
};
