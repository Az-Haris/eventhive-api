// utils/AppError.ts
export type TErrorItem = { field?: string; message: string };

export class AppError extends Error {
  public errors: TErrorItem[];

  constructor(
    public statusCode: number,
    message: string,
    errors: TErrorItem[] = [],
  ) {
    super(message);
    this.name = "AppError";
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}
