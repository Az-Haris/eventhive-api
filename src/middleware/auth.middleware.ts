import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import jwt from "jsonwebtoken";
import config from "../config/env";

const auth = (...roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

      if (!token) {
        throw new AppError(401, "missing/invalid token");
      }

      let decoded: jwt.JwtPayload;

      try {
        decoded = jwt.verify(
          token,
          config.jwt_secret as string,
        ) as jwt.JwtPayload;
      } catch (error) {
        throw new AppError(401, "missing/invalid token");
      }

      if (!decoded || !decoded.id || !decoded.role) {
        throw new AppError(401, "missing/invalid token");
      }

      if (roles.length && !roles.includes(decoded.role)) {
        throw new AppError(403, "caller is not an organizer");
      }

      req.user = {
        id: decoded.id,
        role: decoded.role,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
