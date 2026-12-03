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

export const eventController = {
  createEvent,
};
