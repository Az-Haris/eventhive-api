import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError, type TErrorItem } from "../utils/AppError";

export const validateRequest =
  (schema: ZodType) =>
  async (req: Request, _res: Response, next: NextFunction) => {
    const parsed = await schema.safeParseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!parsed.success) {
      const errors: TErrorItem[] = parsed.error.issues.map((issue) => {
        const [, ...rest] = issue.path; // drop "body" | "query" | "params"
        const field = rest.join(".");
        return field
          ? { field, message: issue.message }
          : { message: issue.message };
      });
      return next(new AppError(400, "validation failure", errors));
    }

    const data = parsed.data as { body?: any; query?: any; params?: any };

    if (data.body) req.body = data.body;
    if (data.query) {
      // Express 5: req.query is a getter, so redefine it
      Object.defineProperty(req, "query", {
        value: data.query,
        writable: true,
        configurable: true,
      });
    }
    if (data.params) req.params = data.params;

    next();
  };
