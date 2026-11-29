import type { Response } from "express";

type TError = {
  field?: string;
  message: string;
};

type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  errors?: TError[];
};

const sendResponse = <T>(res: Response, data: TResponse<T>) => {
  const responseBody = {
    success: data.success,
    message: data.message,
    ...(data.success
      ? { data: data.data || {} }
      : { errors: data.errors || [] }),
  };
  res.status(data.statusCode).json(responseBody);
};

export default sendResponse;
