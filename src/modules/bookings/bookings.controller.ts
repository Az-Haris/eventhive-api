import type { Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingsService } from "./bookings.service";
import { AppError } from "../../utils/AppError";

const createBooking = async (req: Request, res: Response) => {
  const result = await bookingsService.createBooking(req.body, req.user?.id);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Tickets booked successfully",
    data: result,
  });
};

const getBookings = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  const result = await bookingsService.getBookings(userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Bookings retrieved successfully",
    data: result,
  });
};

const cancelBooking = async (req: Request, res: Response) => {
  const bookingId = Number(req.params.id);
  const userId = req.user?.id;

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError(400, "invalid id");
  }

  const result = await bookingsService.cancelBooking(bookingId, userId);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Booking cancelled successfully",
    data: result,
  });
};

export const bookingsController = { createBooking, getBookings, cancelBooking };
