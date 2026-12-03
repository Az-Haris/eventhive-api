import config from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { ILogin, IUser } from "./auth.interface";
import { authRepository } from "./auth.repository";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

const signupUser = async (payload: IUser) => {
  const existingUser = await authRepository.findUserByEmail(payload.email);

  if (existingUser) {
    throw new AppError(409, "email already registered", [
      { field: "email", message: "Email already registered" },
    ]);
  }

  const hashedPassword = await bcrypt.hash(payload.password, 11);

  const result = await authRepository.signupUser({
    ...payload,
    password: hashedPassword,
  });

  delete result.rows[0].password;
  return result.rows[0];
};

const loginUser = async (payload: ILogin) => {
  const result = await authRepository.loginUser(payload);
  const user = result.rows[0];

  if (!user) {
    throw new AppError(404, "invalid email or password");
  }

  const matchPassword = await bcrypt.compare(payload.password, user.password);

  if (!matchPassword) {
    throw new AppError(401, "invalid email or password");
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
  };

  const accessToken = jwt.sign(
    jwtPayload,
    config.jwt_secret as string,
    {
      expiresIn: config.jwt_expires_in as SignOptions["expiresIn"],
    } as SignOptions,
  );

  const { password, created_at, updated_at, ...userData } = user;

  return { user: userData, token: accessToken };
};

export const authService = {
  signupUser,
  loginUser,
};
