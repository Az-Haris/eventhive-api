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

export const eventService = {
  createEvent,
  getAllEvents,
};
