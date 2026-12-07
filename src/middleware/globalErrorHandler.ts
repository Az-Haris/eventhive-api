// middlewares/globalErrorHandler.ts
import type { NextFunction, Request, Response } from "express";
import { AppError, type TErrorItem } from "../utils/AppError";
import sendResponse from "../utils/sendResponse";

export const globalErrorHandler = (
  err: any,
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  // If a response has already started, let Express close the connection
  if (res.headersSent) return next(err);

  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: TErrorItem[] = [];

  if (err instanceof AppError) {
    // Business-rule and validation errors: message is already client-safe
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors; // may be empty, and that's fine
  } else if (err?.code === "23505") {
    // unique_violation
    const field: string | undefined = err.detail?.match(/\((.+?)\)=/)?.[1];
    statusCode = 409;
    message = "Duplicate Entry";
    errors = field ? [{ field, message: `${field} already exists` }] : [];
  } else if (err?.code === "23503") {
    // foreign_key_violation: inspect detail internally, never send it
    const stillReferenced = String(err.detail ?? "").includes(
      "still referenced",
    );
    statusCode = stillReferenced ? 409 : 400;
    message = stillReferenced
      ? "This record cannot be deleted because other records depend on it"
      : "A referenced record does not exist";
  } else if (err?.code === "23502") {
    // not_null_violation
    statusCode = 400;
    message = "validation failure";
    errors = err.column
      ? [{ field: err.column, message: `${err.column} is required` }]
      : [];
  } else if (err?.code === "22P02") {
    // invalid_text_representation (bad uuid / enum)
    console.error("22P02:", err.message, err.where); // temporary
    statusCode = 400;
    message = "Invalid Input";
  } else if (err instanceof SyntaxError && "body" in err) {
    // malformed JSON from express.json()
    statusCode = 400;
    message = "Invalid JSON";
  } else {
    // Unknown or SQL error: log server-side only
    console.error(err);
  }

  sendResponse(res, { statusCode, success: false, message, errors });
};
