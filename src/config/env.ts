import dotenv from "dotenv";
import path from "path";
import { AppError } from "../utils/AppError";
import type { SignOptions } from "jsonwebtoken";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const getEnvVar = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new AppError(500, `Environment variable ${key} is not defined`);
  }
  return value;
};

const config = {
  port: Number(process.env.PORT) || 5000,
  connection_string: getEnvVar("DATABASE_URL"),
  jwt_secret: getEnvVar("JWT_SECRET"),
  jwt_expires_in: getEnvVar("JWT_EXPIRES_IN") as SignOptions["expiresIn"],
};

export default config;
