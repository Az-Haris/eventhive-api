import { pool } from "../../config/db";
import type { ILogin, IUser } from "./auth.interface";

const findUserByEmail = async (email: string) => {
  const result = await pool.query(
    `
    SELECT id FROM users WHERE email = $1 LIMIT 1`,
    [email],
  );
  return result.rows[0] ?? null;
};

const signupUser = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `,
    [name, email, password, role],
  );
  return result;
};

const loginUser = async (payload: ILogin) => {
  const result = await pool.query(
    `
    SELECT * FROM users WHERE email = $1
    `,
    [payload.email],
  );
  return result;
};

export const authRepository = {
  signupUser,
  findUserByEmail,
  loginUser,
};
