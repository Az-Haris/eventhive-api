import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";

const createEvent = async (req: Request, res: Response) => {
  const result = await eventService.createEvent(req.body, req.user?.id);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Event created successfully",
    data: result,
  });
};

const getAllEvents = async (req: Request, res: Response) => {
  const search =
    typeof req.query?.search === "string" ? req.query.search : undefined;
  const result = await eventService.getAllEvents(search);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
};

const getEventById = async (req: Request, res: Response) => {
  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return sendResponse(res, {
      statusCode: 400,
      success: false,
      message: "invalid id",
    });
  }

  const result = await eventService.getEventById(eventId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Event retrieved successfully",
    data: result,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
};
