// utils/sendResponse.ts
import type { Response } from "express";
import type { TErrorItem } from "./AppError";

type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T | undefined;
  errors?: TErrorItem[] | undefined;
};

const sendResponse = <T>(res: Response, payload: TResponse<T>) => {
  const body = {
    success: payload.success,
    message: payload.message,
    ...(payload.success
      ? { data: payload.data ?? {} }
      : payload.errors?.length
        ? { errors: payload.errors }
        : {}),
  };
  res.status(payload.statusCode).json(body);
};

export default sendResponse;
