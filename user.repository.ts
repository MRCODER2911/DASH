import { pool } from '../config/database.js';

export type UserRole = 'ADMIN' | 'USER';

export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export async function findUserByUsername(
  username: string
): Promise<User | null> {

  const result = await pool.query<User>(
    `
      SELECT
        id,
        username,
        email,
        password_hash,
        role,
        is_active,
        created_at,
        updated_at
      FROM auth.users
      WHERE username = $1
      LIMIT 1
    `,
    [username]
  );

  return result.rows[0] ?? null;
}

export async function findUserByEmail(
  email: string
): Promise<User | null> {

  const result = await pool.query<User>(
    `
      SELECT
        id,
        username,
        email,
        password_hash,
        role,
        is_active,
        created_at,
        updated_at
      FROM auth.users
      WHERE email = $1
      LIMIT 1
    `,
    [email]
  );

  return result.rows[0] ?? null;
}

export async function findUserById(
  id: number
): Promise<User | null> {

  const result = await pool.query<User>(
    `
      SELECT
        id,
        username,
        email,
        password_hash,
        role,
        is_active,
        created_at,
        updated_at
      FROM auth.users
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );

  return result.rows[0] ?? null;
}

export async function createUser(
  username: string,
  email: string,
  passwordHash: string,
  role: UserRole
): Promise<User> {

  const result = await pool.query<User>(
    `
      INSERT INTO auth.users
        (
          username,
          email,
          password_hash,
          role
        )
      VALUES
        ($1, $2, $3, $4)
      RETURNING
        id,
        username,
        email,
        password_hash,
        role,
        is_active,
        created_at,
        updated_at
    `,
    [
      username,
      email,
      passwordHash,
      role
    ]
  );

  return result.rows[0];
}