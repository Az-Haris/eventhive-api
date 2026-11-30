import { AppError } from "../../utils/AppError";
import type { IUser } from "./auth.interface";
import { authRepository } from "./auth.repository";
import bcrypt from "bcrypt";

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
  return result;
};

export const authService = {
  signupUser,
};
